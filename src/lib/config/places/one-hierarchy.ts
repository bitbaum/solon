/**
 * What still states a hierarchy, a level list or a list of countries outside Places, and why each
 * may (design: docs/design/2026-12-one-graph.md). `pnpm run check:places-literals` and
 * src/lib/__tests__/one-graph.test.ts fail on any statement that is not a row here, and on a row
 * that no longer finds one, so the list only shrinks unless somebody writes down a reason.
 */
import type { HierarchyClaim } from "@/lib/places/guards/one-hierarchy";

export interface KeptClaim {
  file: string;
  claim: HierarchyClaim;
  why: string;
}

/** The code the rule is about: everything but Places itself, which is where these facts live. */
export const ONE_HIERARCHY_ROOTS = ["src"];
export const ONE_HIERARCHY_PLACES = [
  "src/lib/places",
  "src/lib/config/places",
  "src/lib/tax-model",
];

export const ONE_HIERARCHY_KEPT: readonly KeptClaim[] = [
  {
    file: "src/lib/config/law/index.ts",
    claim: "parent",
    why: "A commune's law sits within its canton's or country's. The place itself is in the database, which this synchronous list cannot ask; law-within.test.ts proves each `within` against the places the repository holds, and the rest is the next step of the design.",
  },
  {
    file: "src/lib/config/services/zurich/parse.ts",
    claim: "levels",
    why: "Who runs an office in the Canton of Zürich's directory (a court, a church, the canton): the kind of body, not a level of places. Bodies inside bodies become relations between jurisdictions (the design's next steps).",
  },
  {
    file: "src/lib/government/offices.ts",
    claim: "levels",
    why: "The three groups the offices page lists, a selection of the kinds above.",
  },
  {
    file: "src/lib/statistics/sync.ts",
    claim: "parent",
    why: "Not a place: a prefix of record keys, so a test retracts only its own records.",
  },
  {
    file: "src/lib/config/world/proposals.ts",
    claim: "members",
    why: "Not a membership: the countries the proposals' overview map draws.",
  },
];
