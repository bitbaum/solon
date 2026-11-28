/**
 * One place in numbers, among its peers: each explorer column's value for the
 * place, and where it stands among every place that has the figure (1 the
 * highest). Peers are the places holding the same metric, which for the
 * commune figures are the communes.
 */
import { sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { rowsOf } from "@/lib/db/rows";
import { EXPLORE_COLUMNS, columnValue, seriesKey, type ExploreColumn } from "./explore";
import type { PlaceSeries } from "@/lib/statistics/read";

export interface PlaceNumber {
  column: ExploreColumn;
  value: number;
  /** The newest year the value describes. */
  year: number;
  /** 1 for the highest value among the peers. */
  rank: number;
  of: number;
}

/** Every metric a column reads, and the variants read of it. */
const METRICS = [...new Set(EXPLORE_COLUMNS.filter((c) => !c.computed).map((c) => c.metric))];
const VARIANTS = [...new Set(EXPLORE_COLUMNS.flatMap((c) => c.variant ?? []))];
/** A fact of one of the columns: a plain figure, or one of the variants a column names. */
const ofColumns = sql`metric_key IN (${sql.join(
  METRICS.map((m) => sql`${m}`),
  sql`, `,
)}) AND (variant IS NULL OR variant IN (${sql.join(
  VARIANTS.map((v) => sql`${v}`),
  sql`, `,
)}))`;

/** Each column's value for every place that has it, and those values sorted, to rank by. */
interface ColumnTable {
  column: ExploreColumn;
  byPlace: Map<string, { value: number; year: number }>;
  /** Every place's value, highest first. */
  sorted: number[];
}

/**
 * How long the tables are kept. Every commune page reads all communes' figures to say where
 * the commune ranks; worked out per page view, that was ~100,000 rows and ~25,000 checks a
 * request, and a crawler walking the communes kept the server too busy to answer anyone
 * (2026-11-28). The figures change when a source is imported, a few times a year.
 */
const KEEP_MS = 10 * 60_000;
let kept: { at: number; tables: Promise<ColumnTable[]> } | null = null;

async function buildTables(db: Database): Promise<ColumnTable[]> {
  const rows = rowsOf<{
    metric_key: string;
    variant: string | null;
    jurisdiction_id: string;
    year: number;
    value: string;
  }>(
    await db.execute(sql`
      SELECT metric_key, variant, jurisdiction_id, extract(year FROM valid_from)::int AS year,
             value_numeric::text AS value
      FROM facts
      WHERE superseded_at IS NULL AND value_numeric IS NOT NULL AND ${ofColumns}`),
  );
  // Each metric's points, by place.
  const points = new Map<string, Map<string, PlaceSeries["points"]>>();
  for (const r of rows) {
    const key = r.variant === null ? r.metric_key : `${r.metric_key}#${r.variant}`;
    const byPlace = points.get(key) ?? new Map<string, PlaceSeries["points"]>();
    points.set(key, byPlace);
    const list = byPlace.get(r.jurisdiction_id) ?? [];
    byPlace.set(r.jurisdiction_id, list);
    list.push({ year: r.year, value: Number(r.value), quality: "normal" });
  }
  return EXPLORE_COLUMNS.flatMap((column) => {
    const series = points.get(seriesKey(column));
    if (!series) return [];
    const byPlace = new Map<string, { value: number; year: number }>();
    for (const [place, own] of series) {
      const value = columnValue(column, { points: own } as PlaceSeries);
      if (value === undefined || !Number.isFinite(value)) continue;
      byPlace.set(place, { value, year: Math.max(...own.map((p) => p.year)) });
    }
    const sorted = [...byPlace.values()].map((v) => v.value).sort((x, y) => y - x);
    return [{ column, byPlace, sorted }];
  });
}

function tables(db: Database): Promise<ColumnTable[]> {
  if (kept && Date.now() - kept.at < KEEP_MS) return kept.tables;
  const built = buildTables(db);
  kept = { at: Date.now(), tables: built };
  built.catch(() => {
    if (kept?.tables === built) kept = null;
  });
  return built;
}

/** How many values in a list sorted highest first are greater than `value`. */
export function countAbove(sorted: readonly number[], value: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid]! > value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export async function loadPlaceNumbers(
  db: Database,
  jurisdictionId: string,
): Promise<PlaceNumber[]> {
  const out: PlaceNumber[] = [];
  for (const table of await tables(db)) {
    const own = table.byPlace.get(jurisdictionId);
    if (!own) continue;
    out.push({
      column: table.column,
      value: own.value,
      year: own.year,
      rank: countAbove(table.sorted, own.value) + 1,
      of: table.sorted.length,
    });
  }
  return out;
}
