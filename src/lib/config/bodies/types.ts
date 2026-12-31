/**
 * A body of a place: who makes, applies, judges or counts there, and where its
 * own website is (design: docs/design/2026-12-bodies.md).
 *
 * One shape for every place. A body says which place it belongs to by one of
 * the place's identifiers, the same way a law authority and a statistics
 * office do, so it hangs off the places graph and states no level and no
 * parent of its own. What kind it is comes from a short closed list that the
 * mechanisms reason with (a route says which kinds may start it); everything
 * else about it is content.
 *
 * No people. A body's members are on the body's own site; `members` is the
 * address of that page and nothing more.
 */

/**
 * What a body is, across places. Closed and small on purpose: a kind is added
 * only when a mechanism has to tell it from the others. `other` is a body the
 * place's own law names that no mechanism addresses yet.
 */
export const BODY_KINDS = [
  "legislature",
  "head_of_state",
  "government",
  "court",
  "electoral_body",
  "statistics_office",
  "other",
] as const;
export type BodyKind = (typeof BODY_KINDS)[number];

/** An address on a body's own site, and the day it was opened and answered. */
export interface BodyLink {
  url: string;
  /** `YYYY-MM-DD`. */
  readOn: string;
}

export interface PlaceBody {
  /** Unique among all bodies. */
  key: string;
  /** The place it is a body of, by an identifier Places knows the place by. */
  place: { scheme: string; value: string };
  kind: BodyKind;
  /**
   * What the body calls itself, by language: as its own site writes it, and in
   * English. The words are the body's; they say nothing about its standing.
   */
  name: Readonly<Record<string, string>> & { en: string };
  /** The language its own site is written in: a key of `name`. */
  language: string;
  /** Its official website. */
  website: BodyLink;
  /** The page on which the body itself lists its members. */
  members?: BodyLink;
  /** Where it publishes what it decides. */
  publishes?: BodyLink;
}
