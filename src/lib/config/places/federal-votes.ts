/**
 * Swiss federal popular votes: each proposal's titles and national result, as
 * the FSO publishes them for every vote day (scripts/fetch-federal-votes.mjs
 * writes this file, and the per-commune results the importer loads). Data the
 * pages read; the commune figures themselves are facts (`vote.federal.*`).
 */
import votes from "./federal-votes.json";

/** The stored metrics a commune's result is kept under, the variant naming the proposal. */
export const VOTE_METRICS = {
  yes: "vote.federal.yes_share",
  turnout: "vote.federal.turnout",
} as const;

/**
 * The FSO's kinds of proposal (vorlagenArtId): 1 a mandatory referendum, 2 an
 * optional referendum, 3 a popular initiative, 4 a popular initiative put to
 * the vote beside a counter-proposal, 5 that counter-proposal, 6 the deciding
 * question between the two.
 */
export type FederalVoteKind = 1 | 2 | 3 | 4 | 5 | 6;

/** The kind whose yes share is the share preferring the initiative, not a yes to a proposal. */
export const DECIDING_QUESTION: FederalVoteKind = 6;

export interface FederalVote {
  /** The FSO's number for the proposal. */
  id: string;
  /** The vote day, YYYY-MM-DD. */
  date: string;
  kind: FederalVoteKind;
  /** As published: en, de, fr, it and rm where the office gives them. */
  title: Partial<Record<"en" | "de" | "fr" | "it" | "rm", string>>;
  /** Whether a majority of the cantons was needed as well as of the people. */
  doubleMajority: boolean;
  /** Counted everywhere: false for a vote still to come. */
  counted: boolean;
  /** The office has not yet confirmed the result. */
  provisional: boolean;
  accepted?: boolean;
  yesPercent?: number;
  turnoutPercent?: number;
  /** Cantonal votes, half-cantons counting a half. */
  cantons?: { yes: number; no: number };
}

/** Newest first. */
export const FEDERAL_VOTES = votes as readonly FederalVote[];
