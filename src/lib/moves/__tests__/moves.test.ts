import { describe, expect, it } from "vitest";
import { governmentTools, runGovernmentTool } from "@/lib/assistant/government";
import { movesAt } from "@/lib/config/moves";
import { governmentOf } from "@/lib/government/governments";
import { parseInflowCsv, parseInflowSheet, US_STATE_NAMES } from "../irs-soi";
import { largest, movesOfPlace, net, pack, type Move } from "../record";

const CA = "united-states/california";
const TX = "united-states/texas";
const NV = "united-states/nevada";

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
    expect(moves.filter((m) => m.to === CA).map((m) => [m.what, m.from, m.value])).toEqual([
      ["households", TX, 100],
      ["people", TX, 200],
      ["income", TX, 5_000_000],
    ]);
    expect(moves.find((m) => m.from === CA && m.what === "people")?.value).toBe(320);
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
    expect(sheet?.moves.map((m) => [m.what, m.value])).toEqual([
      ["households", 18694],
      ["people", 37349],
    ]);
    expect(parseInflowSheet([["... Flows - OUTFLOW"], ["FROM: 06-CALIFORNIA"]], 1991)).toBeNull();
  });
});

describe("a place's moves", () => {
  const move = (from: string, to: string, value: number, year = 2024): Move => ({
    what: "people",
    from,
    to,
    year,
    value,
    source: "s",
  });
  const moves = movesOfPlace(
    pack("s", [move(TX, CA, 200), move(NV, CA, 50), move(CA, TX, 320)], US_STATE_NAMES),
    CA,
  )!;

  it("sums what came and what went, and nets them", () => {
    const [year] = moves.years;
    expect(year!.in.people).toBe(250);
    expect(year!.out.people).toBe(320);
    expect(net(year!, "people")).toBe(-70);
    expect(net(year!, "income")).toBeNull();
  });

  it("lists the largest origins and destinations", () => {
    const partners = moves.partners(2024);
    expect(largest(partners, "in").map((p) => p.name)).toEqual(["Texas", "Nevada"]);
    expect(largest(partners, "out").map((p) => p.id)).toEqual([TX]);
  });

  it("has California in the committed figures, adding up to the IRS's own totals", () => {
    const found = movesAt(CA)!;
    const last = found.moves.years.find((y) => y.year === 2024)!;
    // "CA Total Migration-US" in stateinflow2324.csv and stateoutflow2324.csv.
    expect([last.in.people, last.out.people]).toEqual([364_865, 556_782]);
    expect(found.moves.years[0]!.year).toBe(1991);
    expect(movesAt("switzerland")).toBeNull();
  });
});

describe("the assistant", () => {
  const tools = (id: string) => governmentTools(governmentOf(id)!).map((t) => t.function.name);

  it("answers from the figures where a place has them, and not elsewhere", () => {
    expect(tools("california")).toContain("who_moves");
    expect(tools("zurich")).not.toContain("who_moves");
    const result = runGovernmentTool("who_moves", {}, "en", "", governmentOf("california")!);
    const sources = result!.sources ?? [];
    const text = sources.map((s) => s.text).join(" ");
    expect(text).toContain("364,865 people arrived and 556,782 left");
    expect(sources[0]?.href).toBe("/government/california/who-moves");
    expect(sources.every((s) => s.text.length <= 1200)).toBe(true);
  });
});
