/**
 * What Solon can do, and whether it does it today — the one place that says so.
 *
 * Every page that promises something reads its status from here, so the site
 * cannot describe as built what is only planned (the fleet rule: nothing is
 * claimed that nobody can back). Moving a capability to "available" is a
 * one-line change in the same PR that ships it.
 *
 * Names and descriptions live in messages `Capabilities.<key>`.
 */
export type CapabilityStatus = "available" | "inDevelopment" | "planned";

export const CAPABILITIES = {
  founding: "available",
  proposalsAndVotes: "available",
  countingMethods: "available",
  ruleTemplates: "available",
  publicRecord: "available",
  signedVotes: "available",
  treasuryWatch: "available",
  languages: "available",
  governanceAgent: "inDevelopment",
  admissionByVote: "available",
  charterByVote: "planned",
  mandates: "planned",
  bankLedger: "planned",
  passkeys: "planned",
  federation: "planned",
  exportAndFork: "planned",
} as const satisfies Record<string, CapabilityStatus>;

export type CapabilityKey = keyof typeof CAPABILITIES;

/** The keys of a status list that are not live yet. */
type Unbuilt<T extends Record<string, CapabilityStatus>> = {
  [K in keyof T]: T[K] extends "available" ? never : K;
}[keyof T];
/** An item's id on the roadmap page, as bip-kit builds it from ROADMAP.md: a goal, or a step of one. */
export type RoadmapAnchor = `goal-${string}` | `step-${string}`;

/** Where the roadmap says how each thing that is not live yet will be built: none may lack a place. */
export const CAPABILITY_ROADMAP: Readonly<Record<Unbuilt<typeof CAPABILITIES>, RoadmapAnchor>> = {
  governanceAgent: "goal-governance-agent",
  charterByVote: "goal-charter",
  mandates: "goal-mandates",
  bankLedger: "goal-bank-accounts",
  passkeys: "goal-passkeys",
  federation: "goal-groups-of-groups",
  exportAndFork: "goal-fork",
};

/**
 * What Solon does with laws and numbers for each place, as /statistics/why
 * names it. Its words live in `Statistics.why.items`, because that page is
 * translated and `Capabilities` is not yet.
 */
export const DATA_CAPABILITIES = {
  lawByPlace: "available",
  statisticsSeries: "available",
  publicBudgets: "available",
  measurementGaps: "available",
  lawEvents: "available",
  aiResearch: "available",
  groupMeasures: "available",
  placeGapReport: "planned",
  trendMarkers: "planned",
  policyByTrend: "planned",
} as const satisfies Record<string, CapabilityStatus>;

export type DataCapabilityKey = keyof typeof DATA_CAPABILITIES;

export const DATA_CAPABILITY_ROADMAP: Readonly<
  Record<Unbuilt<typeof DATA_CAPABILITIES>, RoadmapAnchor>
> = {
  placeGapReport: "step-stats-place-gaps",
  trendMarkers: "step-stats-timeline-markers",
  policyByTrend: "step-stats-policy-by-trend",
};

/** The place on the roadmap of a thing named in a status list; none for what is live. */
export const roadmapOf = (key: CapabilityKey | DataCapabilityKey): RoadmapAnchor | undefined =>
  (
    ({ ...CAPABILITY_ROADMAP, ...DATA_CAPABILITY_ROADMAP }) as Partial<
      Record<string, RoadmapAnchor>
    >
  )[key];
