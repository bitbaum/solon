/**
 * Law drafts in the database. A draft is private: every read here takes the
 * viewer and answers only the owner or the founder, and nothing else in the
 * app reads the table.
 *
 * Approval is the founder's alone, and publishes and opens the vote in one
 * transaction, so no law proposal is ever publicly visible as a draft.
 */
import { and, count, desc, eq, sql } from "drizzle-orm";
import { db, type Tx } from "@/lib/db/client";
import { lawDrafts, type LawDraftRow } from "@/lib/db/law-drafts-schema";
import {
  AuditEventType,
  DecisionCategory,
  MemberStatus,
  MemberType,
  Proof,
  ProposalStatus,
  auditEvents,
  members,
  proposals,
} from "@/lib/db/schema";
import { founderRule, isFounder } from "./founder";
import {
  ANONYMOUS_AUTHOR,
  authorOf,
  canSeeDraft,
  draftProblems,
  LAW_AUTHOR_ACTOR_ID,
  lawContentHash,
  ownerNameOf,
  readEvidence,
  REASON_MAX,
  SUMMARY_MAX,
  type DraftProblem,
  type LawContent,
} from "./law-draft";
import { primaryOrg } from "./org";
import { voterRef } from "./proof";
import { TITLE_MAX } from "./proposal-draft";
import { openSession } from "./voting";
import { loadDraftArticle, type ArticleQuery } from "@/lib/law/draft/article";
import { safeHttpsUrl } from "@/lib/law/draft/evidence";
import { attachCitedViews } from "@/lib/statistics/views";

export const OPEN_DRAFTS_MAX = 20;
export const DRAFTS_PER_HOUR = 10;

export interface LawDraftInput extends ArticleQuery {
  title: string;
  summary: string;
  why: string;
  after: string;
  evidence: string[];
  showName: boolean;
  source: "biaslens" | "direct";
  sourceUrl: string | null;
}

export type SaveProblem = DraftProblem | "article" | "no_org" | "limit_open" | "limit_hour";

/** Save a draft for the signed-in account. Membership is not needed. */
export async function createLawDraft(
  input: LawDraftInput,
  owner: { actorId: string; name: string | null },
): Promise<{ ok: true; id: string } | { ok: false; code: SaveProblem }> {
  const article = await loadDraftArticle(db, input);
  if (!article) return { ok: false, code: "article" };
  const title = input.title.trim();
  const why = input.why.replace(/\r\n?/g, "\n").trim();
  const after = input.after.replace(/\r\n?/g, "\n").trim();
  const [problem] = draftProblems({ title, why, before: article.text, after });
  if (problem) return { ok: false, code: problem };
  const org = await primaryOrg();
  if (!org) return { ok: false, code: "no_org" };

  const ownerName = ownerNameOf(owner.name);
  const sourceUrl = input.sourceUrl ? safeHttpsUrl(input.sourceUrl) : null;
  const content: LawContent = {
    before: article.text,
    after,
    evidence: readEvidence(input.evidence).evidence,
    route: article.route,
    source: { kind: input.source, url: sourceUrl },
    summary: input.summary.trim().slice(0, SUMMARY_MAX),
    base: article.base,
    author: authorOf(ownerName, input.showName),
  };
  const contentHash = lawContentHash(content);

  return db.transaction(async (tx) => {
    // One save at a time per owner, so the limits and the duplicate check hold.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`law_drafts:${owner.actorId}`}))`);
    const mine = eq(lawDrafts.ownerActorId, owner.actorId);
    const waiting = and(mine, eq(lawDrafts.status, "submitted"));
    const [same] = await tx
      .select({ id: lawDrafts.id })
      .from(lawDrafts)
      .where(
        and(
          waiting,
          eq(lawDrafts.contentHash, contentHash),
          eq(lawDrafts.target, article.target),
          eq(lawDrafts.title, title.slice(0, TITLE_MAX)),
          eq(lawDrafts.body, why),
        ),
      )
      .limit(1);
    if (same) return { ok: true as const, id: same.id };
    const [open] = await tx.select({ n: count() }).from(lawDrafts).where(waiting);
    if (open!.n >= OPEN_DRAFTS_MAX) return { ok: false as const, code: "limit_open" as const };
    const [recent] = await tx
      .select({ n: count() })
      .from(lawDrafts)
      .where(and(mine, sql`${lawDrafts.createdAt} > now() - interval '1 hour'`));
    if (recent!.n >= DRAFTS_PER_HOUR) return { ok: false as const, code: "limit_hour" as const };
    const [row] = await tx
      .insert(lawDrafts)
      .values({
        ownerActorId: owner.actorId,
        ownerName,
        organizationId: org.id,
        status: "submitted",
        target: article.target,
        title,
        body: why,
        proposedContent: content,
        contentHash,
        source: input.source,
        sourceUrl,
        submittedAt: sql`now()`,
      })
      .returning({ id: lawDrafts.id });
    return { ok: true as const, id: row!.id };
  });
}

/** The draft for its owner or the founder; null for everyone else, as for a missing id. */
export async function getDraftForViewer(
  id: string,
  viewerActorId: string | null | undefined,
): Promise<LawDraftRow | null> {
  if (!viewerActorId) return null;
  const [row] = await db.select().from(lawDrafts).where(eq(lawDrafts.id, id)).limit(1);
  if (!row) return null;
  return canSeeDraft(row.ownerActorId, viewerActorId, founderRule().founderActorId) ? row : null;
}

export function listOwnDrafts(actorId: string): Promise<LawDraftRow[]> {
  return db
    .select()
    .from(lawDrafts)
    .where(eq(lawDrafts.ownerActorId, actorId))
    .orderBy(desc(lawDrafts.createdAt))
    .limit(100);
}

/** The drafts waiting for the founder, newest first. Throws for anyone else. */
export async function listAllDraftsForFounder(actorId: string): Promise<LawDraftRow[]> {
  if (!isFounder(actorId)) throw new Error("only the founder reviews law drafts");
  return db
    .select()
    .from(lawDrafts)
    .where(eq(lawDrafts.status, "submitted"))
    .orderBy(desc(lawDrafts.submittedAt))
    .limit(200);
}

export type DecisionProblem = "forbidden" | "decided" | "reason" | "vote";

/** The one retired member every approved draft is filed under, made on first need. */
async function lawAuthorMember(tx: Tx, organizationId: string) {
  await tx
    .insert(members)
    .values({
      organizationId,
      displayName: ANONYMOUS_AUTHOR,
      memberType: MemberType.HUMAN,
      status: MemberStatus.RETIRED,
      ocActorId: LAW_AUTHOR_ACTOR_ID,
    })
    .onConflictDoNothing();
  const member = await tx.query.members.findFirst({
    where: and(
      eq(members.organizationId, organizationId),
      eq(members.ocActorId, LAW_AUTHOR_ACTOR_ID),
    ),
  });
  return member!;
}

/**
 * Publish a draft as a proposal open for votes. It is filed directly, not
 * through `createProposal`, which demands a policy key: a passing vote on a law
 * change writes no policy and changes nothing by itself.
 */
export async function approveLawDraft(
  draftId: string,
  actorId: string,
): Promise<{ ok: true; proposalId: string } | { ok: false; code: DecisionProblem }> {
  if (!isFounder(actorId)) return { ok: false, code: "forbidden" };
  try {
    return await db.transaction(async (tx) => {
      const [draft] = await tx
        .select()
        .from(lawDrafts)
        .where(eq(lawDrafts.id, draftId))
        .for("update");
      if (!draft) return { ok: false as const, code: "forbidden" as const };
      if (draft.status === "approved" && draft.proposalId)
        return { ok: true as const, proposalId: draft.proposalId };
      if (draft.status !== "submitted") return { ok: false as const, code: "decided" as const };

      const author = await lawAuthorMember(tx, draft.organizationId);
      const [proposal] = await tx
        .insert(proposals)
        .values({
          organizationId: draft.organizationId,
          category: DecisionCategory.OPERATIONS,
          title: draft.title,
          body: draft.body,
          target: draft.target,
          proposedContent: draft.proposedContent,
          contentHash: draft.contentHash,
          policyKey: null,
          effect: null,
          proposerMemberId: author.id,
          proof: Proof.ACCOUNT,
          proposerSignature: null,
          status: ProposalStatus.DRAFT,
        })
        .returning();
      await attachCitedViews(tx, proposal!.id, draft.body, author.id);
      await tx
        .update(lawDrafts)
        .set({
          status: "approved",
          proposalId: proposal!.id,
          decidedByActorId: actorId,
          decidedAt: sql`now()`,
          updatedAt: sql`now()`,
        })
        .where(eq(lawDrafts.id, draft.id));
      await tx.insert(auditEvents).values({
        organizationId: draft.organizationId,
        eventType: AuditEventType.PROPOSAL_CREATED,
        actorMemberId: author.id,
        subjectType: "proposal",
        subjectId: proposal!.id,
        payload: {
          category: DecisionCategory.OPERATIONS,
          title: draft.title,
          memberType: author.memberType,
          proof: Proof.ACCOUNT,
          proposer: voterRef(author),
          policyKey: null,
          contentHash: draft.contentHash,
          target: draft.target,
        },
      });
      await openSession(proposal!.id, { approvedByFounder: true, tx });
      return { ok: true as const, proposalId: proposal!.id };
    });
  } catch (e) {
    // Everything rolled back: the draft still waits and can be approved again.
    console.error("law draft approval failed", e);
    return { ok: false, code: "vote" };
  }
}

/** Turn a draft down with a reason its owner reads. Publishes and records nothing public. */
export async function rejectLawDraft(
  draftId: string,
  actorId: string,
  reason: string,
): Promise<{ ok: true } | { ok: false; code: DecisionProblem }> {
  if (!isFounder(actorId)) return { ok: false, code: "forbidden" };
  const text = reason.trim();
  if (!text || text.length > REASON_MAX) return { ok: false, code: "reason" };
  const done = await db
    .update(lawDrafts)
    .set({
      status: "rejected",
      decisionReason: text,
      decidedByActorId: actorId,
      decidedAt: sql`now()`,
      updatedAt: sql`now()`,
    })
    .where(and(eq(lawDrafts.id, draftId), eq(lawDrafts.status, "submitted")))
    .returning({ id: lawDrafts.id });
  return done.length ? { ok: true } : { ok: false, code: "decided" };
}
