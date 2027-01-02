/**
 * Reading a row out of a table a statistics office printed in a PDF: the words of a page put back
 * into lines and cells by where they stand, then one row found by the table it is in and the words
 * it begins with. Nothing here knows an office, a place or a language; which row is which measure
 * is configuration (src/lib/config/statistics/printed-*.ts).
 *
 * A row is read only when it holds exactly one figure for each year the table's own heading names.
 * Anything else (a row the layout broke, a year with no figure) is an error the caller sees, never a
 * guess.
 */

/** A piece of text on a page: where it starts, how wide and tall it is. */
export interface TextPiece {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
}

export interface PrintedLine {
  page: number;
  cells: string[];
}

/** A page's pieces as lines from top to bottom, each cut into cells where the gap is wider than a space. */
export function pageLines(page: number, pieces: readonly TextPiece[]): PrintedLine[] {
  const rows: { y: number; pieces: TextPiece[] }[] = [];
  const sorted = pieces.filter((p) => p.text.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  for (const piece of sorted) {
    const row = rows.at(-1);
    if (row && Math.abs(row.y - piece.y) < 3) row.pieces.push(piece);
    else rows.push({ y: piece.y, pieces: [piece] });
  }
  return rows.map(({ pieces: onLine }) => {
    const cells: string[] = [];
    let end: number | null = null;
    for (const p of onLine.sort((a, b) => a.x - b.x)) {
      const gap = end === null ? Infinity : p.x - end;
      if (gap > p.height * 0.8) cells.push(p.text);
      else cells[cells.length - 1] += (gap > p.height * 0.15 ? " " : "") + p.text;
      end = p.x + p.width;
    }
    return { page, cells: cells.map((c) => c.replace(/\s+/g, " ").trim()).filter(Boolean) };
  });
}

/** How to find a row: the table it is in, then the lines to pass on the way, the last one the row itself. */
export interface RowAddress {
  /** Begins the table's title. */
  table: RegExp;
  /** Each matched against a line's words, in order, each searched from the one before. */
  path: readonly RegExp[];
  /**
   * The table's years are its rows ("2021 | 768 | 129 | 639"), not its columns: which cell holds
   * the figure, and two cells whose difference it must be.
   */
  yearRows?: { cell: number; difference?: readonly [number, number] };
  /**
   * The table is for one day, the end of the book's own year ("the city | 29524 | 13637 | …"): the
   * row's first figure is taken.
   */
  ofBookYear?: boolean;
}

export interface PrintedFigure {
  year: number;
  /** As a number; null where the office prints that it has none ("…", "-", "Х"). */
  value: number | null;
  page: number;
}

const YEAR = /^(20\d\d)\s*(?:г\.?)?\s*г?\.?$/;
const NUMBER = /^[+-]?\s?\d+(?:[.,]\d+)?$/;
/** What an office prints where it has no figure: "…", a dash, an X. */
const NONE = /^(?:…|\.{3}|[-–—]|[XХх])$/;
/** A raised footnote mark is not part of the figure or the year it stands beside. */
const unmarked = (cell: string) => cell.replace(/[¹²³⁴⁵⁶⁷⁸⁹]+$/u, "").trim();
const textOf = (line: PrintedLine) => line.cells.join(" ");
/** A table's or section's title: "4.1. Основные …", "10. …". */
const TITLE = /^\d{1,2}\.\s?(?:\d{1,2}\s?\.?)?\s?\p{Lu}/u;

const figure = (cell: string): number | null =>
  NONE.test(cell) ? null : Number(cell.replace(/\s/g, "").replace(",", "."));

/** A line's figures after its words, or null when it does not hold exactly `count` of them. */
function figuresOf(line: PrintedLine | undefined, count: number): (number | null)[] | null {
  if (!line) return null;
  const tokens = line.cells.flatMap((raw) => {
    const cell = unmarked(raw);
    // Two figures printed close enough to read as one cell ("6377491,0 6907576,1").
    const parts = cell.split(" ");
    return parts.length > 1 && parts.every((p) => /^\d+,\d+$/.test(p)) ? parts : [cell];
  });
  const tail: string[] = [];
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (!NUMBER.test(tokens[i]!) && !NONE.test(tokens[i]!)) break;
    tail.unshift(tokens[i]!);
  }
  return tail.length === count ? tail.map(figure) : null;
}

/** The years a line names, when it is a table's heading: three or more, one after the other. */
function yearsOf(line: PrintedLine): number[] | null {
  const years = line.cells
    .flatMap((c) => c.split(/(?<=г\.?)\s+/))
    .map((c) => YEAR.exec(unmarked(c))?.[1])
    .filter((y): y is string => y !== undefined)
    .map(Number);
  return years.length >= 3 && years.every((y, i) => i === 0 || y === years[i - 1]! + 1)
    ? years
    : null;
}

/** The lines of a table: from the last line its title begins to the next title. */
export function tableLines(lines: readonly PrintedLine[], title: RegExp): PrintedLine[] {
  const starts = lines.flatMap((l, i) => (title.test(textOf(l)) ? [i] : []));
  const start = starts.at(-1);
  if (start === undefined) throw new Error(`no table titled ${title}`);
  const after = lines.slice(start + 1).findIndex((l) => TITLE.test(textOf(l)));
  return lines.slice(start, after < 0 ? undefined : start + 1 + after);
}

/** One row's figures, each with its year and the page it is printed on. */
export function readRow(
  lines: readonly PrintedLine[],
  address: RowAddress,
  bookYear: number,
): PrintedFigure[] {
  const table = tableLines(lines, address.table);
  let from = 0;
  for (const step of address.path.slice(0, address.yearRows ? undefined : -1)) {
    const at = table.findIndex((l, i) => i >= from && step.test(textOf(l)));
    if (at < 0) throw new Error(`${address.table}: no line ${step}`);
    from = at + 1;
  }
  if (address.yearRows) {
    const { cell, difference } = address.yearRows;
    const out: PrintedFigure[] = [];
    for (const line of table.slice(from)) {
      const year = YEAR.exec(line.cells[0] ?? "")?.[1];
      if (!year) {
        if (out.length) break;
        continue;
      }
      let value = figure(line.cells[cell] ?? "…");
      if (difference) {
        const [a, b] = difference.map((i) => figure(line.cells[i] ?? "…"));
        // Printed figures that do not give the balance printed beside them: none is taken.
        if (a == null || b == null || value === null || a - b !== value) value = null;
      }
      out.push({ year: Number(year), value, page: line.page });
    }
    if (out.length === 0) throw new Error(`${address.table}: no rows of years`);
    return out;
  }
  const label = address.path.at(-1)!;
  if (address.ofBookYear) {
    const line = table.slice(from).find((l) => label.test(textOf(l)));
    const printed = line?.cells.slice(1).find((c) => NUMBER.test(unmarked(c)));
    if (!line || !printed) throw new Error(`${address.table}: no row ${label} with a figure`);
    return [{ year: bookYear, value: figure(unmarked(printed)), page: line.page }];
  }
  for (let i = from; i < table.length; i++) {
    if (!label.test(textOf(table[i]!))) continue;
    const years = table
      .slice(0, i)
      .map(yearsOf)
      .filter((y) => y !== null)
      .at(-1);
    if (!years) continue;
    // A label that takes two lines has its figures on its own line or on the next one.
    const onLine = figuresOf(table[i], years.length);
    const next = table[i + 1];
    const values =
      onLine ??
      (next?.cells.every((c) => NUMBER.test(c) || NONE.test(c))
        ? figuresOf(next, years.length)
        : null);
    if (values) return years.map((year, n) => ({ year, value: values[n]!, page: table[i]!.page }));
  }
  throw new Error(`${address.table}: no row ${label} with a figure for every year`);
}
