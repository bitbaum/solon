/**
 * Everything Solon holds about one place as statistics: each series with its publisher, the page
 * a reader checks it on, the years it spans, the day Solon last read it, and how it is counted and
 * what limits it. One reader for every place, a country with an ISO code or one without: what a
 * place shows depends only on which sources write figures for it.
 */
import { sql } from "drizzle-orm";
import { rowsOf } from "@/lib/db/rows";
import type { Database } from "@/lib/db/client";
import { findSource, type Metric, type PlacesConfig } from "@/lib/config/places/schema";
import { PART_YEAR_PERIODS, type PartYearPeriod } from "@/lib/config/statistics/part-year";
import { STATISTIC_THEMES, themeOf, type StatisticTheme } from "@/lib/config/statistics/themes";
import { GAP_PLACE_SCHEMES, placeId, type Coverage, type GapPlace } from "./gaps";
import { statisticMetrics } from "./present";
import { noteFor, type SeriesNote } from "./series-notes";
import { figureSource } from "./source";

/**
 * A place in an address: its ISO code in small letters (`li`), or its scheme and value joined by
 * a hyphen where it has none (`wikidata-q23427`). No dot and no colon, so the path is no file.
 */
export const placeSegment = (place: GapPlace): string =>
  (place.scheme === "iso_3166_1" ? place.value : `${place.scheme}-${place.value}`).toLowerCase();

/** The place a path segment names, or null when it names none. */
export function placeFromSegment(segment: string): GapPlace | null {
  for (const scheme of Object.keys(GAP_PLACE_SCHEMES) as (keyof typeof GAP_PLACE_SCHEMES)[]) {
    const prefix = scheme === "iso_3166_1" ? "" : `${scheme}-`;
    if (!segment.toLowerCase().startsWith(prefix)) continue;
    const value = segment.slice(prefix.length).toUpperCase();
    if (GAP_PLACE_SCHEMES[scheme].test(value)) return { scheme, value };
  }
  return null;
}

/** The path of a place's list of series, without the locale. */
export const placeCataloguePath = (place: GapPlace): string =>
  `/statistics/place/${placeSegment(place)}`;

/**
 * Where a place's own page leads for all its series: null for a place no address names, or one
 * with nothing held and no gap recorded. `refs` are its identifiers as `scheme:value`.
 */
export function catalogueHrefFor(
  refs: readonly string[],
  { hasFigures, coverage }: { hasFigures: boolean; coverage: readonly Coverage[] },
): string | null {
  const place = (Object.keys(GAP_PLACE_SCHEMES) as GapPlace["scheme"][]).flatMap((scheme) => {
    const value = refs.find((r) => r.startsWith(`${scheme}:`))?.slice(scheme.length + 1);
    return value && GAP_PLACE_SCHEMES[scheme].test(value) ? [{ scheme, value }] : [];
  })[0];
  if (!place) return null;
  const known = hasFigures || coverage.some((c) => placeId(c.place) === placeId(place));
  return known ? placeCataloguePath(place) : null;
}

/**
 * Where a place's list of series is, when it would show something: a series held for the place
 * or a gap recorded for it. Null for a place no address names and for one with neither, so a page
 * that compares two places links each side's statistics only where there is something to read.
 */
export async function cataloguePathIfAny(
  db: Database,
  config: PlacesConfig,
  place: { scheme: string; value: string },
  coverage: readonly Coverage[],
): Promise<string | null> {
  const ref = `${place.scheme}:${place.value}`;
  const [found] = rowsOf<{ held: boolean }>(
    await db.execute(sql`
      SELECT EXISTS (
        SELECT 1 FROM facts f
        JOIN jurisdiction_identifiers i ON i.jurisdiction_id = f.jurisdiction_id
        WHERE i.scheme = ${place.scheme} AND i.value = ${place.value} AND i.superseded_at IS NULL
          AND f.superseded_at IS NULL AND f.variant IS NULL AND f.value_numeric IS NOT NULL
          AND f.metric_key IN (${sql.join(
            statisticMetrics(config).map((m) => sql`${m.key}`),
            sql`, `,
          )})
      ) AS held`),
  );
  return catalogueHrefFor([ref], { hasFigures: found?.held === true, coverage });
}

export interface HeldSeries {
  metric: Metric;
  publisher: string;
  /** The publisher's page a reader checks the figure on. */
  page: string;
  /** The first and the last year held, and the latest year's value as stored. */
  from: number;
  to: number;
  value: number;
  provisional: boolean;
  /** The last day Solon read the publisher and found this series as it is shown. */
  readOn: string;
  note: SeriesNote | undefined;
  /**
   * What the publisher has reported for parts of a year (`config/statistics/part-year.ts`),
   * newest year first and the longest part of a year first within it; empty for most series.
   */
  partYear: PartYearReading[];
}

/** One figure for a part of a year, with the publisher's page it is checked on. */
export interface PartYearReading {
  period: PartYearPeriod;
  year: number;
  value: number;
  page: string;
}

export interface PlaceCatalogue {
  jurisdictionId: string;
  slugPath: string | null;
  themes: { theme: StatisticTheme; series: HeldSeries[] }[];
}

/**
 * The series held for one place, by theme. Null when Solon holds no such place. A source is read
 * again on its schedule and stores nothing when nothing changed, so the day it was last read is
 * its last completed run, not the day the file last changed.
 */
export async function loadPlaceCatalogue(
  db: Database,
  config: PlacesConfig,
  notes: readonly SeriesNote[],
  place: GapPlace,
): Promise<PlaceCatalogue | null> {
  const [found] = rowsOf<{ id: string; slug_path: string | null }>(
    await db.execute(sql`
      SELECT j.id, j.slug_path FROM jurisdiction_identifiers i
      JOIN jurisdictions j ON j.id = i.jurisdiction_id
      WHERE i.scheme = ${place.scheme} AND i.value = ${place.value} AND i.superseded_at IS NULL
      LIMIT 1`),
  );
  if (!found) return null;
  const metrics = new Map(statisticMetrics(config).map((m) => [m.key, m]));
  const bands = sql.join(
    [...metrics.values()].map(
      (m) =>
        sql`(${m.key}, ${m.plausible?.min ?? null}::numeric, ${m.plausible?.max ?? null}::numeric)`,
    ),
    sql`, `,
  );
  const rows = rowsOf<{
    metric_key: string;
    valid_from: string;
    first_from: string;
    value: string;
    quality: string;
    source_key: string;
    read_at: Date | string;
  }>(
    await db.execute(sql`
      WITH held AS (
        SELECT f.metric_key, f.valid_from, f.value_numeric, f.quality, f.source_id,
               min(f.valid_from) OVER (PARTITION BY f.metric_key) AS first_from,
               row_number() OVER (PARTITION BY f.metric_key ORDER BY f.valid_from DESC) AS nth
        FROM facts f
        JOIN (VALUES ${bands}) AS b(metric_key, lo, hi) ON b.metric_key = f.metric_key
        WHERE f.jurisdiction_id = ${found.id} AND f.superseded_at IS NULL
          AND f.variant IS NULL AND f.value_numeric IS NOT NULL
          AND (b.lo IS NULL OR f.value_numeric >= b.lo)
          AND (b.hi IS NULL OR f.value_numeric <= b.hi)
      )
      SELECT h.metric_key, h.valid_from::text AS valid_from, h.first_from::text AS first_from,
             h.value_numeric::text AS value, h.quality, s.source_key,
             greatest(s.retrieved_at, (
               SELECT max(r.finished_at) FROM place_import_runs r
               WHERE r.source_key = s.source_key AND r.status = 'applied'
             )) AS read_at
      FROM held h JOIN sources s ON s.id = h.source_id
      WHERE h.nth = 1`),
  );
  const periods = PART_YEAR_PERIODS.map((p) => p.key);
  const parts = rowsOf<{
    metric_key: string;
    variant: PartYearPeriod;
    valid_from: string;
    value: string;
    source_key: string;
  }>(
    await db.execute(sql`
      SELECT f.metric_key, f.variant, f.valid_from::text AS valid_from,
             f.value_numeric::text AS value, s.source_key
      FROM facts f JOIN sources s ON s.id = f.source_id
      WHERE f.jurisdiction_id = ${found.id} AND f.superseded_at IS NULL
        AND f.value_numeric IS NOT NULL
        AND f.variant IN (${sql.join(
          periods.map((p) => sql`${p}`),
          sql`, `,
        )})
      ORDER BY f.valid_from DESC`),
  );
  const partYearOf = (metric: Metric, code: string | null): PartYearReading[] =>
    parts
      .filter((p) => p.metric_key === metric.key)
      .map((p) => {
        const reading = { variant: p.variant, year: Number(p.valid_from.slice(0, 4)) };
        return {
          period: p.variant,
          year: reading.year,
          value: Number(p.value),
          page: figureSource(config, metric, p.source_key, code, reading).page,
        };
      })
      .sort((a, b) => b.year - a.year || periods.indexOf(b.period) - periods.indexOf(a.period));
  const held = rows.map((r): HeldSeries => {
    const metric = metrics.get(r.metric_key)!;
    const code = place.scheme === "iso_3166_1" ? place.value : null;
    return {
      metric,
      ...figureSource(config, metric, r.source_key, code, {
        year: Number(r.valid_from.slice(0, 4)),
      }),
      from: Number(r.first_from.slice(0, 4)),
      to: Number(r.valid_from.slice(0, 4)),
      value: Number(r.value),
      provisional: r.quality !== "normal",
      readOn: new Date(r.read_at).toISOString().slice(0, 10),
      note: noteFor(notes, config, {
        source: findSource(config, r.source_key)?.key ?? r.source_key,
        metric: r.metric_key,
        place: placeId(place),
      }),
      partYear: partYearOf(metric, code),
    };
  });
  const order = [...metrics.keys()];
  held.sort((a, b) => order.indexOf(a.metric.key) - order.indexOf(b.metric.key));
  return {
    jurisdictionId: found.id,
    slugPath: found.slug_path,
    themes: STATISTIC_THEMES.map((theme) => ({
      theme,
      series: held.filter((s) => themeOf(s.metric.key) === theme),
    })).filter((t) => t.series.length > 0),
  };
}
