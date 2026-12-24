/**
 * Joining and leaving a group: the free and voluntary half of belonging.
 *
 * Joining is chosen twice. A member invites, the person who opens the
 * invitation asks, the members vote under the group's own rules, and then the
 * person takes the seat, or does not. Leaving is chosen once, by the one who
 * leaves: no vote, no reason, no delay.
 *
 * Nothing here needs a table of its own. An invitation is a sealed line
 * (`sealInvite`), what is asked is a MEMBERSHIP proposal carrying an `admit`
 * effect, and the offered seat is that proposal once it has passed. The
 * public record names the account nowhere: the effect carries a keyed hash of
 * the account and the group, the same for one person only within one group.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { and, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  AuditEventType,
  DecisionBody,
  DecisionCategory,
  Electorate,
  MemberStatus,
  MemberType,
  SessionOutcome,
  SessionStatus,
  auditEvents,
  members,
  organizations,
  proposals,
  votes,
  votingSessions,
} from "@/lib/db/schema";
import { recordKey } from "@/lib/law/amend/pseudonym";
import { parseEffect, type Effect } from "./effects";
import { seatHeldByPerson } from "./person-seat";
import { createProposal } from "./proposals";
import { openSession } from "./voting";

const INVITE_DAYS = 14;
const DAY_MS = 86_400_000;
export const NAME_MIN = 2;
export const NAME_MAX = 80;
export const WHY_MAX = 2000;

const mac = (purpose: string, ...parts: string[]) =>
  createHmac("sha256", recordKey())
    .update(["solon", purpose, "v1", ...parts].join("\0"))
    .digest("hex");

/** Which account an offered seat is for, readable by this server alone. */
export const admissionTag = (organizationId: string, actorId: string): string =>
  mac("admission", organizationId, actorId);

export interface Invite {
  organizationId: string;
  /** The member who vouches: what is asked with it is filed in their name. */
  memberId: string;
  nonce: string;
  expires: number;
}

/** An invitation as one line for a link. It grants the right to ask, never a seat. */
export function sealInvite(
  invite: Omit<Invite, "nonce" | "expires">,
  now = Date.now(),
): { token: string; expires: Date } {
  const expires = now + INVITE_DAYS * DAY_MS;
  const body = [
    invite.organizationId,
    invite.memberId,
    randomBytes(16).toString("hex"),
    expires.toString(36),
  ].join("~");
  return {
    token: `${Buffer.from(body).toString("base64url")}.${mac("invite", body)}`,
    expires: new Date(expires),
  };
}

/** The invitation a link carries, or null when it was not made here, was changed, or is too old. */
export function openInvite(token: string, now = Date.now()): Invite | null {
  const [head = "", seal = "", more] = token.split(".");
  if (more !== undefined || head.length > 400 || !/^[0-9a-f]{64}$/.test(seal)) return null;
  const body = Buffer.from(head, "base64url").toString();
  if (!timingSafeEqual(Buffer.from(seal), Buffer.from(mac("invite", body)))) return null;
  const [organizationId, memberId, nonce, until] = body.split("~");
  if (!organizationId || !memberId || !nonce || !until) return null;
  const expires = parseInt(until, 36);
  return expires > now ? { organizationId, memberId, nonce, expires } : null;
}

export type Refusal =
  | "noGroup"
  | "notMember"
  | "badInvite"
  | "usedInvite"
  | "already"
  | "asked"
  | "suspended"
  | "secondSeat"
  | "unavailable"
  | "noOffer"
  | "name"
  | "failed";

/** What the page says for each refusal; every one names the way forward. */
export const REFUSAL_COPY: Record<Refusal, string> = {
  noGroup: "This group is not on this site.",
  notMember: "You are not a member of this group.",
  badInvite: "This invitation is too old or not complete. Ask for a new one.",
  usedInvite: "This invitation was already used. Ask for a new one.",
  already: "You are already a member of this group.",
  asked: "You have already asked to join. The members are voting on it.",
  suspended: "Your seat here is suspended. Its members decide whether it is given back.",
  secondSeat: "You already hold a seat here under another of your accounts. One person, one seat.",
  unavailable: "We could not check your account just now. Please try again in a minute.",
  noOffer: "No seat is waiting for you here. Ask a member for an invitation.",
  name: `Please write a name of ${NAME_MIN} to ${NAME_MAX} characters.`,
  failed: "That did not work. Please try again.",
};

type Done<T> = ({ ok: true } & T) | { ok: false; refusal: Refusal; proposalId?: string };
const no = (refusal: Refusal, proposalId?: string) =>
  ({ ok: false, refusal, ...(proposalId ? { proposalId } : {}) }) as const;

const seatOf = (organizationId: string, actorId: string) =>
  db.query.members.findFirst({
    where: and(eq(members.organizationId, organizationId), eq(members.ocActorId, actorId)),
  });

type Admission = Extract<Effect, { kind: "admit" }>;

/** Proposals to admit this account to this group, newest first, each with how its vote stands. */
async function admissionsOf(organizationId: string, tag: string) {
  return db
    .select({
      id: proposals.id,
      effect: proposals.effect,
      status: votingSessions.status,
      outcome: votingSessions.outcome,
      closedAt: votingSessions.closedAt,
      sessionId: votingSessions.id,
    })
    .from(proposals)
    .leftJoin(votingSessions, eq(votingSessions.proposalId, proposals.id))
    .where(
      and(
        eq(proposals.organizationId, organizationId),
        sql`${proposals.effect}->>'kind' = 'admit'`,
        sql`${proposals.effect}->>'tag' = ${tag}`,
      ),
    )
    .orderBy(desc(proposals.createdAt));
}

/** When this seat was last given up, or null. An offer from before that was already used. */
async function leftAt(memberId: string): Promise<Date | null> {
  const [last] = await db
    .select({ at: auditEvents.createdAt })
    .from(auditEvents)
    .where(
      and(
        eq(auditEvents.subjectId, memberId),
        eq(auditEvents.eventType, AuditEventType.MEMBER_STATUS_CHANGED),
      ),
    )
    .orderBy(desc(auditEvents.createdAt))
    .limit(1);
  return last?.at ?? null;
}

export type Standing =
  | { state: "member"; memberId: string }
  | { state: "suspended" }
  /** The members said yes: the seat is theirs to take. */
  | { state: "offered"; name: string; sessionId: string; proposalId: string; seat: string | null }
  /** The vote is on, or about to start. */
  | { state: "asked"; proposalId: string }
  | { state: "outside" };

/** Where a signed-in person stands with a group. */
export async function standingIn(organizationId: string, actorId: string): Promise<Standing> {
  const seat = await seatOf(organizationId, actorId);
  if (seat?.status === MemberStatus.ACTIVE) return { state: "member", memberId: seat.id };
  if (seat?.status === MemberStatus.SUSPENDED) return { state: "suspended" };
  const since = seat ? await leftAt(seat.id) : null;
  for (const a of await admissionsOf(organizationId, admissionTag(organizationId, actorId))) {
    if (a.status !== SessionStatus.CLOSED) return { state: "asked", proposalId: a.id };
    if (a.outcome !== SessionOutcome.APPROVED || !a.closedAt || !a.sessionId) continue;
    if (seat && (!since || a.closedAt <= since)) continue;
    const effect = parseEffect(a.effect);
    if (!effect.ok || effect.effect?.kind !== "admit") continue;
    return {
      state: "offered",
      name: (effect.effect as Admission).name,
      sessionId: a.sessionId,
      proposalId: a.id,
      seat: seat?.id ?? null,
    };
  }
  return { state: "outside" };
}

/** An invitation from a member who sits in the group now. */
export async function invite(
  organizationId: string,
  actorId: string,
): Promise<Done<{ token: string; expires: Date }>> {
  const seat = await seatOf(organizationId, actorId);
  if (seat?.status !== MemberStatus.ACTIVE || seat.memberType !== MemberType.HUMAN)
    return no("notMember");
  return { ok: true, ...sealInvite({ organizationId, memberId: seat.id }) };
}

/** Who invites and where to, for the page a link opens; null when it no longer holds. */
export async function readInvite(token: string) {
  const held = openInvite(token);
  if (!held) return null;
  const inviter = await db.query.members.findFirst({
    where: and(
      eq(members.id, held.memberId),
      eq(members.organizationId, held.organizationId),
      eq(members.status, MemberStatus.ACTIVE),
    ),
    with: { organization: { columns: { slug: true, name: true } } },
  });
  return inviter?.ocActorId
    ? { ...held, inviter: { ...inviter, ocActorId: inviter.ocActorId } }
    : null;
}

/** Asks the members for a seat, with an invitation. The vote starts at once. */
export async function askToJoin(
  token: string,
  actorId: string,
  input: { name: string; why: string },
): Promise<Done<{ proposalId: string }>> {
  const name = input.name.replace(/\s+/gu, " ").trim();
  if (name.length < NAME_MIN || name.length > NAME_MAX) return no("name");
  const held = await readInvite(token);
  if (!held) return no("badInvite");
  const { organizationId, inviter } = held;
  const standing = await standingIn(organizationId, actorId);
  if (standing.state === "member") return no("already");
  if (standing.state === "suspended") return no("suspended");
  if (standing.state === "asked") return no("asked", standing.proposalId);
  if (standing.state === "offered") return no("already");
  const [used] = await db
    .select({ id: proposals.id })
    .from(proposals)
    .where(
      and(
        eq(proposals.organizationId, organizationId),
        sql`${proposals.effect}->>'invite' = ${held.nonce}`,
      ),
    )
    .limit(1);
  if (used) return no("usedInvite");
  const person = await seatHeldByPerson(organizationId, actorId);
  if (!person.ok) return no(person.reason === "already_seated" ? "secondSeat" : "unavailable");

  const why = input.why.trim().slice(0, WHY_MAX);
  const filed = await createProposal({
    orgSlug: inviter.organization.slug,
    category: DecisionCategory.MEMBERSHIP,
    title: `${name} asks to join`,
    body: [
      `${inviter.displayName} invited ${name}, who asks for a seat.`,
      why ? `In their own words:\n\n${why}` : null,
      "If the members agree, the seat is offered. It is taken only if they still want it.",
    ]
      .filter(Boolean)
      .join("\n\n"),
    effect: { kind: "admit", name, tag: admissionTag(organizationId, actorId), invite: held.nonce },
    by: { via: "account", actorId: inviter.ocActorId },
  });
  if (!filed.created || !filed.proposalId) return no("failed");
  // Left as a suggestion any member can open, should the vote not start by itself.
  await openSession(filed.proposalId).catch((error: unknown) =>
    console.error("[belonging] the vote on a request did not start", { error }),
  );
  return { ok: true, proposalId: filed.proposalId };
}

/** Takes the seat the members offered. Nobody is seated without this. */
export async function takeSeat(
  organizationId: string,
  actorId: string,
): Promise<Done<{ memberId: string }>> {
  const standing = await standingIn(organizationId, actorId);
  if (standing.state === "member") return no("already");
  if (standing.state === "suspended") return no("suspended");
  if (standing.state === "asked") return no("asked", standing.proposalId);
  if (standing.state === "outside") return no("noOffer");
  const person = await seatHeldByPerson(organizationId, actorId);
  if (!person.ok) return no(person.reason === "already_seated" ? "secondSeat" : "unavailable");
  const { name, sessionId, proposalId, seat } = standing;
  const fields = {
    displayName: name,
    status: MemberStatus.ACTIVE,
    personTag: person.tag,
    joinedAt: new Date(),
  };
  try {
    const memberId = await db.transaction(async (tx) => {
      const [row] = seat
        ? await tx
            .update(members)
            .set(fields)
            .where(and(eq(members.id, seat), eq(members.status, MemberStatus.RETIRED)))
            .returning({ id: members.id })
        : await tx
            .insert(members)
            .values({ ...fields, organizationId, memberType: MemberType.HUMAN, ocActorId: actorId })
            .returning({ id: members.id });
      if (!row) throw new Error("the seat changed meanwhile");
      await tx.insert(auditEvents).values({
        organizationId,
        eventType: AuditEventType.MEMBER_ADDED,
        actorMemberId: row.id,
        subjectType: "member",
        subjectId: row.id,
        payload: {
          displayName: name,
          memberType: MemberType.HUMAN,
          approvedBySessionId: sessionId,
          proposalId,
          ...(seat ? { returned: true } : {}),
        },
      });
      return row.id;
    });
    return { ok: true, memberId };
  } catch (error) {
    // Two presses at once: the second meets the index, and the seat is already theirs.
    const now = await seatOf(organizationId, actorId);
    if (now?.status === MemberStatus.ACTIVE) return { ok: true, memberId: now.id };
    console.error("[belonging] a seat could not be taken", { organizationId, error });
    return no("failed");
  }
}

/**
 * Leaves a group. Nobody is asked and nothing can refuse it: not an open vote,
 * not a mandate, not being the last. What the person did stays on the record;
 * votes already cast stand, and their mandate ends with the seat.
 */
export async function leave(organizationId: string, actorId: string): Promise<Done<object>> {
  return db.transaction(async (tx): Promise<Done<object>> => {
    const [seat] = await tx
      .select()
      .from(members)
      .where(
        and(
          eq(members.organizationId, organizationId),
          eq(members.ocActorId, actorId),
          ne(members.status, MemberStatus.RETIRED),
        ),
      )
      .for("update");
    if (!seat) return no("notMember");
    await tx
      .update(members)
      .set({ status: MemberStatus.RETIRED, holdsMandate: false, mandateUntil: null })
      .where(eq(members.id, seat.id));
    await tx.insert(auditEvents).values({
      organizationId,
      eventType: AuditEventType.MEMBER_STATUS_CHANGED,
      actorMemberId: seat.id,
      subjectType: "member",
      subjectId: seat.id,
      payload: {
        displayName: seat.displayName,
        from: seat.status,
        to: MemberStatus.RETIRED,
        left: true,
        ...(seat.holdsMandate ? { mandateEnded: true } : {}),
      },
    });
    return { ok: true };
  });
}

export interface Waiting {
  kind: "vote" | "seat";
  group: { slug: string; name: string };
  title: string;
  href: string;
  closesAt: string | null;
}

/** How far back an offered seat is looked for on a person's own page. */
const OFFERS_LOOKED_AT = 1000;

/** What waits for a person across every group: votes they may cast and have not, and seats offered. */
export async function waitingFor(actorId: string): Promise<Waiting[]> {
  const seats = await db.query.members.findMany({
    where: and(eq(members.ocActorId, actorId), eq(members.status, MemberStatus.ACTIVE)),
    with: { organization: { columns: { slug: true, name: true } } },
  });
  const byGroup = new Map(seats.map((s) => [s.organizationId, s]));
  const open = seats.length
    ? await db
        .select({
          proposalId: proposals.id,
          title: proposals.title,
          organizationId: proposals.organizationId,
          sessionId: votingSessions.id,
          closesAt: votingSessions.closesAt,
          electorate: votingSessions.electorate,
          decidedBy: votingSessions.decidedBy,
          roll: votingSessions.mandateRoll,
          opensAt: votingSessions.opensAt,
        })
        .from(votingSessions)
        .innerJoin(proposals, eq(proposals.id, votingSessions.proposalId))
        .where(
          and(
            eq(votingSessions.status, SessionStatus.ACTIVE),
            inArray(proposals.organizationId, [...byGroup.keys()]),
          ),
        )
        .orderBy(votingSessions.closesAt)
    : [];
  const cast = open.length
    ? await db
        .select({ sessionId: votes.sessionId })
        .from(votes)
        .where(
          and(
            inArray(
              votes.sessionId,
              open.map((s) => s.sessionId),
            ),
            inArray(
              votes.memberId,
              seats.map((s) => s.id),
            ),
          ),
        )
    : [];
  const voted = new Set(cast.map((v) => v.sessionId));
  const now = new Date();
  const ballots = open.flatMap((s): Waiting[] => {
    const seat = byGroup.get(s.organizationId)!;
    const mayVote =
      s.closesAt > now &&
      (s.electorate !== Electorate.HUMANS_ONLY || seat.memberType === MemberType.HUMAN) &&
      (s.decidedBy !== DecisionBody.MANDATE ||
        (Array.isArray(s.roll) && (s.roll as unknown[]).includes(seat.id)));
    if (!mayVote || voted.has(s.sessionId)) return [];
    return [
      {
        kind: "vote",
        group: seat.organization,
        title: s.title,
        href: `/proposals/${s.proposalId}`,
        closesAt: s.closesAt.toISOString(),
      },
    ];
  });

  const offers = await db
    .select({
      organizationId: proposals.organizationId,
      tag: sql<string>`${proposals.effect}->>'tag'`,
      slug: organizations.slug,
      name: organizations.name,
    })
    .from(proposals)
    .innerJoin(votingSessions, eq(votingSessions.proposalId, proposals.id))
    .innerJoin(organizations, eq(organizations.id, proposals.organizationId))
    .where(
      and(
        sql`${proposals.effect}->>'kind' = 'admit'`,
        eq(votingSessions.outcome, SessionOutcome.APPROVED),
      ),
    )
    .orderBy(desc(votingSessions.closedAt))
    .limit(OFFERS_LOOKED_AT);
  const mine = new Map(
    offers
      .filter(
        (o) => !byGroup.has(o.organizationId) && o.tag === admissionTag(o.organizationId, actorId),
      )
      .map((o) => [o.organizationId, o]),
  );
  const chairs: Waiting[] = [];
  for (const o of mine.values()) {
    if ((await standingIn(o.organizationId, actorId)).state !== "offered") continue;
    chairs.push({
      kind: "seat",
      group: { slug: o.slug, name: o.name },
      title: `${o.name} said yes`,
      href: `/join?org=${o.slug}`,
      closesAt: null,
    });
  }
  return [...chairs, ...ballots];
}
