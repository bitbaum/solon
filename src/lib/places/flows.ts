/**
 * What moves between places, read back (design: docs/design/2026-12-moves.md):
 * for one place, what arrived and what left in each period over all the other
 * places, and the same place by place for one period. Sums are the
 * database's, along the table's two indexes; nothing here knows a country, a
 * publisher or a metric by name. Which metrics are flows, and which kind of
 * thing each counts, is the config's.
 *
 * Kept for a few minutes, as a place's figures are: the counts change when a
 * source is imported, a few times a year.
 */
import { sql } from "drizzle-orm";
import type { PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import { rowsOf } from "@/lib/db/rows";
import { placeLabels } from "@/lib/statistics/read";
import { findPlace } from "./paths";
import { loadRetrievals } from "./place-page";
import { FLOW_KINDS, type FlowKind } from "./vocabulary";

export interface FlowPeriod {
  /** The first day of the period, as stored (`valid_from`). */
  from: string;
  /** The year the period begins in: what a reader calls it. */
  year: number;
  /** Over all other places; null where no flow is held that way. */
  in: number | null;
  out: number | null;
}

/** One kind of thing counted, as one metric counts it. */
export interface FlowMeasure {
  kind: FlowKind;
  metric: string;
  /** ISO 4217 where the measure is an amount of money. */
  currency: string | null;
  /** Periods from the one an amount was earned in to the one it is counted under. */
  earnedBefore: number;
  /** Oldest first. */
  periods: FlowPeriod[];
}

export interface PlaceFlows {
  /** In the order of `FLOW_KINDS`; only the kinds held for the place. */
  measures: FlowMeasure[];
  /** Every period any measure holds, oldest first. */
  periods: { from: string; year: number }[];
  /** The latest retrieval of each source the counts were read from. */
  sources: { sourceKey: string; retrievedAt: Date }[];
}

export interface FlowPartner {
  id: string;
  name: string;
  /** The partner's canonical path, for a link to its own moves. */
  path: string | null;
  /** By kind: what came from the partner (`in`) and what went to it (`out`). */
  values: Partial<Record<FlowKind, { in: number | null; out: number | null }>>;
}

/** In minus out; null unless both are held. */
export const netOf = (flow: { in: number | null; out: number | null }): number | null =>
  flow.in === null || flow.out === null ? null : flow.in - flow.out;

/** The latest period a measure holds both ways. */
export const latestPeriod = (measure: FlowMeasure): FlowPeriod | null =>
  measure.periods.filter((p) => p.in !== null && p.out !== null).at(-1) ?? null;

/** The metrics that count flows, by key. */
const flowMetrics = (config: Pick<PlacesConfig, "metrics">) =>
  config.metrics.filter((m) => m.flow && !m.retired);

const list = (values: readonly string[]) =>
  sql.join(
    values.map((v) => sql`${v}`),
    sql`, `,
  );

const KEEP_MS = 10 * 60_000;
const MAX_KEPT = 300;
const kept = new Map<string, { at: number; value: Promise<unknown> }>();

/** One answer per key for a few minutes; a failed read is not kept. */
function keep<T>(key: string, read: () => Promise<T>): Promise<T> {
  const held = kept.get(key);
  if (held && Date.now() - held.at < KEEP_MS) return held.value as Promise<T>;
  const value = read();
  kept.delete(key);
  kept.set(key, { at: Date.now(), value });
  value.catch(() => kept.delete(key));
  // The oldest go first: a Map keeps insertion order.
  for (const old of kept.keys()) {
    if (kept.size <= MAX_KEPT) break;
    kept.delete(old);
  }
  return value;
}

/** Forgets what was kept; for tests, and after an import in the same process. */
export const forgetFlows = () => kept.clear();

/** Whether any flow is held from or to the place: two index lookups. */
export function hasFlows(
  db: Database,
  config: Pick<PlacesConfig, "metrics">,
  placeId: string,
): Promise<boolean> {
  const metrics = flowMetrics(config).map((m) => m.key);
  if (metrics.length === 0) return Promise.resolve(false);
  return keep(`has ${placeId}`, async () => {
    const [row] = rowsOf<{ held: boolean }>(
      await db.execute(sql`
        SELECT (
          EXISTS (SELECT 1 FROM flows
                  WHERE from_jurisdiction_id = ${placeId} AND superseded_at IS NULL)
          OR EXISTS (SELECT 1 FROM flows
                     WHERE metric_key IN (${list(metrics)}) AND to_jurisdiction_id = ${placeId}
                       AND superseded_at IS NULL)
        ) AS held`),
    );
    return row?.held === true;
  });
}

/** A place's arrivals and departures per period and measure; null where none is held. */
export function loadPlaceFlows(
  db: Database,
  config: Pick<PlacesConfig, "metrics">,
  placeId: string,
): Promise<PlaceFlows | null> {
  const metrics = flowMetrics(config);
  if (metrics.length === 0) return Promise.resolve(null);
  return keep(`place ${placeId}`, async () => {
    const keys = list(metrics.map((m) => m.key));
    const rows = rowsOf<{
      metric_key: string;
      valid_from: string;
      side: "in" | "out";
      total: string;
      currency: string | null;
      sources: string[];
    }>(
      await db.execute(sql`
        SELECT metric_key, valid_from::text AS valid_from, 'out' AS side,
               sum(value_numeric) AS total, min(currency) AS currency,
               array_agg(DISTINCT source_id) AS sources
        FROM flows
        WHERE from_jurisdiction_id = ${placeId} AND metric_key IN (${keys})
          AND superseded_at IS NULL
        GROUP BY metric_key, valid_from
        UNION ALL
        SELECT metric_key, valid_from::text, 'in',
               sum(value_numeric), min(currency), array_agg(DISTINCT source_id)
        FROM flows
        WHERE metric_key IN (${keys}) AND to_jurisdiction_id = ${placeId}
          AND superseded_at IS NULL
        GROUP BY metric_key, valid_from`),
    );
    if (rows.length === 0) return null;
    const byMetric = new Map<
      string,
      { currency: string | null; periods: Map<string, FlowPeriod> }
    >();
    for (const row of rows) {
      const held = byMetric.get(row.metric_key) ?? { currency: row.currency, periods: new Map() };
      byMetric.set(row.metric_key, held);
      const period = held.periods.get(row.valid_from) ?? {
        from: row.valid_from,
        year: Number(row.valid_from.slice(0, 4)),
        in: null,
        out: null,
      };
      period[row.side] = Number(row.total);
      held.periods.set(row.valid_from, period);
    }
    // One measure a kind: where two publishers count the same kind for a place, the first the
    // config lists is shown.
    const measures = FLOW_KINDS.flatMap((kind): FlowMeasure[] => {
      const metric = metrics.find((m) => m.flow!.counts === kind && byMetric.has(m.key));
      if (!metric) return [];
      const held = byMetric.get(metric.key)!;
      return [
        {
          kind,
          metric: metric.key,
          currency: held.currency,
          earnedBefore: metric.flow!.earnedBefore ?? 0,
          periods: [...held.periods.values()].sort((a, b) => a.from.localeCompare(b.from)),
        },
      ];
    });
    const shown = new Set(measures.map((m) => m.metric));
    const periods = new Map<string, number>();
    for (const m of measures) for (const p of m.periods) periods.set(p.from, p.year);
    return {
      measures,
      periods: [...periods]
        .map(([from, year]) => ({ from, year }))
        .sort((a, b) => a.from.localeCompare(b.from)),
      sources: await loadRetrievals(
        db,
        rows.filter((r) => shown.has(r.metric_key)).flatMap((r) => r.sources),
      ),
    };
  });
}

/**
 * The other places of one period: what came from each and what went to each, by kind, for the
 * measures `flows` shows. The largest first, by the first kind held.
 */
export function loadFlowPartners(
  db: Database,
  config: PlacesConfig,
  placeId: string,
  flows: Pick<PlaceFlows, "measures">,
  period: string,
  locale: string,
): Promise<FlowPartner[]> {
  if (flows.measures.length === 0) return Promise.resolve([]);
  return keep(`partners ${placeId} ${period} ${locale}`, async () => {
    const keys = list(flows.measures.map((m) => m.metric));
    const rows = rowsOf<{ other: string; metric_key: string; side: "in" | "out"; value: string }>(
      await db.execute(sql`
        SELECT to_jurisdiction_id AS other, metric_key, 'out' AS side, value_numeric AS value
        FROM flows
        WHERE from_jurisdiction_id = ${placeId} AND metric_key IN (${keys})
          AND valid_from = ${period} AND superseded_at IS NULL
        UNION ALL
        SELECT from_jurisdiction_id, metric_key, 'in', value_numeric
        FROM flows
        WHERE metric_key IN (${keys}) AND to_jurisdiction_id = ${placeId}
          AND valid_from = ${period} AND superseded_at IS NULL`),
    );
    const kindOf = new Map(flows.measures.map((m) => [m.metric, m.kind]));
    const partners = new Map<string, FlowPartner["values"]>();
    for (const row of rows) {
      const values = partners.get(row.other) ?? {};
      partners.set(row.other, values);
      const kind = kindOf.get(row.metric_key)!;
      (values[kind] ??= { in: null, out: null })[row.side] = Number(row.value);
    }
    const ids = [...partners.keys()];
    if (ids.length === 0) return [];
    const [labels, paths] = await Promise.all([
      placeLabels(db, config, ids, locale),
      db.execute(
        sql`SELECT jurisdiction_id, path FROM place_paths
            WHERE canonical AND jurisdiction_id IN (${list(ids)})`,
      ),
    ]);
    const pathOf = new Map(
      rowsOf<{ jurisdiction_id: string; path: string }>(paths).map((r) => [
        r.jurisdiction_id,
        r.path,
      ]),
    );
    const first = flows.measures[0]!.kind;
    const size = (p: FlowPartner) => (p.values[first]?.in ?? 0) + (p.values[first]?.out ?? 0);
    return ids
      .map((id) => ({
        id,
        name: labels.get(id)?.name ?? id,
        path: pathOf.get(id) ?? null,
        values: partners.get(id)!,
      }))
      .sort((a, b) => size(b) - size(a) || a.name.localeCompare(b.name, locale));
  });
}

/**
 * The canonical paths of every place flows leave from, for the sitemap: a step at a time along
 * the index that leads with the place, so its cost is the number of places, not of flows.
 */
export async function flowPlacePaths(db: Database): Promise<string[]> {
  const rows = rowsOf<{ path: string }>(
    await db.execute(sql`
      WITH RECURSIVE origin AS (
        (SELECT from_jurisdiction_id AS id FROM flows WHERE superseded_at IS NULL
         ORDER BY from_jurisdiction_id LIMIT 1)
        UNION ALL
        SELECT (SELECT f.from_jurisdiction_id FROM flows f
                WHERE f.superseded_at IS NULL AND f.from_jurisdiction_id > origin.id
                ORDER BY f.from_jurisdiction_id LIMIT 1)
        FROM origin WHERE origin.id IS NOT NULL
      )
      SELECT p.path FROM origin JOIN place_paths p ON p.jurisdiction_id = origin.id AND p.canonical
      ORDER BY p.path`),
  );
  return rows.map((r) => r.path);
}

/** A place with flows whose current name is `name`, whatever its case: for a question that names one. */
export async function flowPlaceNamed(
  db: Database,
  name: string,
): Promise<{ id: string; path: string } | null> {
  const wanted = name.trim();
  if (!wanted) return null;
  const [row] = rowsOf<{ id: string; path: string }>(
    await db.execute(sql`
      SELECT n.jurisdiction_id AS id, p.path
      FROM jurisdiction_names n
      JOIN place_paths p ON p.jurisdiction_id = n.jurisdiction_id AND p.canonical
      WHERE lower(n.name) = lower(${wanted}) AND n.superseded_at IS NULL AND n.valid_to IS NULL
        AND EXISTS (SELECT 1 FROM flows f
                    WHERE f.from_jurisdiction_id = n.jurisdiction_id AND f.superseded_at IS NULL)
      ORDER BY length(p.path)
      LIMIT 1`),
  );
  return row ?? null;
}

/**
 * The place at a path when flows are held for it, else null: what a page asks before it links
 * to a place's moves. A database that cannot be reached answers null, so the page that asked
 * still renders, without the link.
 */
export async function flowsPlaceAt(
  db: Database,
  config: Pick<PlacesConfig, "metrics" | "packs">,
  path: string,
): Promise<{ id: string; canonicalPath: string } | null> {
  try {
    const place = await findPlace(db, config, path);
    return place && (await hasFlows(db, config, place.id)) ? place : null;
  } catch {
    return null;
  }
}
