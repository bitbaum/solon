/**
 * Swiss federal popular votes beside the places: a proposal's title in the
 * reader's language, and how one commune voted on each. The proposals are
 * config (FEDERAL_VOTES); each commune's result is a fact.
 */
import { sql } from "drizzle-orm";
import {
  DECIDING_QUESTION,
  FEDERAL_VOTES,
  VOTE_METRICS,
  type FederalVote,
} from "@/lib/config/places/federal-votes";
import { eventSlugOfFederalVote } from "@/lib/config/statistics/events-swissvotes";
import type { Database } from "@/lib/db/client";
import { rowsOf } from "@/lib/db/rows";
import { eventPath } from "@/lib/statistics/present";

export { DECIDING_QUESTION, FEDERAL_VOTES, type FederalVote };

/** The page of the vote as a law event: who stood where and the numbers around it. Null where none is held. */
export function voteEventPath(vote: Pick<FederalVote, "id">): string | null {
  const slug = eventSlugOfFederalVote(vote.id);
  return slug ? eventPath(slug) : null;
}

/** The title in the reader's language; English where the office gives none in it, then German. */
export function voteTitle(vote: FederalVote, locale: string): string {
  const own = vote.title[locale as keyof FederalVote["title"]];
  return own ?? vote.title.en ?? vote.title.de ?? vote.id;
}

/** One proposal as a place voted on it, beside the country's result. */
export interface PlaceVote {
  vote: FederalVote;
  /** Per cent of valid votes that said yes here. */
  yesPercent: number;
  /** Per cent of those entitled who voted here. */
  turnoutPercent: number | null;
}

/** Every counted proposal the place has a result for, newest first. */
export async function loadPlaceVotes(db: Database, jurisdictionId: string): Promise<PlaceVote[]> {
  const rows = rowsOf<{ metric_key: string; variant: string; value: string }>(
    await db.execute(sql`
      SELECT metric_key, variant, value_numeric::text AS value
      FROM facts
      WHERE jurisdiction_id = ${jurisdictionId}
        AND metric_key IN (${VOTE_METRICS.yes}, ${VOTE_METRICS.turnout})
        AND variant IS NOT NULL AND superseded_at IS NULL AND value_numeric IS NOT NULL`),
  );
  if (rows.length === 0) return [];
  const yes = new Map<string, number>();
  const turnout = new Map<string, number>();
  for (const r of rows) {
    (r.metric_key === VOTE_METRICS.yes ? yes : turnout).set(r.variant, Number(r.value) * 100);
  }
  return FEDERAL_VOTES.filter((v) => yes.has(v.id)).map((vote) => ({
    vote,
    yesPercent: yes.get(vote.id)!,
    turnoutPercent: turnout.get(vote.id) ?? null,
  }));
}

/** Proposals not yet voted on, soonest first. A day that has passed is not coming, counted here or not. */
export const upcomingVotes = (today = new Date().toISOString().slice(0, 10)): FederalVote[] =>
  [...FEDERAL_VOTES.filter((v) => !v.counted && v.date >= today)].reverse();
