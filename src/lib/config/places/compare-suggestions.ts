/**
 * The places /compare offers to add with one tap, beside the ones near the
 * reader and the ones they compared before. Chosen by hand, not measured: the
 * page calls them suggestions, never "popular". Each is a place's slug path; a
 * path the register no longer holds is left out on the page, not shown broken.
 * The mix is deliberate: two Swiss towns, a neighbour with its own law, small
 * states, and countries whose law on the first compared topic differs.
 */
export const COMPARE_SUGGESTIONS: readonly string[] = [
  "switzerland/zurich/bezirk-zurich/zurich",
  "liechtenstein/oberland/vaduz",
  "world/monaco",
  "switzerland/zug/kanton-zug/zug",
  "switzerland/geneve/canton-de-geneve/geneve",
  "world/germany",
  "world/netherlands",
  "world/portugal",
  "world/uruguay",
  "world/canada",
  "estonia",
];

/** The comparison the empty page and the docs open on: law that differs on one topic. */
export const WORKED_EXAMPLE: readonly string[] = COMPARE_SUGGESTIONS.slice(0, 3);
