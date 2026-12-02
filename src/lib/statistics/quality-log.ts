/**
 * The quality log: every figure the statistics pages would show, checked, and
 * what the checks made of it. One load serves /statistics/quality and the
 * pages that read only each place's latest figure, so every page agrees on
 * what is held back.
 */
import type { Metric, PlacesConfig } from "@/lib/config/places/schema";
import {
  IDENTITIES,
  KNOWN_ERRORS,
  SOURCE_PAIRS,
  type Identity,
  type KnownError,
  type SourcePair,
} from "@/lib/config/statistics/quality";
import { checkIdentity, compareSources, type Observation } from "@bitbaum/datakit";
import { runBenchmark, type BenchmarkScore } from "@bitbaum/datakit";
import type { Database } from "@/lib/db/client";
import { statisticMetrics } from "./present";
import { loadSeriesFor, type PlaceSeries } from "./read";
import { screenSeries, type SanityFinding } from "./sanity";

export interface QualityEntry {
  metric: Metric;
  place: string;
  code: string;
  year: number;
  /** As stored: a ratio for a share. */
  value: number;
  kind: SanityFinding["kind"];
  severity: SanityFinding["severity"];
  /** How likely a mistake, in per cent, where the check estimates it. */
  likelihood: number | null;
  page: string;
  publisher: string;
}

export interface IdentityRow {
  identity: Identity;
  places: number;
  compared: number;
  gaps: { place: string; year: number; total: number; sum: number }[];
}

export interface PairRow {
  pair: SourcePair;
  places: number;
  compared: number;
  agreed: number;
  disagreements: { place: string; year: number; a: number; b: number }[];
}

export interface QualityLog {
  /** The day the log was worked out. */
  on: string;
  metrics: number;
  series: number;
  figures: number;
  held: QualityEntry[];
  marked: QualityEntry[];
  identities: IdentityRow[];
  pairs: PairRow[];
  known: (KnownError & { metricLabel: Metric | undefined; placeName: string; caught: boolean })[];
  benchmark: BenchmarkScore;
  /** Each statistic's screened series: what every page may show. */
  screened: Map<string, PlaceSeries[]>;
}

const observations = (s: PlaceSeries): Observation[] =>
  s.points.map((p) => ({ period: p.year, value: p.value }));

/** Pure: the log of series already loaded, by metric key. */
export function buildQualityLog(
  config: PlacesConfig,
  loaded: ReadonlyMap<string, readonly PlaceSeries[]>,
  on: string,
): QualityLog {
  const metrics = statisticMetrics(config);
  const screened = new Map<string, PlaceSeries[]>();
  const held: QualityEntry[] = [];
  const marked: QualityEntry[] = [];
  let series = 0;
  let figures = 0;
  for (const metric of metrics) {
    const all = loaded.get(metric.key) ?? [];
    series += all.length;
    figures += all.reduce((n, s) => n + s.points.length, 0);
    const result = screenSeries(metric.plausible, all, {
      fixedByLaw: metric.statistic?.fixedByLaw === true,
    });
    screened.set(metric.key, result.series);
    const byName = new Map(all.map((s) => [s.name, s]));
    for (const f of result.findings) {
      if (!["non_finite", "implausible", "likely_error", "doubted"].includes(f.kind)) continue;
      for (const name of f.places) {
        const s = byName.get(name);
        if (!s) continue;
        for (const year of f.years) {
          const point = s.points.find((p) => p.year === year);
          if (!point) continue;
          (f.severity === "withheld" ? held : marked).push({
            metric,
            place: s.name,
            code: s.code,
            year,
            value: point.value,
            kind: f.kind,
            severity: f.severity,
            likelihood: typeof f.detail.likelihood === "number" ? f.detail.likelihood : null,
            page: s.source.page,
            publisher: s.source.publisher,
          });
        }
      }
    }
  }
  const byPlace = (key: string) => new Map((screened.get(key) ?? []).map((s) => [s.code, s]));

  const identities = IDENTITIES.map((identity): IdentityRow => {
    const totals = byPlace(identity.total);
    const parts = identity.parts.map(byPlace);
    const row: IdentityRow = { identity, places: 0, compared: 0, gaps: [] };
    for (const [code, total] of totals) {
      const own = parts.map((m) => m.get(code));
      if (own.some((p) => !p)) continue;
      const result = checkIdentity(
        observations(total),
        own.map((p) => observations(p!)),
        { grain: identity.grain },
      );
      if (result.compared === 0) continue;
      row.places += 1;
      row.compared += result.compared;
      for (const g of result.gaps) {
        row.gaps.push({ place: total.name, year: g.period, total: g.total, sum: g.sum });
      }
    }
    return row;
  });

  const pairs = SOURCE_PAIRS.map((pair): PairRow => {
    const a = byPlace(pair.a);
    const b = byPlace(pair.b);
    const row: PairRow = { pair, places: 0, compared: 0, agreed: 0, disagreements: [] };
    for (const [code, first] of a) {
      const second = b.get(code);
      if (!second) continue;
      const result = compareSources(observations(first), observations(second), {
        relative: pair.relative,
      });
      if (result.compared === 0) continue;
      row.places += 1;
      row.compared += result.compared;
      row.agreed += result.agreed;
      for (const d of result.disagreements) {
        row.disagreements.push({ place: first.name, year: d.period, a: d.a, b: d.b });
      }
    }
    return row;
  });

  // A known mistake is caught while none of its years is left in what the pages show.
  const known = KNOWN_ERRORS.map((error) => {
    const shown = (screened.get(error.metric) ?? []).find((s) => s.code === error.place);
    const caught = !shown?.points.some((p) => p.year >= error.years[0] && p.year <= error.years[1]);
    const placeName =
      (loaded.get(error.metric) ?? []).find((s) => s.code === error.place)?.name ?? error.place;
    return {
      ...error,
      metricLabel: metrics.find((m) => m.key === error.metric),
      placeName,
      caught,
    };
  });

  const benchmark = runBenchmark(
    metrics.flatMap((metric) =>
      (screened.get(metric.key) ?? []).map((s) => ({
        id: `${metric.key} ${s.code}`,
        observations: observations(s),
        context: { band: metric.plausible, fixedByLaw: metric.statistic?.fixedByLaw === true },
      })),
    ),
  );

  return {
    on,
    metrics: metrics.length,
    series,
    figures,
    held,
    marked,
    identities,
    pairs,
    known,
    benchmark,
    screened,
  };
}

/**
 * How long a log is fresh: the figures change when a source is imported, a few times a day at
 * most. Past that it is still served, at once, while one new log is built behind it: a reader
 * never waits for the build (it takes seconds and holds the process while it runs), and the
 * pages that read it are the same for everyone meanwhile.
 */
const KEEP_MS = 10 * 60_000;
const kept = new Map<string, { at: number; log: Promise<QualityLog>; refreshing: boolean }>();

function build(db: Database, config: PlacesConfig, locale: string): Promise<QualityLog> {
  return loadSeriesFor(
    db,
    config,
    statisticMetrics(config).map((m) => m.key),
    locale,
  ).then((loaded) => buildQualityLog(config, loaded, new Date().toISOString().slice(0, 10)));
}

export function loadQualityLog(
  db: Database,
  config: PlacesConfig,
  locale: string,
): Promise<QualityLog> {
  const held = kept.get(locale);
  if (held) {
    if (Date.now() - held.at >= KEEP_MS && !held.refreshing) {
      held.refreshing = true;
      build(db, config, locale).then(
        (fresh) =>
          kept.set(locale, { at: Date.now(), log: Promise.resolve(fresh), refreshing: false }),
        () => {
          held.refreshing = false; // keep serving what is held; try again on a later request
        },
      );
    }
    return held.log;
  }
  const log = build(db, config, locale);
  kept.set(locale, { at: Date.now(), log, refreshing: false });
  log.catch(() => kept.delete(locale));
  return log;
}

/**
 * Each place's latest figure that passed every check, per statistic: what an
 * index or a ranking reads. The same answer the statistic's own page gives.
 */
export async function loadLatestChecked(
  db: Database,
  config: PlacesConfig,
  metricKeys: readonly string[],
  locale: string,
): Promise<Map<string, PlaceSeries[]>> {
  const log = await loadQualityLog(db, config, locale);
  return new Map(
    metricKeys.map((key) => [
      key,
      (log.screened.get(key) ?? [])
        .filter((s) => s.points.length > 0)
        .map((s) => ({ ...s, points: [s.points.at(-1)!] })),
    ]),
  );
}
