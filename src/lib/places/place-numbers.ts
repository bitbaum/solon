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

export async function loadPlaceNumbers(
  db: Database,
  jurisdictionId: string,
): Promise<PlaceNumber[]> {
  const held = rowsOf<{ n: number }>(
    await db.execute(sql`
      SELECT count(*)::int AS n FROM facts
      WHERE jurisdiction_id = ${jurisdictionId} AND superseded_at IS NULL AND ${ofColumns}`),
  );
  if ((held[0]?.n ?? 0) === 0) return [];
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
  const out: PlaceNumber[] = [];
  for (const column of EXPLORE_COLUMNS) {
    const byPlace = points.get(seriesKey(column));
    const own = byPlace?.get(jurisdictionId);
    if (!byPlace || !own) continue;
    const valueOf = (p: PlaceSeries["points"]) => columnValue(column, { points: p } as PlaceSeries);
    const value = valueOf(own);
    if (value === undefined || !Number.isFinite(value)) continue;
    let above = 0;
    let of = 0;
    for (const p of byPlace.values()) {
      const v = valueOf(p);
      if (v === undefined || !Number.isFinite(v)) continue;
      of += 1;
      if (v > value) above += 1;
    }
    out.push({ column, value, year: Math.max(...own.map((p) => p.year)), rank: above + 1, of });
  }
  return out;
}
