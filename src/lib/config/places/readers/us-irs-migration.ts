/**
 * The IRS Statistics of Income state-to-state inflow files, as counted moves
 * between states by FIPS code. A move from A to B is B's inflow row for A. Two
 * shapes: CSV from 2011-12, and one Excel sheet per state before (as rows of
 * cells, scripts/moves-xls-rows.py). Read only by the generator of
 * data/places/united-states/state-to-state-moves.json (scripts/moves-us-states.ts).
 *
 * A year is the second of the two filing years compared. Income is adjusted
 * gross income, printed in thousands and kept in dollars; the files before
 * 1995-96 print another measure ("total money income"), which is left out.
 */
import type { CountedMove } from "@/lib/places/adapters/packed-flows";

/** What the files count, in the order the packed file lists them. */
export const IRS_MEASURES = ["households", "people", "income"] as const;
type Measure = (typeof IRS_MEASURES)[number];

const STATES =
  `01 Alabama,02 Alaska,04 Arizona,05 Arkansas,06 California,08 Colorado,09 Connecticut,10 Delaware,11 District of Columbia,12 Florida,13 Georgia,15 Hawaii,16 Idaho,17 Illinois,18 Indiana,19 Iowa,20 Kansas,21 Kentucky,22 Louisiana,23 Maine,24 Maryland,25 Massachusetts,26 Michigan,27 Minnesota,28 Mississippi,29 Missouri,30 Montana,31 Nebraska,32 Nevada,33 New Hampshire,34 New Jersey,35 New Mexico,36 New York,37 North Carolina,38 North Dakota,39 Ohio,40 Oklahoma,41 Oregon,42 Pennsylvania,44 Rhode Island,45 South Carolina,46 South Dakota,47 Tennessee,48 Texas,49 Utah,50 Vermont,51 Virginia,53 Washington,54 West Virginia,55 Wisconsin,56 Wyoming`
    .split(",")
    .map((entry) => ({ fips: entry.slice(0, 2), name: entry.slice(3) }));

/** Each state's name by its FIPS code. */
export const US_STATE_NAMES: ReadonlyMap<string, string> = new Map(
  STATES.map((s) => [s.fips, s.name]),
);
const byFips = new Map(STATES.map((s) => [s.fips, s.fips]));
const byName = new Map(STATES.map((s) => [s.name.toUpperCase(), s.fips]));

export type Cell = string | number;

/** A count the file states; a suppressed one is -1 or a letter. */
const stated = (cell: Cell | undefined): number | null => {
  const n = typeof cell === "number" ? cell : cell?.trim() ? Number(cell) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
};

function moves(
  from: string,
  to: string,
  year: number,
  values: Partial<Record<Measure, number | null>>,
): CountedMove[] {
  return (Object.entries(values) as [Measure, number | null][]).flatMap(([measure, value]) =>
    value === null
      ? []
      : [{ measure, from, to, year, value: measure === "income" ? value * 1000 : value }],
  );
}

/** stateinflowYYZZ.csv: y2_statefips, y1_statefips, abbreviation, name, returns, people, AGI. */
export function parseInflowCsv(text: string, year: number): CountedMove[] {
  const [head, ...rows] = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  if (!/^y2_statefips,y1_statefips,y1_state,y1_state_name,n1,n2,agi$/i.test(head ?? ""))
    throw new Error(`not an inflow file of the states: ${head}`);
  return rows.flatMap((row) => {
    const cells = row.split(",");
    const to = byFips.get(cells[0]!);
    const from = byFips.get(cells[1]!);
    if (!to || !from || to === from) return [];
    return moves(from, to, year, {
      households: stated(cells[4]),
      people: stated(cells[5]),
      income: stated(cells[6]),
    });
  });
}

/**
 * The state the sheet counts arrivals into: the one of its non-migrants' row.
 * The heading can be wrong (New Jersey's sheet for 1997-98 says Florida), so
 * it is read only where there is no such row.
 */
function stayed(rows: readonly (readonly Cell[])[]): string | null {
  for (const row of rows) {
    const at = row.findIndex((c) => typeof c === "string" && /non-?migrant/i.test(c));
    if (at < 0) continue;
    for (const cell of row.slice(0, at).reverse()) {
      const fips = byFips.get(String(cell).trim().padStart(2, "0"));
      if (fips) return fips;
    }
  }
  return null;
}

/** The state a sheet's heading names: "TO: 06-CALIFORNIA", "Destination into California (…". */
function destination(heading: readonly string[]): string | null {
  for (const cell of heading) {
    const name = (/into (.+?) \(/i.exec(cell)?.[1] ?? cell)
      .replace(/TO:|INFLOW|[0-9-]/gi, "")
      .trim()
      .toUpperCase();
    const fips = byName.get(name);
    if (fips) return fips;
  }
  return null;
}

/** One state's inflow sheet; null for any other sheet (outflows, the country's). */
export function parseInflowSheet(
  rows: readonly (readonly Cell[])[],
  year: number,
): { to: string; moves: CountedMove[] } | null {
  // Everything above the first count.
  const counts = rows.findIndex((r) => r.some((c) => typeof c === "number" && c > 0));
  const heading = rows.slice(0, counts).flatMap((r) => r.filter((c) => typeof c === "string"));
  const words = heading.join(" ");
  if (!/inflow/i.test(words)) return null;
  const to = stayed(rows) ?? destination(heading);
  if (!to) return null;
  // 1990-93 print a share of all movers after each count.
  const shares = /percent/i.test(words);
  const income = /adjusted/i.test(words);
  return {
    to,
    moves: rows.flatMap((row) => {
      const at = row.findIndex((c) => typeof c === "string" && byName.has(c.trim().toUpperCase()));
      if (at < 0) return [];
      const from = byName.get(String(row[at]).trim().toUpperCase())!;
      // The heading's own cells name the state too; a row of data has numbers after the name.
      if (from === to || stated(row[at + 1]) === null) return [];
      return moves(from, to, year, {
        households: stated(row[at + 1]),
        people: stated(row[at + (shares ? 3 : 2)]),
        income: income ? stated(row[at + 3]) : null,
      });
    }),
  };
}
