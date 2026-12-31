import { describe, expect, it } from "vitest";
import { defineRateTable } from "@/lib/money";
import type { FlowMeasure } from "../flows";
import { chosen, latestYear, measureIn, partnersIn } from "../moves-view";

const RATES = defineRateTable({
  base: "XBA",
  generatedOn: "2026-01-01",
  sources: [
    {
      key: "made-up",
      publisher: "Nobody",
      dataset: "Made up for this test",
      url: "https://rates.testland.invalid/",
      licence: "CC0-1.0",
      read: "2026-01-01",
    },
  ],
  rates: {
    XTS: { "2023": { perBase: 2, source: "made-up" }, "2024": { perBase: 4, source: "made-up" } },
  },
});

const people: FlowMeasure = {
  kind: "people",
  metric: "test.moved.people",
  currency: null,
  earnedBefore: 0,
  periods: [
    { from: "2024-01-01", year: 2024, in: 25, out: 50 },
    { from: "2025-01-01", year: 2025, in: 30, out: null },
  ],
};
const income: FlowMeasure = {
  kind: "income",
  metric: "test.moved.income",
  currency: "XTS",
  earnedBefore: 1,
  periods: [
    { from: "2024-01-01", year: 2024, in: 400, out: 900 },
    { from: "2025-01-01", year: 2025, in: 800, out: null },
  ],
};

describe("a place's flows as its moves page shows them", () => {
  it("leaves a count as it is", () => {
    expect(measureIn(people, "XBA", RATES)).toEqual({
      kind: "people",
      currency: null,
      converted: false,
      years: [
        { year: 2024, in: 25, out: 50 },
        { year: 2025, in: 30, out: null },
      ],
    });
  });

  it("converts an amount at the rate of the year it was earned in", () => {
    const shown = measureIn(income, "XBA", RATES);
    expect(shown).toMatchObject({ currency: "XBA", converted: true });
    // Counted under 2024, earned in 2023 at 2 to the base; under 2025, earned in 2024 at 4.
    expect(shown.years).toEqual([
      { year: 2024, in: 200, out: 450 },
      { year: 2025, in: 200, out: null },
    ]);
  });

  it("keeps the source's currency where one year has no rate, so a chart never mixes two", () => {
    const longer = {
      ...income,
      periods: [{ from: "2023-01-01", year: 2023, in: 1, out: 1 }, ...income.periods],
    };
    expect(measureIn(longer, "XBA", RATES)).toMatchObject({ currency: "XTS", converted: false });
    expect(measureIn(income, "XTS", RATES)).toMatchObject({ currency: "XTS", converted: false });
  });

  it("gives the partners of a year in the currency their measure is shown in, with their own page", () => {
    const flows = { measures: [people, income] };
    const shown = flows.measures.map((m) => measureIn(m, "XBA", RATES));
    const partners = partnersIn(
      [
        {
          id: "a",
          name: "Southshire",
          path: "testland/southshire",
          values: { people: { in: 25, out: 40 }, income: { in: 400, out: null } },
        },
        { id: "b", name: "Nowhere", path: null, values: { people: { in: null, out: 10 } } },
      ],
      flows,
      shown,
      2024,
      RATES,
    );
    expect(partners).toEqual([
      {
        id: "a",
        name: "Southshire",
        href: "/places/moves/testland/southshire",
        values: { people: { in: 25, out: 40 }, income: { in: 200, out: null } },
      },
      { id: "b", name: "Nowhere", href: null, values: { people: { in: null, out: 10 } } },
    ]);
  });

  it("opens on what the address asks for where the place holds it, else the latest year stated both ways", () => {
    const shown = [people, income].map((m) => measureIn(m, "XBA", RATES));
    expect(latestYear(shown[0]!)).toBe(2024);
    expect(chosen(shown, {})).toEqual({ kind: "people", year: 2024 });
    expect(chosen(shown, { count: "income", year: "2025" })).toEqual({
      kind: "income",
      year: 2025,
    });
    expect(chosen(shown, { count: "firms", year: "1066" })).toEqual({ kind: "people", year: 2024 });
    expect(chosen([], {})).toBeNull();
  });
});
