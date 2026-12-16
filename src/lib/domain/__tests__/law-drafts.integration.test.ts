/**
 * Law drafts against a real database (INTEGRATION=1, migrations applied): who
 * may save, read and decide one, and what approval writes.
 *
 * Approval files under Solon's primary organization, so the founder seat of
 * this test is only an env value: the founder needs no seat to approve.
 */
import { randomInt, randomUUID } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db/client";
import { lawDrafts } from "@/lib/db/law-drafts-schema";
import {
  legalActIdentifiers,
  legalActs,
  legalActVersions,
  legalProvisions,
} from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import {
  auditEvents,
  members,
  policies,
  proposals,
  votingSessions,
  AuditEventType,
  MemberStatus,
} from "@/lib/db/schema";
import { proposerName, type LawContent } from "@/lib/domain/law-draft";
import {
  approveLawDraft,
  createLawDraft,
  DRAFTS_PER_HOUR,
  getDraftForViewer,
  listAllDraftsForFounder,
  listOwnDrafts,
  OPEN_DRAFTS_MAX,
  rejectLawDraft,
  type LawDraftInput,
} from "@/lib/domain/law-drafts";
import { publicProposals } from "@/lib/domain/law-visibility";
import { primaryOrg } from "@/lib/domain/org";
import { openSession } from "@/lib/domain/voting";

const RUN = process.env.INTEGRATION === "1";

describe.skipIf(!RUN)("law drafts (database integration)", () => {
  const founder = `founder-${randomUUID()}`;
  // A number no real act has.
  const number = `9${randomInt(100, 999)}.${randomInt(1000, 9999)}`;
  let orgId = "";

  const input = (over: Partial<LawDraftInput> = {}): LawDraftInput => ({
    act: `SR ${number}`,
    art: "art_3",
    jurisdiction: "CH",
    lang: "de",
    title: `[test] law draft ${randomUUID()}`,
    summary: "",
    why: "Because the figures say so.",
    after: "The period is twenty days.",
    evidence: ["https://www.bfs.admin.ch/example"],
    showName: false,
    source: "direct",
    sourceUrl: null,
    ...over,
  });
  const account = () => ({ actorId: `acct-${randomUUID()}`, name: "Ada Example" });
  const save = async (owner = account(), over: Partial<LawDraftInput> = {}) => {
    const saved = await createLawDraft(input(over), owner);
    if (!saved.ok) throw new Error(saved.code);
    return { id: saved.id, owner };
  };

  beforeAll(async () => {
    vi.stubEnv("SOLON_FOUNDER_ACTOR_ID", founder);
    orgId = (await primaryOrg())!.id;
    // An approval opens a vote, which needs someone who can cast one.
    await db
      .insert(members)
      .values({
        organizationId: orgId,
        displayName: "Voter",
        memberType: "HUMAN",
        ocActorId: `voter-${randomUUID()}`,
      })
      .onConflictDoNothing();
    const [source] = await db
      .insert(sources)
      .values({
        sourceKey: "law-draft-test",
        retrievedAt: new Date(),
        url: "https://example.org/law-draft-test",
        contentSha256: "d".repeat(64),
        snapshotKey: "memory/law-draft-test",
        importerVersion: "law-draft-test-1",
        licenceSpdx: "CC0-1.0",
      })
      .returning({ id: sources.id });
    const [act] = await db
      .insert(legalActs)
      .values({ authority: "ch", kind: "statute", inForce: true, sourceId: source!.id })
      .returning({ id: legalActs.id });
    await db
      .insert(legalActIdentifiers)
      .values({ actId: act!.id, scheme: "systematic_number", value: number, sourceId: source!.id });
    const [version] = await db
      .insert(legalActVersions)
      .values({
        actId: act!.id,
        lang: "de",
        inForceFrom: "2026-01-01",
        status: "consolidated",
        format: "html",
        sourceId: source!.id,
      })
      .returning({ id: legalActVersions.id });
    await db.insert(legalProvisions).values({
      versionId: version!.id,
      path: "art_3",
      heading: "Art. 3",
      text: "The period is ten days.",
      ord: 0,
    });
  });

  it("lets an account that is no member save, once, without a public record", async () => {
    const owner = account();
    const same = input();
    const first = await createLawDraft(same, owner);
    const again = await createLawDraft(same, owner);
    expect(first.ok && again.ok && first.id === again.id).toBe(true);
    const [row] = await listOwnDrafts(owner.actorId);
    expect(row!.target).toBe(`law:CH:${number}#art_3`);
    expect(row!.status).toBe("submitted");
    expect((row!.proposedContent as LawContent).before).toBe("The period is ten days.");
    expect((row!.proposedContent as LawContent).author).toEqual({
      name: "A citizen",
      showName: false,
    });
    const filed = await db.select().from(proposals).where(eq(proposals.title, same.title));
    expect(filed).toEqual([]);
    const events = await db
      .select()
      .from(auditEvents)
      .where(sql`${auditEvents.payload}->>'title' = ${same.title}`);
    expect(events).toEqual([]);
  });

  it("refuses an unchanged text and an empty reason why", async () => {
    expect(await createLawDraft(input({ after: "The period is ten days." }), account())).toEqual({
      ok: false,
      code: "change",
    });
    expect(await createLawDraft(input({ why: "  " }), account())).toEqual({
      ok: false,
      code: "why",
    });
  });

  it("shows a draft to its owner and the founder only", async () => {
    const { id, owner } = await save();
    expect((await getDraftForViewer(id, owner.actorId))?.id).toBe(id);
    expect((await getDraftForViewer(id, founder))?.id).toBe(id);
    expect(await getDraftForViewer(id, "someone-else")).toBeNull();
    expect(await getDraftForViewer(id, null)).toBeNull();
    expect(await listOwnDrafts("someone-else")).toEqual([]);
    await expect(listAllDraftsForFounder("someone-else")).rejects.toThrow();
    expect((await listAllDraftsForFounder(founder)).map((d) => d.id)).toContain(id);
  });

  it("holds the hourly and the waiting limits", async () => {
    const owner = account();
    for (let n = 0; n < DRAFTS_PER_HOUR; n++) await save(owner);
    expect(await createLawDraft(input(), owner)).toEqual({ ok: false, code: "limit_hour" });
    await db
      .update(lawDrafts)
      .set({ createdAt: sql`now() - interval '2 hours'` })
      .where(eq(lawDrafts.ownerActorId, owner.actorId));
    for (let n = DRAFTS_PER_HOUR; n < OPEN_DRAFTS_MAX; n++) await save(owner);
    expect(await createLawDraft(input(), owner)).toEqual({ ok: false, code: "limit_open" });
  });

  it("rejects only for the founder, with a reason the owner reads", async () => {
    const { id, owner } = await save();
    expect(await rejectLawDraft(id, owner.actorId, "No.")).toEqual({
      ok: false,
      code: "forbidden",
    });
    expect(await rejectLawDraft(id, founder, "  ")).toEqual({ ok: false, code: "reason" });
    expect(await rejectLawDraft(id, founder, "Not this one.")).toEqual({ ok: true });
    expect((await getDraftForViewer(id, owner.actorId))?.decisionReason).toBe("Not this one.");
    expect(await approveLawDraft(id, founder)).toEqual({ ok: false, code: "decided" });
  });

  it("publishes once, open for votes, without a policy, under the shared seat", async () => {
    const hidden = await save();
    const named = await save(account(), { showName: true });
    expect(await approveLawDraft(hidden.id, hidden.owner.actorId)).toEqual({
      ok: false,
      code: "forbidden",
    });

    const first = await approveLawDraft(hidden.id, founder);
    const second = await approveLawDraft(hidden.id, founder);
    const other = await approveLawDraft(named.id, founder);
    if (!first.ok || !second.ok || !other.ok) throw new Error("approval failed");
    expect(second.proposalId).toBe(first.proposalId);

    const rows = await db
      .select()
      .from(proposals)
      .where(inArray(proposals.id, [first.proposalId, other.proposalId]));
    for (const p of rows) {
      expect(p.status).toBe("OPEN");
      expect(p.category).toBe("OPERATIONS");
      expect(p.policyKey).toBeNull();
      expect(p.effect).toBeNull();
    }
    expect(new Set(rows.map((p) => p.proposerMemberId)).size).toBe(1);
    const author = await db.query.members.findFirst({
      where: eq(members.id, rows[0]!.proposerMemberId),
    });
    expect(author).toMatchObject({ displayName: "A citizen", status: MemberStatus.RETIRED });
    const names = new Map(
      rows.map((p) => [p.id, proposerName({ ...p, proposer: { displayName: "A citizen" } })]),
    );
    expect(names.get(first.proposalId)).toBe("A citizen");
    expect(names.get(other.proposalId)).toBe("Ada Example");

    const draft = await getDraftForViewer(hidden.id, founder);
    expect(draft).toMatchObject({ status: "approved", proposalId: first.proposalId });
    const events = await db
      .select()
      .from(auditEvents)
      .where(
        and(
          eq(auditEvents.subjectId, first.proposalId),
          eq(auditEvents.eventType, AuditEventType.PROPOSAL_CREATED),
        ),
      );
    expect(events).toHaveLength(1);
    const sessions = await db
      .select()
      .from(votingSessions)
      .where(eq(votingSessions.proposalId, first.proposalId));
    expect(sessions).toHaveLength(1);
    expect(
      await db.select().from(policies).where(eq(policies.approvedBySessionId, sessions[0]!.id)),
    ).toEqual([]);
  });

  it("keeps a law change filed straight as a draft hidden and closed to others", async () => {
    const author = await db.query.members.findFirst({
      where: and(eq(members.organizationId, orgId), eq(members.status, MemberStatus.ACTIVE)),
    });
    const file = async (target: string | null) => {
      const [p] = await db
        .insert(proposals)
        .values({
          organizationId: orgId,
          category: "OPERATIONS",
          title: `Visibility ${randomUUID()}`,
          body: "b",
          target,
          proposerMemberId: author!.id,
          proof: "ACCOUNT",
        })
        .returning();
      return p!.id;
    };
    const law = await file(`law:CH:${number}#art_3`);
    const plain = await file(null);
    const listed = await db
      .select({ id: proposals.id })
      .from(proposals)
      .where(and(inArray(proposals.id, [law, plain]), publicProposals));
    expect(listed.map((p) => p.id)).toEqual([plain]);
    await expect(openSession(law)).rejects.toThrow(/only the founder/);
    await expect(openSession(plain)).resolves.toBeDefined();
  });
});
