import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PLACES_REPO_FILES } from "@/lib/config/places/repo-files";
import { packedFlowsAdapter } from "@/lib/places/adapters/packed-flows";
import { parseInflowCsv, parseInflowSheet } from "../places/readers/us-irs-migration";

const CA = "06";
const TX = "48";

const CSV = `﻿y2_statefips,y1_statefips,y1_state,y1_state_name,n1,n2,agi
06,97,CA,CA Total Migration-US,300,600,9000
06,06,CA,CA Non-migrants,5000,9000,100000
06,48,TX,Texas,100,200,5000
06,32,NV,Nevada,-1,-1,-1
48,06,CA,California,150,320,4000
`;

describe("the IRS state files", () => {
  it("reads a CSV's state rows as moves, income in dollars, a suppressed count as none", () => {
    const moves = parseInflowCsv(CSV, 2024);
    expect(moves.filter((m) => m.to === CA).map((m) => [m.measure, m.from, m.value])).toEqual([
      ["households", TX, 100],
      ["people", TX, 200],
      ["income", TX, 5_000_000],
    ]);
    expect(moves.find((m) => m.from === CA && m.measure === "people")?.value).toBe(320);
    expect(() => parseInflowCsv("a,b\n1,2", 2024)).toThrow();
  });

  it("takes a sheet's state from the non-migrants, not from a wrong heading", () => {
    const sheet = parseInflowSheet(
      [
        ["1997 - 1998 State To State Migration Flows - INFLOW"],
        ["TO: 12-FLORIDA", "06-CALIFORNIA", "ADJUSTED GROSS INCOME"],
        ["96", "CA", "CA Total Mig - US & For", 10, 20, 30],
        ["06", "CA", "CA Non-Migrants", 100, 200, 300],
        ["48", "TX", "TEXAS", 5, 9, 70],
      ],
      1998,
    );
    expect(sheet?.to).toBe(CA);
    expect(sheet?.moves.map((m) => m.value)).toEqual([5, 9, 70_000]);
  });

  it("skips the share columns of the early sheets and their lack of income", () => {
    const sheet = parseInflowSheet(
      [
        ["1990 - 1991 State to State Migration Flows  --  INFLOW"],
        ["TO:", "", "06-California"],
        ["", "", "", "NUMBER OF", "PERCENT", "NUMBER OF", "PERCENT"],
        ["48", "Tx", "Texas", 18694, 7.6, 37349, 8.3],
      ],
      1991,
    );
    expect(sheet?.moves.map((m) => [m.measure, m.value])).toEqual([
      ["households", 18694],
      ["people", 37349],
    ]);
    expect(parseInflowSheet([["... Flows - OUTFLOW"], ["FROM: 06-CALIFORNIA"]], 1991)).toBeNull();
  });
});

describe("the committed file of moves between the states", () => {
  const row = PLACES_REPO_FILES.find((f) => f.source === "us-irs-state-migration")!;
  const file = packedFlowsAdapter.schema.parse(JSON.parse(readFileSync(row.file, "utf8")));

  it("has California from 1991, adding up to the IRS's own totals", () => {
    const ca = file.places.findIndex(([code]) => code === CA);
    const year = file.years.indexOf(2024);
    const people = file.measures.indexOf("people");
    let arrived = 0;
    let left = 0;
    for (const [from, to, ...lists] of file.pairs) {
      const value = lists[people]![year] ?? 0;
      if (to === ca) arrived += value;
      if (from === ca) left += value;
    }
    // "CA Total Migration-US" in stateinflow2324.csv and stateoutflow2324.csv.
    expect([arrived, left]).toEqual([364_865, 556_782]);
    expect(file.years[0]).toBe(1991);
  });
});
