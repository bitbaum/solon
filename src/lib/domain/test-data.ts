import { not, sql } from "drizzle-orm";
import { proposals } from "@/lib/db/schema";

/**
 * Smoke-test and end-to-end rows live in the production database (the
 * governance rail is exercised end to end there). They are real rows, kept for
 * the audit trail, but they are never shown on a public page. The rule is by
 * title, in one place, so a page cannot forget it: a SQL condition for lists
 * and a predicate for a single row. Both read the same pattern.
 */
const TEST_TITLE =
  /(^|[^a-z])(smoke[ -]?test|e2e|end[ -]to[ -]end test|\[test\])([^a-z]|$)|^test( |$)/i;

/** True for a proposal that is test data, by its title. */
export const isTestProposal = (p: { title: string }): boolean => TEST_TITLE.test(p.title);

/** The same rule as a condition: only proposals that are not test data. */
export const realProposals = not(
  sql`${proposals.title} ~* '(^|[^a-z])(smoke[ -]?test|e2e|end[ -]to[ -]end test|\\[test\\])([^a-z]|$)|^test( |$)'`,
);
