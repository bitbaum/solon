/**
 * The figures behind a statistics page, as a reader downloads them: one row
 * per place and year, each with the publisher and the page it can be checked
 * on. The same series, screened the same way, as the page draws, so a number
 * in the download is the number on the screen.
 */
import { UNITS } from "@/lib/config/places/units";
import type { Metric } from "@/lib/config/places/schema";
import { chartValue, pointSource } from "./present";
import type { PlaceSeries } from "./read";

export interface DataRow {
  place: string;
  name: string;
  year: number;
  /** As the page shows it: a share as a percentage. */
  value: number;
  /** As the publisher published it, before Solon scaled it for display. */
  published: number;
  quality: "normal" | "estimated" | "provisional" | "forecast";
  publisher: string;
  source: string;
  retrieved: string;
}

export function dataRows(
  metric: Metric,
  series: readonly PlaceSeries[],
  years: { from: number | null; to: number | null },
): DataRow[] {
  return series.flatMap((s) =>
    s.points
      .filter(
        (p) =>
          (years.from === null || p.year >= years.from) &&
          (years.to === null || p.year <= years.to),
      )
      .map((p) => ({ p, source: pointSource(s, p) }))
      .map(({ p, source }) => ({
        place: s.code,
        name: s.name,
        year: p.year,
        value: chartValue(metric, p.value),
        published: p.value,
        quality: p.quality,
        publisher: source.publisher,
        source: source.page,
        retrieved: source.retrievedAt.slice(0, 10),
      })),
  );
}

/** The unit a downloaded value is in, in words a spreadsheet header can carry. */
export function dataUnit(metric: Pick<Metric, "unit">): string {
  const rule = UNITS[metric.unit];
  return rule.percent ? "percent" : (rule.label ?? metric.unit);
}

const field = (v: string | number): string => {
  const s = String(v);
  // A cell a spreadsheet would run as a formula is quoted as text (CSV injection).
  const safe = /^[=+\-@\t\r]/.test(s) && typeof v === "string" ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function toCsv(rows: readonly DataRow[], unit: string): string {
  const head = [
    "place",
    "name",
    "year",
    `value (${unit})`,
    "published value",
    "quality",
    "publisher",
    "source",
    "retrieved",
  ];
  const lines = rows.map((r) =>
    [r.place, r.name, r.year, r.value, r.published, r.quality, r.publisher, r.source, r.retrieved]
      .map(field)
      .join(","),
  );
  return `${[head.map(field).join(","), ...lines].join("\r\n")}\r\n`;
}
