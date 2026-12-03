import { describe, expect, it } from "vitest";
import type { PlaceSeries } from "@/lib/statistics/read";
import { approxBytes, trim } from "../explore-cache";

const series = (places: number, years: number): PlaceSeries[] =>
  Array.from({ length: places }, (_, i) => ({
    jurisdictionId: `j${i}`,
    code: `c${i}`,
    name: `Commune ${i}`,
    slugPath: null,
    points: Array.from({ length: years }, (_, y) => ({ year: 2000 + y, value: y })),
    source: { key: "s", url: null, retrievedAt: "2026-01-01", publisher: "BFS", page: "p" },
  })) as unknown as PlaceSeries[];

describe("the explorer's cache bounds", () => {
  it("weighs a series by its points", () => {
    expect(approxBytes(series(1000, 20))).toBeGreaterThan(approxBytes(series(1000, 1)));
    expect(approxBytes([])).toBe(0);
  });

  it("drops the oldest while either bound is over, never the entry just added", () => {
    const m = new Map<string, { bytes: number }>();
    for (let i = 0; i < 10; i++) m.set(`k${i}`, { bytes: 10 });
    trim(m, "k9", 100, 35);
    expect([...m.keys()]).toEqual(["k7", "k8", "k9"]);
    trim(m, "k9", 2, 1e9);
    expect([...m.keys()]).toEqual(["k8", "k9"]);
    const single = new Map([["big", { bytes: 1e9 }]]);
    trim(single, "big", 1, 10);
    expect(single.size).toBe(1);
  });
});
