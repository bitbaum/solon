import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { PLACES_REPO_FILES } from "@/lib/config/places/repo-files";
import { PRINTED_OFFICES } from "@/lib/config/statistics/printed";
import { figureSource } from "../source";
import { collectAll, collectSeries, type PrintedSeries } from "../printed/collect";
import { toCsv, toReadings, type Readings } from "../printed/files";
import { pageLines, readRow, type PrintedLine } from "../printed/table";

const lines = (page: number, text: string): PrintedLine[] =>
  text
    .trim()
    .split("\n")
    .map((l) => ({ page, cells: l.split("|").map((c) => c.trim()) }));

describe("a page's pieces of text", () => {
  it("become lines and cells by where they stand", () => {
    const piece = (x: number, y: number, text: string, width = text.length * 5) => ({
      x,
      y,
      width,
      height: 10,
      text,
    });
    expect(
      pageLines(7, [
        piece(200, 99, "492"),
        piece(10, 100, "Live"),
        piece(33, 100, "births"),
        piece(10, 120, "1.7. Vital"),
        piece(260, 100, "390"),
      ]),
    ).toEqual([
      { page: 7, cells: ["1.7. Vital"] },
      { page: 7, cells: ["Live births", "492", "390"] },
    ]);
  });
});

describe("a row of a printed table", () => {
  const book = lines(
    5,
    `
1.1. Births, a chart
2011 | 2012
1.1. Births
| 2011 г. | 2012 г.¹ | 2013 г.
Born | 10 | 20¹ | 30
Northern district
Born alive in the year,
4 | - | 6
Southern district
Born | 6 | 20
2.1. Moves
All | |
2011 г. | 9 | 4 | 5
2012 г. | 9 | 4 | -4
1.2. Residents on 1 January
North (without the town) | 120 | 60 | 60
`.replaceAll("\n|", "\n"),
  );
  const table = /^1\.1\. Births/;

  it("gives a figure and its page for every year the heading names, footnote marks left off", () => {
    expect(readRow(book, { table, path: [/^Born/] }, 2013)).toEqual([
      { year: 2011, value: 10, page: 5 },
      { year: 2012, value: 20, page: 5 },
      { year: 2013, value: 30, page: 5 },
    ]);
  });

  it("is found under its district, with its figures on the line below a long name", () => {
    const row = readRow(book, { table, path: [/^Northern/, /^Born/] }, 2013);
    expect(row.map((f) => f.value)).toEqual([4, null, 6]);
  });

  it("is refused when it holds fewer figures than there are years: nothing is guessed", () => {
    expect(() => readRow(book, { table, path: [/^Southern/, /^Born/] }, 2013)).toThrow(/no row/);
    expect(() => readRow(book, { table: /^9\. Nothing/, path: [/x/] }, 2013)).toThrow(/no table/);
  });

  it("takes a balance only where the two figures printed beside it give it", () => {
    const moves = readRow(
      book,
      { table: /^2\.1\. Moves/, path: [/^All/], yearRows: { cell: 3, difference: [1, 2] } },
      2013,
    );
    expect(moves.map((f) => f.value)).toEqual([5, null]);
  });

  it("is of the book's own year where the table is for one day", () => {
    expect(
      readRow(book, { table: /^1\.2\. Residents/, path: [/^North/], ofBookYear: true }, 2013),
    ).toEqual([{ year: 2013, value: 120, page: 5 }]);
  });
});

describe("a series out of several books", () => {
  const table = /^1\. T/;
  const book = (edition: number, text: string) => ({
    edition,
    lines: lines(edition - 2000, `1. Table\n${text}`),
  });
  const series = (column: string, more: Partial<PrintedSeries> = {}): PrintedSeries => ({
    column,
    place: "Q1",
    row: { table, path: [new RegExp(`^${column} `)] },
    ...more,
  });
  const OLD = book(2013, "2011 | 2012 | 2013\nall | 1 | 10 | 10\na | 1 | 4 | 5\nb | 0 | 6 | 5");
  const NEW = book(2014, "2012 | 2013 | 2014\nall | 10 | 90 | 12\na | 3 | 5 | 6\nb | 6 | 5 | 6");

  it("takes the newest sound figure and says what the other books print", () => {
    const sumOf = [series("a").row, series("b").row];
    const got = collectSeries([OLD, NEW], series("all", { sumOf }));
    expect(got.map((f) => [f.year, f.value, f.edition, f.page])).toEqual([
      [2011, 1, 2013, 13],
      // The newer book's 10 is beside parts that give 9, its 90 beside parts that give 10.
      [2012, 10, 2013, 13],
      [2013, 10, 2013, 13],
      [2014, 12, 2014, 14],
    ]);
    expect(got[2]!.remarks).toEqual(["2014 prints 90, and its parts add up to 10"]);
  });

  it("leaves a year empty when no book prints a sound figure", () => {
    const got = collectSeries([NEW], series("all", { within: series("a").row }));
    expect(got.map((f) => f.value)).toEqual([null, null, null]);
    expect(toReadings(got)).toEqual({});
    expect(toCsv([series("all")], got)).toBe("place,year,all\nQ1,2012,\nQ1,2013,\nQ1,2014,\n");
  });

  it("prefers, among the units of a place, the older figure with which they add up", () => {
    const unit = (column: string, place: string): PrintedSeries => ({
      ...series(column),
      column: "n",
      place,
      partOf: { place: "Q1", column: "all" },
    });
    const all = series("all", { sumOf: [series("a").row, series("b").row] });
    const got = collectAll([OLD, NEW], [all, unit("a", "QA"), unit("b", "QB")]);
    const of = (place: string, year: number) =>
      got.find((f) => f.place === place && f.year === year)!;
    expect([of("QA", 2012).value, of("QA", 2012).edition]).toEqual([4, 2013]);
    expect(of("QA", 2012).remarks[0]).toMatch(/2014 prints 3, with which the units do not/);
    expect(of("QA", 2013).value).toBe(5);
  });
});

describe("the files read from printed books", () => {
  for (const office of PRINTED_OFFICES) {
    it(`${office.key}: hold no figure without the book and page it was read on, which its link opens`, () => {
      const readings = JSON.parse(readFileSync(office.readings, "utf8")) as Record<
        string,
        Readings
      >;
      for (const { file, series } of office.files) {
        expect(existsSync(file)).toBe(true);
        const [head, ...rows] = readFileSync(file, "utf8")
          .trim()
          .split("\n")
          .map((l) => l.split(","));
        const columns = head!.slice(2);
        expect(columns).toEqual([...new Set(series.map((s) => s.column))]);
        const source = placesConfig.sources.find(
          (s) => s.key === PLACES_REPO_FILES.find((f) => f.file === file)!.source,
        )!;
        const facts = (source.options as { facts: { metric: string; column: string }[] }).facts;
        expect(facts.map((f) => f.column).sort()).toEqual([...columns].sort());
        for (const row of rows) {
          for (const [i, column] of columns.entries()) {
            if (row[i + 2] === "") continue;
            const year = Number(row[1]);
            const read = readings[file.split("/").at(-1)!]![column]![year];
            expect(read, `${file} ${row[0]} ${year} ${column}`).toBeDefined();
            const book = office.books.find((b) => b.year === read![0])!;
            expect(read![1]).toBeLessThanOrEqual(book.pages);
            const metric = placesConfig.metrics.find(
              (m) => m.key === facts.find((f) => f.column === column)!.metric,
            )!;
            expect(figureSource(placesConfig, metric, source.key, null, { year }).page).toBe(
              `${book.url}#page=${read![1]}`,
            );
          }
        }
      }
    });
  }
});
