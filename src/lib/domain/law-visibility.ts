/**
 * Which proposals the public may see. A law change that nobody has opened for
 * a vote is not public: it was either never approved by the founder, or came in
 * through the signed API. Every public list of proposals uses `publicProposals`
 * (a test fails a reader that uses `realProposals` alone).
 */
import { and, not, sql } from "drizzle-orm";
import { proposals } from "@/lib/db/schema";
import { realProposals } from "./test-data";

export const isLawTarget = (target: string | null | undefined): boolean =>
  Boolean(target?.startsWith("law:"));

export const isHiddenLawProposal = (p: { target: string | null; status: string }): boolean =>
  isLawTarget(p.target) && p.status === "DRAFT";

/** `isHiddenLawProposal` in SQL. `coalesce`, or a NULL target would hide every plain proposal. */
export const hiddenLawProposal = sql`(coalesce(${proposals.target}, '') LIKE 'law:%' AND ${proposals.status} = 'DRAFT')`;

export const publicProposals = and(realProposals, not(hiddenLawProposal))!;
