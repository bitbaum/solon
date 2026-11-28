/**
 * The commune explorer's columns (/places/explore): which stored metric each
 * reads, and how. The mechanism is src/lib/places/explore.ts.
 */

/** The columns the explorer offers, by the key its address and its messages use. */
export type FixedColumnKey =
  "population" | "growth" | "foreign" | "aged65" | "tax" | "jobs" | "housing" | `party-${PartyKey}`;
/** The parties whose strength the explorer offers: those with a group of their own in the National Council elected in 2023. */
export const PARTIES = ["svp", "sp", "mitte", "fdp", "gruene", "glp"] as const;
export type PartyKey = (typeof PARTIES)[number];
/** The stored metric a party's strength is kept under, the variant naming the party. */
export const PARTY_METRIC = "election.national.party_strength";
/** The pack whose communes the explorer shows. */
export const EXPLORE_PACK = "switzerland";
/** A fixed column, or one federal vote's yes share (`vote-<FSO number>`). */
export type ExploreColumnKey = FixedColumnKey | `vote-${string}`;

/** A column the explorer offers: a stored metric, or one derived from it. */
export interface ExploreColumn {
  key: ExploreColumnKey;
  /** The stored metric it reads. */
  metric: string;
  /** The metric's variant (the proposal a vote result is of, the party a strength is of); absent for plain figures. */
  variant?: string;
  /** `latest`: the newest value. `change`: the change between `from` and the newest year, in per cent. */
  kind: "latest" | "change";
  from?: number;
  /** Shown in per cent (a stored ratio, or a change). */
  percent: boolean;
  /** Spread over orders of magnitude (a city of 400,000 beside a village of 40): drawn on a log scale. */
  log: boolean;
  /**
   * Not stored: worked out by the pack's tax model for its example income
   * (src/lib/places/explore-tax.ts). `metric` then names no stored figure.
   */
  computed?: "tax";
  /**
   * Nothing is an ordinary value of the figure (no dwellings built, no list of a party, no
   * foreign resident in a hamlet): the checks then never doubt a zero (@bitbaum/datakit).
   */
  canBeZero?: boolean;
  /** Decimals shown for a figure that is not in per cent; none where absent. */
  decimals?: number;
  /** Joins the explorer's table only when chosen; a place's own page shows it always. */
  optional?: boolean;
}

export const EXPLORE_COLUMNS: readonly (ExploreColumn & { key: FixedColumnKey })[] = [
  { key: "population", metric: "population.residents", kind: "latest", percent: false, log: true },
  {
    key: "growth",
    metric: "population.residents",
    kind: "change",
    from: 2020,
    percent: true,
    log: false,
  },
  {
    key: "foreign",
    metric: "population.foreign_share",
    canBeZero: true,
    kind: "latest",
    percent: true,
    log: false,
  },
  {
    key: "aged65",
    metric: "population.aged_65_plus_share",
    kind: "latest",
    percent: true,
    log: false,
  },
  // Income tax of all levels on the tax model's example income, for a single person.
  {
    key: "tax",
    metric: "",
    computed: "tax",
    kind: "latest",
    percent: false,
    log: false,
    optional: true,
  },
  // Jobs in the commune for every 100 people living there: above 100, more work there than live there.
  {
    key: "jobs",
    metric: "economy.jobs.per_100_residents",
    kind: "latest",
    percent: false,
    log: true,
    optional: true,
  },
  // Dwellings built a year for every 1,000 residents, averaged over five years.
  {
    key: "housing",
    metric: "housing.dwellings.built_per_1000_residents",
    kind: "latest",
    percent: false,
    log: false,
    decimals: 1,
    canBeZero: true,
    optional: true,
  },
  ...PARTIES.map((party) => ({
    key: `party-${party}` as const,
    metric: PARTY_METRIC,
    variant: party,
    canBeZero: true,
    kind: "latest" as const,
    percent: true,
    log: false,
    optional: true,
  })),
];
