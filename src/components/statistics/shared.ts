/**
 * What the statistics components share: the translator type, how a day and a
 * unit are written, and the props of the metric page. Kept out of
 * metric-view.tsx so the parts that page is made of do not import it back.
 */
import type { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import type { Metric } from "@/lib/config/places/schema";
import { UNITS } from "@/lib/config/places/units";
import { cite } from "@/lib/i18n/config-catalog";
import { publishersOf } from "@/lib/statistics/present";
import type { EventRow, LinkedAct, PlaceSeries } from "@/lib/statistics/read";
import type { EnforcementBody } from "@/lib/statistics/records";
import type { StatisticSearch } from "@/lib/config/statistics/searches";
import type { PlaceStanding } from "@/lib/statistics/place-summary";
import type { SanityFinding } from "@/lib/statistics/sanity";
import type { ViewSpec } from "@/lib/statistics/views";
import type { MapValue } from "./metric-map";

export type StatisticsTranslator = ReturnType<typeof useTranslations<"Statistics">>;

export interface MetricViewProps {
  metric: Metric;
  locale: Locale;
  /** The place codes the address asked for, whether or not they have figures. */
  asked?: string[];
  /** Every place with a series, for the chooser. */
  all: PlaceSeries[];
  /** The places shown. */
  shown: PlaceSeries[];
  years: { from: number | null; to: number | null };
  acts: LinkedAct[];
  events: EventRow[];
  /** How many events chart this series for the places shown; `events` holds the few listed. */
  eventsTotal: number;
  enforcement: { body: EnforcementBody; placeName: string }[];
  placeNames: Map<string, string>;
  /** The latest value per place, for the map. */
  mapValues: MapValue[];
  /** The spec of what is on screen, for "save this view". */
  spec: ViewSpec;
  /** What the checks on the figures found: warnings, and figures left out. */
  sanity: SanityFinding[];
  /** For a place asked for that has no figures: where Solon looked for one. */
  searches?: StatisticSearch[];
  /** The page's own address, absolute, for the texts that cite it. */
  selfUrl: string;
  /** Shown above the chart on a saved view's page. */
  banner?: React.ReactNode;
  t: StatisticsTranslator;
}

/** A day as the reader's language writes it; an ISO date, read as UTC so no timezone moves it. */
export function formatDay(day: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

/** The unit a chart names: per cent for a ratio, "per 100,000" for a rate, none otherwise. */
export function unitLabel(metric: Pick<Metric, "unit">, t: StatisticsTranslator): string {
  const label = UNITS[metric.unit].label;
  return label ? t(`units.${label}`) : "";
}

/** The publishers of the series shown, as the reader's language lists them ("A and B"). */
export function publishersText(
  metric: Metric,
  shown: readonly PlaceSeries[],
  locale: string,
): string {
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(
    publishersOf(metric, shown).map((p) => cite(p, locale)),
  );
}

/**
 * How many decimals one page writes every figure with, so a column reads
 * evenly: two where the typical figure is below ten (an index score of 1.62
 * keeps its meaning), one above (60.6 %).
 */
export function figureDigits(values: readonly number[]): number {
  if (values.length === 0) return 1;
  const sorted = values.map(Math.abs).sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)]! < 10 ? 2 : 1;
}

/** A figure as the reader's language writes it, with a fixed number of decimals. */
export function formatFigure(value: number, locale: string, digits = 1): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** A figure with its unit ("4.9 %"), or the bare figure for a unitless index. */
export const withUnit = (value: number, unit: string, locale: string, digits = 1): string =>
  unit ? `${formatFigure(value, locale, digits)} ${unit}` : formatFigure(value, locale, digits);

/** Where a place stands, said in words: the ends by name, the rest as a share of the others. */
export function standingText(s: PlaceStanding, t: StatisticsTranslator): string {
  if (s.of > 1 && s.rank === 1) return t("index.placeHighest", { of: s.of });
  if (s.of > 1 && s.above === 0) return t("index.placeLowest", { of: s.of });
  return t("index.placeAbove", { above: s.above, others: s.of - 1 });
}
