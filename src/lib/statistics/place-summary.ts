import type { Metric } from "@/lib/config/places/schema";
import { chartValue, latestPoint, pointSource } from "./present";
import type { PlaceSeries } from "./read";

/** Where one place stands on one statistic, from each place's latest value. */
export interface PlaceStanding {
  /** The place's latest value, scaled for display (a share as a percentage). */
  value: number;
  year: number;
  /** 1 is the highest value; places with equal values share a rank. */
  rank: number;
  /** How many places have a latest value to compare. */
  of: number;
  /** The share of the others with a lower value, 0–100, rounded. */
  above: number;
  /** The publisher's page the value can be checked on. */
  source: string;
  /** Lowest or highest, and far from every other place (`farFromOthers`): worth a second look. */
  far: boolean;
}

/** A place a reader can pick: every place with at least one latest value. */
export interface PlaceOption {
  code: string;
  name: string;
}

/** Fewer places than this have no usual spread to be far from. */
const MIN_PLACES_FOR_SPREAD = 8;

/**
 * Whether the lowest or the highest of these values stands clear of all the others: its gap to
 * the nearest one is wider than the whole middle half of the places. It says "look
 * twice", never "wrong": Switzerland's 2.2 % on health is a real figure that counts only what
 * the state itself spends.
 */
export function farFromOthers(value: number, all: readonly number[]): boolean {
  if (all.length < MIN_PLACES_FOR_SPREAD) return false;
  const sorted = [...all].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.round((sorted.length - 1) * q)]!;
  const middle = at(0.75) - at(0.25);
  const gap =
    value === sorted[0] ? sorted[1]! - value : value === sorted.at(-1) ? value - sorted.at(-2)! : 0;
  return middle > 0 && gap > middle;
}

/** One statistic's standing for `code`, or null when the place has no figure. */
export function standingOf(
  metric: Pick<Metric, "unit">,
  series: readonly PlaceSeries[],
  code: string,
): PlaceStanding | null {
  const latest = series.flatMap((s) => {
    const p = latestPoint(s);
    return p
      ? [{ code: s.code, value: p.value, year: p.year, source: pointSource(s, p).page }]
      : [];
  });
  const mine = latest.find((x) => x.code === code);
  if (!mine) return null;
  const higher = latest.filter((x) => x.value > mine.value).length;
  const lower = latest.filter((x) => x.value < mine.value).length;
  const others = latest.length - 1;
  return {
    value: chartValue(metric, mine.value),
    year: mine.year,
    rank: higher + 1,
    of: latest.length,
    above: others > 0 ? Math.round((lower / others) * 100) : 0,
    source: mine.source,
    far: farFromOthers(
      mine.value,
      latest.map((x) => x.value),
    ),
  };
}

/** Every place with a latest value on any statistic, by name in the reader's language. */
export function placeOptions(
  statistics: readonly { series: readonly PlaceSeries[] }[],
  locale: string,
): PlaceOption[] {
  const byCode = new Map<string, string>();
  for (const { series } of statistics) {
    for (const s of series) if (latestPoint(s) && !byCode.has(s.code)) byCode.set(s.code, s.name);
  }
  const collator = new Intl.Collator(locale);
  return [...byCode]
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => collator.compare(a.name, b.name));
}
