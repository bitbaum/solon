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
 * How long a log is kept. The figures change when a source is imported, a few times a day at
 * most. The log of every statistic is large (every series of every place, in one language), so
 * it is held for at most MAX_LOGS languages, the least recently asked for going first, and past
 * KEEP_MS it is dropped and built anew: never held twice (old and new) at once. A reader who
 * asks while one is being built waits for that one build (single flight), as the first reader
 * after a start does. 2026-12-03: eight languages held for good, refreshed beside the old
 * ones, were most of the 1.7 GB the process reached before it ran out of memory.
 */
export const KEEP_MS = 30 * 60_000;
export const MAX_LOGS = 2;

/** A small keeper of logs: expiry, least-recently-used eviction, and a build per key at a time. Pure but for the clock. */
export function logKeeper<T>(maxEntries: number, keepMs: number) {
  const entries = new Map<string, { at: number; value: Promise<T> }>();
  return {
    get(key: string, build: () => Promise<T>, now = Date.now()): Promise<T> {
      const held = entries.get(key);
      if (held && now - held.at < keepMs) {
        // Most recently used goes last: a Map keeps insertion order.
        entries.delete(key);
        entries.set(key, held);
        return held.value;
      }
      entries.delete(key); // an expired one is dropped before the new one is built
      const value = build();
      entries.set(key, { at: now, value });
      value.catch(() => {
        if (entries.get(key)?.value === value) entries.delete(key);
      });
      while (entries.size > maxEntries) entries.delete(entries.keys().next().value!);
      return value;
    },
    size: () => entries.size,
    clear: () => entries.clear(),
  };
}

const kept = logKeeper<QualityLog>(MAX_LOGS, KEEP_MS);

/** Drops every log held (tests, and a memory emergency). */
export const dropQualityLogs = () => kept.clear();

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
  return kept.get(locale, () => build(db, config, locale));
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
