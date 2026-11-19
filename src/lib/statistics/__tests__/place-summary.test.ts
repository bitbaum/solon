import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { STATISTIC_THEMES, themeOf } from "@/lib/config/statistics/themes";
import { placeOptions, standingOf } from "../place-summary";
import { statisticMetrics } from "../present";
import type { PlaceSeries } from "../read";

const series = (code: string, name: string, points: [number, number][]): PlaceSeries => ({
  jurisdictionId: code,
  code,
  name,
  slugPath: null,
  points: points.map(([year, value]) => ({ year, value, quality: "normal" })),
  source: { key: "s", url: null, retrievedAt: "2026-01-01", publisher: "P", page: "https://p" },
});

const world = [
  series("CH", "Switzerland", [
    [2020, 0.1],
    [2023, 0.3],
  ]),
  series("DE", "Germany", [[2023, 0.5]]),
  series("FR", "France", [[2022, 0.3]]),
  series("IT", "Italy", [[2023, 0.1]]),
  series("XX", "Nowhere", []),
];

describe("where a place stands", () => {
  it("ranks the place's latest value among every place's latest value", () => {
    const s = standingOf({ unit: "ratio" }, world, "CH")!;
    expect(s.year).toBe(2023);
    expect(s.value).toBeCloseTo(30);
    // Germany is higher; France ties; Italy is lower.
    expect(s.rank).toBe(2);
    expect(s.of).toBe(4);
    expect(s.above).toBe(33);
  });

  it("gives equal values the same rank", () => {
    expect(standingOf({ unit: "ratio" }, world, "FR")!.rank).toBe(2);
  });

  it("puts the highest first and the lowest last", () => {
    expect(standingOf({ unit: "ratio" }, world, "DE")).toMatchObject({ rank: 1, above: 100 });
    expect(standingOf({ unit: "ratio" }, world, "IT")).toMatchObject({ rank: 4, above: 0 });
  });

  it("has no standing for a place without a figure", () => {
    expect(standingOf({ unit: "ratio" }, world, "XX")).toBeNull();
    expect(standingOf({ unit: "ratio" }, world, "ZZ")).toBeNull();
  });

  it("offers every place with a figure, by name", () => {
    expect(placeOptions([{ series: world }], "en").map((p) => p.code)).toEqual([
      "FR",
      "DE",
      "IT",
      "CH",
    ]);
  });
});

describe("statistic themes", () => {
  it("puts every statistic in exactly one theme", () => {
    for (const metric of statisticMetrics(placesConfig)) {
      const matching = STATISTIC_THEMES.filter((theme) =>
        theme.prefixes.some((p) => metric.key.startsWith(p)),
      );
      expect(matching.length, metric.key).toBeGreaterThanOrEqual(1);
      expect(themeOf(metric.key), metric.key).toBe(matching[0]);
    }
  });

  it("keeps the totals with the size of government, not with their parts", () => {
    expect(themeOf("budget.gg.expenditure.total")?.key).toBe("size");
    expect(themeOf("budget.gg.expenditure.gf07")?.key).toBe("spending");
    expect(themeOf("budget.gg.revenue.d5rec")?.key).toBe("revenue");
  });

  it("names every theme in every language Solon is written in", () => {
    for (const theme of STATISTIC_THEMES) {
      expect(Object.keys(theme.label).sort()).toEqual(["de", "en", "fr", "it", "ru"]);
    }
  });
});
