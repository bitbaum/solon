/** What is kept of the figures read from printed books: the table, and where each year was read. */
import type { CollectedFigure, PrintedSeries } from "./collect";

/** One row a place and year, one column a series; empty where no book prints a sound figure. */
export function toCsv(series: readonly PrintedSeries[], figures: readonly CollectedFigure[]) {
  const columns = [...new Set(series.map((s) => s.column))];
  const places = [...new Set(series.map((s) => s.place))];
  const years = [...new Set(figures.map((f) => f.year))].sort((a, b) => a - b);
  const at = new Map(figures.map((f) => [`${f.place} ${f.year} ${f.column}`, f.value]));
  const rows = places.flatMap((place) =>
    years.map((year) =>
      [place, year, ...columns.map((c) => at.get(`${place} ${year} ${c}`) ?? "")].join(","),
    ),
  );
  return [["place", "year", ...columns].join(","), ...rows].join("\n") + "\n";
}

/** Column, then year: the book and the page. Where places differ, the newest book's first page. */
export type Readings = Record<string, Record<string, [edition: number, page: number]>>;

export function toReadings(figures: readonly CollectedFigure[]): Readings {
  const out: Readings = {};
  for (const f of figures) {
    if (f.edition === undefined || f.page === undefined) continue;
    const years = (out[f.column] ??= {});
    const held = years[f.year];
    if (!held || f.edition > held[0] || (f.edition === held[0] && f.page < held[1]))
      years[f.year] = [f.edition, f.page];
  }
  return out;
}
