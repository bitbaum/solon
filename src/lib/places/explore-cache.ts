/**
 * The explorer's series, kept for a few minutes. Each address of /places/explore (any two
 * columns, any sort) reads the same few metrics for every commune; a crawler following the
 * sort and axis links asks for hundreds of addresses, and reading the figures afresh for each
 * kept the server busy (2026-11-28). The figures change when a source is imported.
 */
import type { PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import { loadSeriesFor, type PlaceSeries } from "@/lib/statistics/read";

const KEEP_MS = 10 * 60_000;
/** Enough for the fixed columns and the votes and parties readers choose, in every language. */
const MAX_ENTRIES = 200;
const kept = new Map<string, { at: number; series: Promise<PlaceSeries[]> }>();

/** One metric's series (one variant of it, where given), as loadSeriesFor reads it. */
export function keptSeries(
  db: Database,
  config: PlacesConfig,
  metric: string,
  locale: string,
  variant: string | null = null,
): Promise<PlaceSeries[]> {
  const key = `${metric}#${variant ?? ""}#${locale}`;
  const held = kept.get(key);
  if (held && Date.now() - held.at < KEEP_MS) return held.series;
  const series = loadSeriesFor(db, config, [metric], locale, { variant }).then(
    (loaded) => loaded.get(metric) ?? [],
  );
  kept.delete(key);
  kept.set(key, { at: Date.now(), series });
  series.catch(() => kept.delete(key));
  // The oldest entry goes first: a Map keeps insertion order.
  while (kept.size > MAX_ENTRIES) kept.delete(kept.keys().next().value!);
  return series;
}
