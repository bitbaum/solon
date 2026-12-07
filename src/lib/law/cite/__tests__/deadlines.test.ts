import { describe, expect, it } from "vitest";
import { ACT_ALIASES, aliasesFor } from "../aliases";
import {
  COMPUTATION_RULES,
  CURATED_DEADLINES,
  deadlineTableProblems,
  deadlinesFor,
} from "../deadlines";

describe("curated deadlines table", () => {
  it("is sound: ids unique, periods ISO 8601 matching their unit, anchors, known computation rules", () => {
    expect(deadlineTableProblems()).toEqual([]);
  });

  it("catches a broken row", () => {
    const row = { ...CURATED_DEADLINES[0]!, period: "P10W" };
    expect(deadlineTableProblems([row, row])).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/duplicate id/),
        expect.stringMatching(/P10W/),
      ]),
    );
  });

  it("names only acts the alias table resolves", () => {
    for (const d of CURATED_DEADLINES) {
      expect(ACT_ALIASES.some((a) => a.authority === d.authority && a.number === d.sr)).toBe(true);
    }
    for (const r of COMPUTATION_RULES)
      for (const s of r.sources)
        expect(ACT_ALIASES.some((a) => a.authority === s.authority && a.number === s.sr)).toBe(
          true,
        );
  });

  it("keeps ZPO court holidays off summary proceedings and SchKG and OR periods", () => {
    const by = (id: string) => CURATED_DEADLINES.find((d) => d.id === id)!;
    expect(by("ch-zpo-311-1-berufung").computation.courtHolidays).toBe(true);
    expect(by("ch-zpo-321-2-beschwerde-summarisch").computation.courtHolidays).toBe(false);
    expect(by("ch-zpo-314-1-berufung-summarisch").computation.courtHolidays).toBe(false);
    expect(by("ch-schkg-74-1-rechtsvorschlag").computation).toMatchObject({
      courtHolidays: false,
      computationRef: "SchKG 31, 56",
    });
    for (const d of CURATED_DEADLINES.filter((x) => x.sr === "220"))
      expect(d.computation.courtHolidays).toBe(false);
  });

  it("finds an article's deadlines, narrowed by paragraph", () => {
    expect(deadlinesFor("ch", "272", "art_321").map((d) => d.period)).toEqual([
      "P30D",
      "P10D",
      "P10D",
    ]);
    expect(deadlinesFor("ch", "272", "art_321", "2").map((d) => d.period)).toEqual([
      "P10D",
      "P10D",
    ]);
    expect(deadlinesFor("ch", "220", "art_127", "1")).toHaveLength(1);
    expect(deadlinesFor("li", "272", "art_321")).toEqual([]);
    expect(deadlinesFor("ch", null, "art_321")).toEqual([]);
  });
});

describe("alias table", () => {
  it("resolves German, French and Italian forms, and knows what is ambiguous", () => {
    expect(aliasesFor("OR").map((a) => a.number)).toEqual(["220"]);
    expect(aliasesFor("co")[0]!.number).toBe("220");
    expect(aliasesFor("Cst.")[0]!.number).toBe("101");
    expect(aliasesFor("ZPO").map((a) => `${a.jurisdiction} ${a.number}`)).toEqual([
      "CH 272",
      "LI 271.0",
    ]);
    expect(aliasesFor("ZPO", "LI").map((a) => a.number)).toEqual(["271.0"]);
    expect(aliasesFor("PGR", "CH")).toEqual([]);
  });

  it("has no abbreviation twice within one jurisdiction", () => {
    for (const j of ["CH", "LI"] as const) {
      const all = ACT_ALIASES.filter((a) => a.jurisdiction === j).flatMap((a) =>
        a.abbreviations.map((x) => x.toLowerCase()),
      );
      expect(new Set(all).size).toBe(all.length);
    }
  });
});
