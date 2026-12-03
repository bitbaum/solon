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
/** Enough for the fixed columns and the votes and parties readers choose. */
export const MAX_ENTRIES = 60;
/** And no more than this many bytes, roughly: a commune series of a whole country is megabytes. */
export const MAX_BYTES = 40 * 1024 * 1024;

interface Entry {
  at: number;
  series: Promise<PlaceSeries[]>;
  /** Known once the series has loaded; 0 while it loads. */
  bytes: number;
}
const kept = new Map<string, Entry>();

/** What a series holds, roughly: its points, and the strings that name and credit it. */
export function approxBytes(series: readonly PlaceSeries[]): number {
  let n = 0;
  for (const s of series) {
    n +=
      400 + 2 * (s.name.length + s.code.length + s.source.page.length + s.source.publisher.length);
    n += s.points.length * 48;
  }
  return n;
}

/** The oldest entries go until both bounds hold (a Map keeps insertion order); `keep` is never the one dropped. */
export function trim(
  entries: Map<string, { bytes: number }>,
  keep: string,
  maxEntries = MAX_ENTRIES,
  maxBytes = MAX_BYTES,
): void {
  let total = 0;
  for (const e of entries.values()) total += e.bytes;
  for (const key of entries.keys()) {
    if (entries.size <= maxEntries && total <= maxBytes) break;
    if (key === keep) continue;
    total -= entries.get(key)!.bytes;
    entries.delete(key);
  }
}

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
  const entry: Entry = { at: Date.now(), series, bytes: 0 };
  kept.delete(key);
  kept.set(key, entry);
  series.then(
    (loaded) => {
      entry.bytes = approxBytes(loaded);
      if (kept.get(key) === entry) trim(kept, key);
    },
    () => {
      if (kept.get(key) === entry) kept.delete(key);
    },
  );
  trim(kept, key);
  return series;
}
