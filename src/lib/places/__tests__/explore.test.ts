import { describe, expect, it } from "vitest";
import {
  EXPLORE_COLUMNS,
  FEDERAL_VOTES,
  axisPosition,
  axisTicks,
  columnOf,
  correlation,
  exploreRows,
  seriesKey,
  sortRows,
} from "@/lib/places/explore";
import type { PlaceSeries } from "@/lib/statistics/read";

const series = (id: string, name: string, points: [number, number][]): PlaceSeries => ({
  jurisdictionId: id,
  code: id,
  name,
  slugPath: `switzerland/${name.toLowerCase()}`,
  points: points.map(([year, value]) => ({ year, value, quality: "normal" })),
  source: { key: "s", url: null, retrievedAt: "2026-11-26", publisher: "FSO", page: "" },
});

const loaded = new Map<string, PlaceSeries[]>([
  [
    "population.residents",
    [
      series("261", "Zürich", [
        [2020, 400_000],
        [2025, 440_000],
      ]),
      series("1", "Aeugst", [
        [2020, 2000],
        [2025, 1900],
      ]),
      series("9", "Newtown", [[2025, 500]]),
    ],
  ],
  [
    "population.foreign_share",
    [series("261", "Zürich", [[2025, 0.34]]), series("1", "Aeugst", [[2025, 0.18]])],
  ],
]);

describe("exploreRows", () => {
  const rows = exploreRows(loaded);
  const of = (code: string) => rows.find((r) => r.code === code)!;

  it("reads the newest value, a ratio in per cent", () => {
    expect(of("261").values.population).toBe(440_000);
    expect(of("261").values.foreign).toBeCloseTo(34);
  });

  it("computes the change since 2020 in per cent", () => {
    expect(of("261").values.growth).toBeCloseTo(10);
    expect(of("1").values.growth).toBeCloseTo(-5);
  });

  it("leaves out a change a place has no 2020 figure for, and figures it lacks", () => {
    expect(of("9").values.growth).toBeUndefined();
    expect(of("9").values.foreign).toBeUndefined();
    expect(of("9").values.population).toBe(500);
  });
});

describe("sortRows", () => {
  const rows = exploreRows(loaded);
  it("orders by a column, places without it last", () => {
    expect(sortRows(rows, "foreign", "desc", "en").map((r) => r.code)).toEqual(["261", "1", "9"]);
    expect(sortRows(rows, "foreign", "asc", "en").map((r) => r.code)).toEqual(["1", "261", "9"]);
  });
});

describe("columnOf", () => {
  it("falls back for an unknown key", () => {
    expect(columnOf("nope", "growth").key).toBe("growth");
    expect(columnOf("aged65", "growth").key).toBe("aged65");
    expect(EXPLORE_COLUMNS.every((c) => columnOf(c.key, "population") === c)).toBe(true);
  });
});

describe("vote columns", () => {
  const counted = FEDERAL_VOTES.find((v) => v.counted)!;
  const upcoming = FEDERAL_VOTES.find((v) => !v.counted);

  it("reads a counted vote from the address, its results under their own key", () => {
    const column = columnOf(`vote-${counted.id}`, "population");
    expect(column.variant).toBe(counted.id);
    expect(column.percent).toBe(true);
    const rows = exploreRows(
      new Map([[seriesKey(column), [series("261", "Zürich", [[2024, 0.38]])]]]),
      [column],
    );
    expect(rows[0]!.values[column.key]).toBeCloseTo(38);
  });

  it("falls back for a vote not yet counted or unknown", () => {
    if (upcoming) expect(columnOf(`vote-${upcoming.id}`, "growth").key).toBe("growth");
    expect(columnOf("vote-1", "growth").key).toBe("growth");
  });
});

describe("axes", () => {
  it("places values on a log axis by magnitude", () => {
    expect(axisPosition(100, 10, 1000, true)).toBeCloseTo(50);
    expect(axisPosition(550, 100, 1000, false)).toBeCloseTo(50);
  });
  it("labels a log axis with powers of ten, a linear one with round steps", () => {
    expect(axisTicks(40, 440_000, true)).toEqual([100, 1000, 10_000, 100_000]);
    expect(axisTicks(0, 50, false)).toEqual([0, 10, 20, 30, 40, 50]);
  });
});

describe("correlation", () => {
  it("is 1 for figures that rise together, null with too few places", () => {
    const rows = [1, 2, 3, 4].map((v) => ({
      jurisdictionId: `${v}`,
      code: `${v}`,
      name: `${v}`,
      slugPath: null,
      values: { a: v, b: v * 2 + 1 },
      year: 2025,
    }));
    expect(correlation(rows, "a", "b")).toBeCloseTo(1);
    expect(correlation(rows.slice(0, 2), "a", "b")).toBeNull();
  });
});
