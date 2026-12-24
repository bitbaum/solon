import type { DecisionCategory, SessionStatus, VoteThreshold } from "@/lib/db/enums";
import { SessionOutcome } from "@/lib/db/enums";
import { methodId } from "./methods/db-enum";
import type { Aggregate } from "./methods/types";
import { BODY_MAX, TITLE_MAX, isFileableCategory } from "./proposal-draft";
import { decideOutcome } from "./tally";

/** A closed vote whose options shared first place: nothing was decided. */
export interface Tie {
  /** The names of the options that share first place. */
  options: string[];
  /** The proposal form with only those options in it; null where the form cannot file its category. */
  href: string | null;
}

const PREFIX = "Vote again: ";

/**
 * The second vote is a new proposal, filed by a member under their own name: the first one
 * was signed for the options it had, and nobody's signature may be moved to other options.
 */
export function tieOf(params: {
  session: {
    status: SessionStatus;
    outcome: SessionOutcome | null;
    method: Parameters<typeof methodId>[0];
    threshold: VoteThreshold;
    quorumPercent: number;
    eligibleWeight: string | number;
  };
  aggregate: Aggregate | null;
  proposal: { title: string; body: string; category: DecisionCategory };
  orgSlug: string;
}): Tie | null {
  const { session, aggregate, proposal, orgSlug } = params;
  // A vote closed before ties were recognised keeps the result it was given.
  if (!aggregate || session.status !== "CLOSED" || session.outcome === SessionOutcome.APPROVED)
    return null;
  const { tied } = decideOutcome({
    aggregate,
    threshold: session.threshold,
    quorumPercent: session.quorumPercent,
    eligibleWeight: Number(session.eligibleWeight),
  });
  if (tied.length === 0) return null;
  const options = (aggregate.ranked ?? []).filter((r) => tied.includes(r.key)).map((r) => r.label);
  if (!isFileableCategory(proposal.category)) return { options, href: null };
  const title = proposal.title.startsWith(PREFIX) ? proposal.title : PREFIX + proposal.title;
  const query = new URLSearchParams({
    org: orgSlug,
    category: proposal.category,
    method: methodId(session.method),
    title: title.slice(0, TITLE_MAX),
    body: `The first vote ended in a tie, so this one is only between: ${options.join(", ")}.\n\n${proposal.body}`.slice(
      0,
      BODY_MAX,
    ),
    options: options.join("\n"),
  });
  return { options, href: `/propose?${query}` };
}
