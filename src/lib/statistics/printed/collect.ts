/**
 * A series out of a statistics office's yearly books: each book prints the last few years, so a
 * year stands in several of them, sometimes revised. The newest book that prints a figure which
 * passes the series' own checks gives it; what the other books print differently is reported, so
 * a revision is seen and a misprint is never stored. Knows no office: books and series are
 * configuration.
 */
import { readRow, type PrintedFigure, type PrintedLine, type RowAddress } from "./table";

/** One book: the year it is for, where it is served and the file's hash on the day it was read. */
export interface PrintedEdition {
  year: number;
  url: string;
  sha256: string;
  pages: number;
}

export interface PrintedSeries {
  column: string;
  /** The place a row of the file is about, by the identifier the source's options name. */
  place: string;
  row: RowAddress;
  /** A second row added to the first, for the years up to `through` (all years when absent). */
  plus?: { row: RowAddress; through?: number };
  /** Rows the figure must be the sum of, within one percent. */
  sumOf?: readonly RowAddress[];
  /** A row the figure is a part of, so never above it. */
  within?: RowAddress;
  /** The series this is one unit's share of: together the units must give it. */
  partOf?: { place: string; column: string };
}

export interface CollectedFigure {
  column: string;
  place: string;
  year: number;
  /** Null when every book prints none, or only figures that fail a check. */
  value: number | null;
  /** The book and the page of it the figure was read on; absent when none was taken. */
  edition?: number;
  page?: number;
  /** What another book prints for the same year, and why a figure was not taken. */
  remarks: string[];
  /** Sound figures other books print that differ, newest first. */
  others: { value: number; edition: number; page: number }[];
}

const at = (figures: readonly PrintedFigure[], year: number) =>
  figures.find((f) => f.year === year)?.value ?? null;
const round = (n: number) => Math.round(n * 1000) / 1000;

interface Candidate extends PrintedFigure {
  edition: number;
  refused?: string;
}

/** A series as one book prints it, each figure checked against the rows beside it. */
function inEdition(lines: readonly PrintedLine[], edition: number, series: PrintedSeries) {
  const main = readRow(lines, series.row, edition);
  const plus = series.plus && readRow(lines, series.plus.row, edition);
  const parts = series.sumOf?.map((row) => readRow(lines, row, edition));
  const whole = series.within && readRow(lines, series.within, edition);
  return main.map((f): Candidate => {
    const candidate: Candidate = { ...f, edition };
    if (f.value === null) return candidate;
    if (parts) {
      const sum = parts.reduce((total, part) => total + (at(part, f.year) ?? 0), 0);
      if (Math.abs(sum - f.value) > Math.abs(sum) / 100)
        candidate.refused = `prints ${f.value}, and its parts add up to ${round(sum)}`;
    }
    const limit = whole && at(whole, f.year);
    if (limit != null && f.value > limit)
      candidate.refused = `prints ${f.value}, more than the ${limit} it is a part of`;
    if (plus && f.year <= (series.plus!.through ?? Infinity)) {
      const second = at(plus, f.year);
      candidate.value = second === null ? null : round(f.value + second);
    }
    return candidate;
  });
}

/** Every year of a series, from the newest book that prints a sound figure for it. */
export function collectSeries(
  books: readonly { edition: number; lines: readonly PrintedLine[] }[],
  series: PrintedSeries,
): CollectedFigure[] {
  const byYear = new Map<number, Candidate[]>();
  for (const { edition, lines } of [...books].sort((a, b) => b.edition - a.edition)) {
    for (const f of inEdition(lines, edition, series))
      byYear.set(f.year, [...(byYear.get(f.year) ?? []), f]);
  }
  return [...byYear]
    .sort(([a], [b]) => a - b)
    .map(([year, candidates]) => {
      const taken = candidates.find((c) => c.value !== null && !c.refused);
      const remarks = candidates.flatMap((c) =>
        c.refused
          ? [`${c.edition} ${c.refused}`]
          : c !== taken && c.value !== null && c.value !== taken?.value
            ? [`${c.edition} prints ${c.value}`]
            : [],
      );
      return {
        column: series.column,
        place: series.place,
        year,
        value: taken?.value ?? null,
        ...(taken ? { edition: taken.edition, page: taken.page } : {}),
        remarks,
        others: candidates.flatMap((c) =>
          c !== taken && c.value !== null && !c.refused && c.value !== taken?.value
            ? [{ value: c.value, edition: c.edition, page: c.page }]
            : [],
        ),
      };
    });
}

/**
 * Every series of a place and of its units. Where the units' figures of a year do not add up to
 * the place's and another book prints one unit's figure with which they do, that figure is taken:
 * a later book that slipped a column does not win over an earlier one that adds up. Only when
 * there is exactly one such figure; otherwise all stand as the newest books print them.
 */
export function collectAll(
  books: readonly { edition: number; lines: readonly PrintedLine[] }[],
  series: readonly PrintedSeries[],
): CollectedFigure[] {
  const figures = series.map((s) => ({ series: s, figures: collectSeries(books, s) }));
  const all = figures.flatMap((f) => f.figures);
  const wholes = new Map(all.map((f) => [`${f.place} ${f.column} ${f.year}`, f.value]));
  const groups = new Map<string, CollectedFigure[]>();
  for (const { series: s, figures: own } of figures) {
    if (!s.partOf) continue;
    for (const f of own) {
      const key = `${s.partOf.place} ${s.partOf.column} ${f.year}`;
      groups.set(key, [...(groups.get(key) ?? []), f]);
    }
  }
  for (const [key, parts] of groups) {
    const whole = wholes.get(key);
    if (whole == null || parts.some((p) => p.value === null)) continue;
    const missing = round(whole - parts.reduce((sum, p) => sum + p.value!, 0));
    if (missing === 0) continue;
    const fits = parts.flatMap((part) => {
      const other = part.others.find((o) => round(o.value - part.value!) === missing);
      return other ? [{ part, other }] : [];
    });
    if (fits.length !== 1) continue;
    const { part, other } = fits[0]!;
    part.remarks = [
      `${part.edition} prints ${part.value}, with which the units do not add up to ${whole}`,
    ];
    Object.assign(part, other);
  }
  return all;
}
