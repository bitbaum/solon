/**
 * The commune explorer: every Swiss commune as one row, each column a figure
 * the FSO publishes for it, and any two columns against each other. Pure: the
 * page loads the series (`loadSeriesFor`) and hands them in.
 */
import {
  EXPLORE_COLUMNS,
  EXPLORE_PACK,
  type ExploreColumn,
  type ExploreColumnKey,
} from "@/lib/config/places/explore-columns";
import { FEDERAL_VOTES, VOTE_METRICS, type FederalVote } from "@/lib/config/places/federal-votes";
import { HOLD_AT, assessSeries } from "@bitbaum/datakit";

import type { PlaceSeries } from "@/lib/statistics/read";

export {
  EXPLORE_COLUMNS,
  EXPLORE_PACK,
  FEDERAL_VOTES,
  type ExploreColumn,
  type ExploreColumnKey,
  type FederalVote,
};

/** The columns the explorer's table always shows; the others join it when chosen. */
export const TABLE_COLUMNS = EXPLORE_COLUMNS.filter((c) => !c.optional);
/** The plain figures the explorer offers beside the table's own. */
export const FIGURE_COLUMNS = EXPLORE_COLUMNS.filter((c) => c.variant === undefined);
/** A party's strength at the latest National Council election, one column a party. */
export const PARTY_COLUMNS = EXPLORE_COLUMNS.filter((c) => c.variant !== undefined);

export const EXPLORE_METRICS = [
  ...new Set(TABLE_COLUMNS.filter((c) => !c.computed).map((c) => c.metric)),
];

/** A counted federal vote's yes share, as a column. */
export const voteColumn = (vote: FederalVote): ExploreColumn => ({
  key: `vote-${vote.id}`,
  metric: VOTE_METRICS.yes,
  variant: vote.id,
  kind: "latest",
  percent: true,
  log: false,
});

/** The vote a column reads, if it reads one. */
export const voteOf = (column: ExploreColumn): FederalVote | undefined =>
  column.metric === VOTE_METRICS.yes
    ? FEDERAL_VOTES.find((v) => v.id === column.variant)
    : undefined;

/** The column a key in the address names: a fixed one, or a counted vote's. */
export const columnOf = (key: string | undefined, fallback: string): ExploreColumn => {
  const fixed = EXPLORE_COLUMNS.find((c) => c.key === key);
  if (fixed) return fixed;
  const vote = key?.startsWith("vote-")
    ? FEDERAL_VOTES.find((v) => v.counted && `vote-${v.id}` === key)
    : undefined;
  return vote ? voteColumn(vote) : EXPLORE_COLUMNS.find((c) => c.key === fallback)!;
};

/** Where a column's series sit in the loaded map: by metric, and variant where it has one. */
export const seriesKey = (column: ExploreColumn): string =>
  column.variant === undefined ? column.metric : `${column.metric}#${column.variant}`;

export interface ExploreRow {
  jurisdictionId: string;
  code: string;
  name: string;
  slugPath: string | null;
  /** By column key; a column the place has no figure for is absent. */
  values: Record<string, number>;
  /** The newest year any of its figures describes. */
  year: number;
}

/**
 * A series without the figures the checks hold back as almost surely a publisher's slip
 * (@bitbaum/datakit): the explorer then shows the last figure that passed, as the statistics do.
 */
export function checkedPoints(column: ExploreColumn, series: PlaceSeries): PlaceSeries["points"] {
  const points = [...series.points].sort((a, b) => a.year - b.year);
  if (points.length < 2) return points;
  const held = new Set(
    assessSeries(
      points.map((p) => ({ period: p.year, value: p.value })),
      { canBeZero: column.canBeZero },
    )
      .filter((d) => d.likelihood >= HOLD_AT)
      .map((d) => d.period),
  );
  return held.size === 0 ? points : points.filter((p) => !held.has(p.year));
}

/** A column's value for one place's series, as shown: a ratio in per cent, a change in per cent. */
export function columnValue(column: ExploreColumn, series: PlaceSeries): number | undefined {
  const points = checkedPoints(column, series);
  const last = points.at(-1);
  if (!last) return undefined;
  if (column.kind === "latest") return column.percent ? last.value * 100 : last.value;
  const first = points.find((p) => p.year === column.from);
  if (!first || first.value === 0 || last.year === first.year) return undefined;
  return ((last.value - first.value) / first.value) * 100;
}

/** One row per place that has any of the columns' figures. */
export function exploreRows(
  series: ReadonlyMap<string, readonly PlaceSeries[]>,
  columns: readonly ExploreColumn[] = EXPLORE_COLUMNS,
): ExploreRow[] {
  const rows = new Map<string, ExploreRow>();
  for (const column of columns) {
    for (const s of series.get(seriesKey(column)) ?? []) {
      const value = columnValue(column, s);
      if (value === undefined || !Number.isFinite(value)) continue;
      let row = rows.get(s.jurisdictionId);
      if (!row) {
        row = {
          jurisdictionId: s.jurisdictionId,
          code: s.code,
          name: s.name,
          slugPath: s.slugPath,
          values: {},
          year: 0,
        };
        rows.set(s.jurisdictionId, row);
      }
      row.values[column.key] = value;
      row.year = Math.max(row.year, s.points.at(-1)?.year ?? 0);
    }
  }
  return [...rows.values()];
}

/** A column worked out for the rows, by each row's code: set on the rows that have a value. */
export function withComputed(
  rows: readonly ExploreRow[],
  key: string,
  byCode: ReadonlyMap<string, number>,
): void {
  for (const row of rows) {
    const value = byCode.get(row.code);
    if (value !== undefined && Number.isFinite(value)) row.values[key] = value;
  }
}

/** Rows ordered by one column (rows without it last), ties by name. */
export function sortRows(
  rows: readonly ExploreRow[],
  by: string,
  dir: "asc" | "desc",
  locale: string,
): ExploreRow[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const [va, vb] = [a.values[by], b.values[by]];
    if (va === undefined && vb === undefined) return a.name.localeCompare(b.name, locale);
    if (va === undefined) return 1;
    if (vb === undefined) return -1;
    return va === vb ? a.name.localeCompare(b.name, locale) : (va - vb) * sign;
  });
}

/** Where a value sits along an axis, 0 to 100; a log axis for values spread over magnitudes. */
export function axisPosition(value: number, min: number, max: number, log: boolean): number {
  const f = (v: number) => (log ? Math.log10(Math.max(v, 1)) : v);
  const [lo, hi] = [f(min), f(max)];
  return hi === lo ? 50 : ((f(value) - lo) / (hi - lo)) * 100;
}

/** Round numbers to label an axis: powers of ten on a log axis, about five steps otherwise. */
export function axisTicks(min: number, max: number, log: boolean): number[] {
  if (log) {
    const out: number[] = [];
    for (let p = 10 ** Math.floor(Math.log10(Math.max(min, 1))); p <= max * 1.0001; p *= 10) {
      if (p >= min) out.push(p);
    }
    return out;
  }
  const span = max - min;
  if (span <= 0) return [min];
  const raw = span / 5;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const out: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + step / 1e6; t += step) {
    out.push(Number(t.toFixed(10)));
  }
  return out;
}

/** Pearson's r over the rows that have both columns; null with fewer than three. */
export function correlation(rows: readonly ExploreRow[], x: string, y: string): number | null {
  const pairs = rows
    .filter((r) => r.values[x] !== undefined && r.values[y] !== undefined)
    .map((r) => [r.values[x]!, r.values[y]!] as const);
  if (pairs.length < 3) return null;
  const n = pairs.length;
  const mx = pairs.reduce((s, [a]) => s + a, 0) / n;
  const my = pairs.reduce((s, [, b]) => s + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [a, b] of pairs) {
    sxy += (a - mx) * (b - my);
    sxx += (a - mx) ** 2;
    syy += (b - my) ** 2;
  }
  return sxx === 0 || syy === 0 ? null : sxy / Math.sqrt(sxx * syy);
}
