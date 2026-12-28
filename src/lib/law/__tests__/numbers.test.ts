import { describe, expect, it } from "vitest";
import {
  growthOf,
  linkBetween,
  measuredAuthorities,
  median,
  pagesOf,
  placeNumbers,
  withPopulation,
  type MeasuredAct,
} from "../numbers";

const act = (id: string, characters: number, over: Partial<MeasuredAct> = {}): MeasuredAct => ({
  id,
  kind: "statute",
  characters,
  year: null,
  ...over,
});

describe("placeNumbers", () => {
  it("counts treaties apart from the place's own law", () => {
    const n = placeNumbers("li", [
      act("a", 1800),
      act("b", 5400, { kind: "ordinance" }),
      act("t", 90_000, { kind: "treaty" }),
    ]);
    expect(n).toMatchObject({ acts: 2, characters: 7200, medianCharacters: 3600 });
    expect(n.agreed).toEqual({ acts: 1, characters: 90_000 });
    expect(n.longest.map((a) => a.id)).toEqual(["b", "a"]);
    expect(n.kinds.map((k) => k.kind)).toEqual(["ordinance", "statute"]);
  });

  it("says how much of the text the longest tenth holds", () => {
    const acts = Array.from({ length: 20 }, (_, i) => act(String(i), i < 2 ? 900 : 100));
    expect(placeNumbers("zh", acts).longestTenthShare).toBe(0.5);
  });

  it("groups by decade only the acts whose number gives a year", () => {
    const n = placeNumbers("li", [
      act("a", 1, { year: 1921 }),
      act("b", 1, { year: 1929 }),
      act("c", 1, { year: 2020 }),
      act("d", 1),
    ]);
    expect(n.decades).toEqual([
      { decade: 1920, acts: 2 },
      { decade: 2020, acts: 1 },
    ]);
  });

  it("holds for a place with no law", () => {
    expect(placeNumbers("x", [])).toMatchObject({ acts: 0, longestTenthShare: 0 });
  });
});

describe("linkBetween", () => {
  const line = Array.from({ length: 26 }, (_, i) => ({ x: i, y: i * i }));

  it("reads places in the same order as a link, whichever way it runs", () => {
    expect(linkBetween(line)).toMatchObject({ rho: 1, reading: "more" });
    expect(linkBetween(line.map((p) => ({ x: p.x, y: -p.y })))).toMatchObject({
      rho: -1,
      reading: "less",
    });
  });

  it("says there is none when the order tells nothing", () => {
    const mixed = line.map((p, i) => ({ x: p.x, y: (i * 7) % 26 }));
    expect(linkBetween(mixed)!.reading).toBe("none");
  });

  it("is not decided by one giant place", () => {
    const mixed = line.map((p, i) => ({ x: p.x, y: (i * 7) % 26 }));
    mixed[25] = { x: 10_000, y: 10_000 };
    expect(linkBetween(mixed)!.reading).toBe("none");
  });

  it("says nothing of a handful of places, or of a measure that never changes", () => {
    expect(linkBetween(line.slice(0, 5))).toBeNull();
    expect(linkBetween(line.map((p) => ({ x: p.x, y: 1 })))).toBeNull();
  });
});

describe("withPopulation", () => {
  it("joins people by place, and a place with none keeps its law", () => {
    const place = (authority: string, jurisdictionId: string | null) => ({
      ...placeNumbers(authority, [act("a", 1800)]),
      level: "region" as const,
      jurisdictionId,
    });
    const series = (jurisdictionId: string, points: [number, number][]) => ({
      jurisdictionId,
      code: jurisdictionId,
      name: jurisdictionId,
      slugPath: null,
      points: points.map(([year, value]) => ({ year, value, quality: "normal" as const })),
      source: { key: "s", url: null, retrievedAt: "2026-12-28", publisher: "p", page: "p" },
    });
    const [zh, ur] = withPopulation(
      [place("zh", "j1"), place("ur", null)],
      new Map([
        [
          "population.on_1_january",
          [
            series("j1", [
              [2015, 100],
              [2025, 120],
            ]),
          ],
        ],
      ]),
    );
    expect(zh!.population).toEqual({ value: 120, year: 2025 });
    expect(zh!.growth).toBeCloseTo(0.2);
    expect(zh).not.toHaveProperty("jurisdictionId");
    expect(ur).toMatchObject({ acts: 1, population: null, growth: null });
  });
});

describe("the measures", () => {
  it("a page is 1,800 characters, and a short text is still a page", () => {
    expect([pagesOf(0), pagesOf(40), pagesOf(18_000)]).toEqual([0, 1, 10]);
    expect(median([5, 1, 3])).toBe(3);
  });

  it("change in population needs both years", () => {
    const at = (year: number, value: number) => ({ year, value, quality: "normal" as const });
    expect(growthOf([at(2015, 100), at(2020, 105), at(2025, 110)])).toBeCloseTo(0.1);
    expect(growthOf([at(2016, 100), at(2025, 110)])).toBeNull();
    expect(growthOf([])).toBeNull();
  });

  it("covers Liechtenstein, Switzerland, every canton and the communes held", () => {
    const keys = measuredAuthorities();
    expect(keys).toEqual(
      expect.arrayContaining(["li", "ch", "zh", "zg", "ti", "bfs261", "li7001"]),
    );
    expect(keys).not.toContain("de");
    expect(keys).not.toContain("intercantonal");
  });
});
