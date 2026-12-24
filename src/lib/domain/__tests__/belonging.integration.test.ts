/**
 * Joining and leaving, against a real database: a second person comes into a
 * group founded by one, by both sides' choice, and anyone may go.
 *
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { MemberStatus, type GovernanceProfileId } from "@/lib/db/enums";
import { db } from "@/lib/db/client";
import { auditEvents, members, organizations, proposals } from "@/lib/db/schema";
import {
  askToJoin,
  invite,
  leave,
  sealInvite,
  standingIn,
  takeSeat,
  waitingFor,
} from "@/lib/domain/belonging";
import { genesisOpen, registerMember } from "@/lib/domain/membership";
import { createOrganization } from "@/lib/domain/organization";
import { closeSession, countable, submitVote } from "@/lib/domain/voting";

const RUN = process.env.INTEGRATION === "1";
const person = () => `actor-${randomUUID()}`;
const account = (actorId: string) => ({ via: "account" as const, actorId });

async function found(governanceProfile: GovernanceProfileId = "TOWN") {
  const founder = person();
  const slug = `bl-${randomUUID().slice(0, 8)}`;
  const made = await createOrganization({
    slug,
    name: `Group ${slug}`,
    actorId: founder,
    founderName: "Founder",
    governanceProfile,
  });
  expect(made).toMatchObject({ created: true });
  const org = (await db.query.organizations.findFirst({ where: eq(organizations.slug, slug) }))!;
  return { founder, slug, id: org.id };
}

async function invitationFrom(group: { id: string }, actorId: string) {
  const made = await invite(group.id, actorId);
  if (!made.ok) throw new Error(made.refusal);
  return made.token;
}

async function sessionOf(proposalId: string) {
  const p = await db.query.proposals.findFirst({
    where: eq(proposals.id, proposalId),
    with: { session: true },
  });
  return p!.session!;
}

/** Asks and has every one of these people vote. */
async function ask(
  group: { id: string },
  inviter: string,
  who: string,
  voters: string[],
  choice: "yes" | "no" = "yes",
) {
  const asked = await askToJoin(await invitationFrom(group, inviter), who, {
    name: "Ada",
    why: "",
  });
  if (!asked.ok) throw new Error(asked.refusal);
  const session = await sessionOf(asked.proposalId);
  for (const voter of voters) {
    const ballot = { method: "single_choice", choice };
    expect(await submitVote(session.id, { by: account(voter), ballot })).toMatchObject({
      stored: true,
    });
  }
  expect(await countable(session)).toBe(true);
  await closeSession(session.id);
  return asked.proposalId;
}

describe.runIf(RUN)("belonging (database integration)", () => {
  it("lets a second person into a group of one, once both sides chose it", async () => {
    const group = await found();
    const ada = person();
    const token = await invitationFrom(group, group.founder);
    const asked = await askToJoin(token, ada, { name: "Ada", why: "I bake." });
    if (!asked.ok) throw new Error(asked.refusal);
    expect(await standingIn(group.id, ada)).toMatchObject({ state: "asked" });
    expect(await takeSeat(group.id, ada)).toMatchObject({ ok: false, refusal: "asked" });

    // The vote started by itself and waits for the founder.
    expect(await waitingFor(group.founder)).toMatchObject([
      { kind: "vote", title: "Ada asks to join" },
    ]);
    const session = await sessionOf(asked.proposalId);
    expect(await countable(session)).toBe(false);
    const ballot = { method: "single_choice", choice: "yes" };
    expect(await submitVote(session.id, { by: account(group.founder), ballot })).toMatchObject({
      countable: true,
    });
    await closeSession(session.id);

    // A yes seats nobody: the seat waits until she takes it.
    expect(await standingIn(group.id, ada)).toMatchObject({ state: "offered", name: "Ada" });
    expect(await waitingFor(ada)).toMatchObject([{ kind: "seat", group: { slug: group.slug } }]);
    expect(await takeSeat(group.id, person())).toMatchObject({ ok: false, refusal: "noOffer" });
    expect((await takeSeat(group.id, ada)).ok).toBe(true);
    expect(await standingIn(group.id, ada)).toMatchObject({ state: "member" });
    expect(await waitingFor(ada)).toEqual([]);
  });

  it("seats nobody after a no, and lets one invitation ask once", async () => {
    const group = await found();
    const bob = person();
    await ask(group, group.founder, bob, [group.founder], "no");
    expect(await standingIn(group.id, bob)).toEqual({ state: "outside" });
    expect(await takeSeat(group.id, bob)).toMatchObject({ ok: false, refusal: "noOffer" });

    const token = await invitationFrom(group, group.founder);
    expect((await askToJoin(token, person(), { name: "Cy", why: "" })).ok).toBe(true);
    expect(await askToJoin(token, person(), { name: "Di", why: "" })).toMatchObject({
      refusal: "usedInvite",
    });
  });

  it("takes invitations only from someone who sits there", async () => {
    const group = await found();
    expect(await invite(group.id, person())).toMatchObject({ ok: false, refusal: "notMember" });
    const forged = sealInvite({ organizationId: group.id, memberId: randomUUID() }).token;
    expect(await askToJoin(forged, person(), { name: "Eve", why: "" })).toMatchObject({
      refusal: "badInvite",
    });
    const token = await invitationFrom(group, group.founder);
    await leave(group.id, group.founder);
    expect(await askToJoin(token, person(), { name: "Flo", why: "" })).toMatchObject({
      refusal: "badInvite",
    });
  });

  it("lets anyone leave at once, and a yes from before does not bring them back", async () => {
    const group = await found();
    const ada = person();
    await ask(group, group.founder, ada, [group.founder]);
    await takeSeat(group.id, ada);
    expect((await leave(group.id, ada)).ok).toBe(true);
    expect(await leave(group.id, ada)).toMatchObject({ ok: false, refusal: "notMember" });
    expect(await standingIn(group.id, ada)).toEqual({ state: "outside" });
    expect(await takeSeat(group.id, ada)).toMatchObject({ refusal: "noOffer" });

    // Asked and agreed anew, she has the one seat again, not a second.
    await ask(group, group.founder, ada, [group.founder]);
    expect((await takeSeat(group.id, ada)).ok).toBe(true);
    const seats = await db.query.members.findMany({
      where: and(eq(members.organizationId, group.id), eq(members.ocActorId, ada)),
    });
    expect(seats).toHaveLength(1);
    expect(seats[0]!.status).toBe(MemberStatus.ACTIVE);
  });

  it("ends a mandate with the seat, and hands an empty group to nobody", async () => {
    const group = await found("SOLE");
    await leave(group.id, group.founder);
    const [seat] = await db.query.members.findMany({
      where: eq(members.organizationId, group.id),
    });
    expect(seat).toMatchObject({ status: MemberStatus.RETIRED, holdsMandate: false });
    expect(await genesisOpen(group.slug)).toBe(false);
    const before = process.env.SOLON_FOUNDER_ACTOR_ID;
    const named = person();
    process.env.SOLON_FOUNDER_ACTOR_ID = named;
    try {
      const claimed = await registerMember({
        orgSlug: group.slug,
        actorId: named,
        displayName: "Operator",
      });
      expect(claimed.registered).toBe(false);
    } finally {
      if (before === undefined) delete process.env.SOLON_FOUNDER_ACTOR_ID;
      else process.env.SOLON_FOUNDER_ACTOR_ID = before;
    }
  });

  it("writes who came and went on the record, and never which account asked", async () => {
    const group = await found();
    const ada = person();
    await ask(group, group.founder, ada, [group.founder]);
    await takeSeat(group.id, ada);
    await leave(group.id, ada);
    const events = await db.query.auditEvents.findMany({
      where: eq(auditEvents.organizationId, group.id),
    });
    const types = events.map((e) => e.eventType);
    expect(types).toContain("MEMBER_ADDED");
    expect(types).toContain("MEMBER_STATUS_CHANGED");
    expect(JSON.stringify(events)).not.toContain(ada);
  });
});
