/**
 * The commune explorer's columns (/places/explore): which stored metric each
 * reads, and how. The mechanism is src/lib/places/explore.ts.
 */

/** The columns the explorer offers, by the key its address and its messages use. */
export type FixedColumnKey = "population" | "growth" | "foreign" | "aged65";
/** A fixed column, or one federal vote's yes share (`vote-<FSO number>`). */
export type ExploreColumnKey = FixedColumnKey | `vote-${string}`;

/** A column the explorer offers: a stored metric, or one derived from it. */
export interface ExploreColumn {
  key: ExploreColumnKey;
  /** The stored metric it reads. */
  metric: string;
  /** The metric's variant (the proposal a vote result is of); absent for plain figures. */
  variant?: string;
  /** `latest`: the newest value. `change`: the change between `from` and the newest year, in per cent. */
  kind: "latest" | "change";
  from?: number;
  /** Shown in per cent (a stored ratio, or a change). */
  percent: boolean;
  /** Spread over orders of magnitude (a city of 400,000 beside a village of 40): drawn on a log scale. */
  log: boolean;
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
];
