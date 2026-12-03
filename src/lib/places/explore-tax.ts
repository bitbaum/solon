/**
 * The explorer's tax column: what the pack's tax model makes of its example
 * income in every drawn place, with nothing else entered (the first variant, no
 * church, no wealth). The same estimate the tax map shows before the reader
 * types an income, worked out here so it can sit beside the other figures.
 */
import type { PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import { loadMapData } from "./map-data";
import { estimatePlace, type MapData } from "./map-view";

export interface ExampleTax {
  /** The estimate by the place's code in the boundary file (a commune's FSO number). */
  byCode: Map<string, number>;
}

/** Every drawn place's tax on the pack's example income; null when the pack has no model or example. */
export function exampleTax(data: MapData): ExampleTax | null {
  const pack = data.taxPack;
  if (!pack || pack.exampleBase === null) return null;
  const input = { base: pack.exampleBase, variant: pack.variants[0]?.key ?? "", conditions: {} };
  const byCode = new Map<string, number>();
  for (const place of data.places) {
    const estimate = estimatePlace(data, place, input);
    if (estimate.kind === "estimate") byCode.set(place.feature, estimate.estimate.total);
  }
  return { byCode };
}

/** A day's estimates, kept: the figures behind them change a few times a year. */
const MAX_KEPT = 12;
const kept = new Map<string, Promise<ExampleTax | null>>();

export function loadExampleTax(
  db: Database,
  config: PlacesConfig,
  packKey: string,
  locale: string,
): Promise<ExampleTax | null> {
  const on = new Date().toISOString().slice(0, 10);
  const key = `${packKey}:${on}:${locale}`;
  let held = kept.get(key);
  if (!held) {
    held = loadMapData(db, config, packKey, on, locale).then((data) =>
      data ? exampleTax(data) : null,
    );
    // A failed load is asked again; yesterday's are let go.
    held.catch(() => kept.delete(key));
    for (const k of kept.keys()) if (!k.includes(`:${on}:`)) kept.delete(k);
    kept.set(key, held);
    // A pack's estimates for every place are large; keep the few asked for last.
    while (kept.size > MAX_KEPT) kept.delete(kept.keys().next().value!);
  }
  return held;
}
