import { describe, expect, it } from "vitest";
import type { Metric } from "@/lib/config/places/schema";
import { buildBrief } from "../brief";
import { labelledPoints } from "../compare";
import { dataRows } from "../data-export";
import { farFromOthers } from "../place-summary";
import {
  byCode,
  digitsFor,
  keepPoints,
  nearestPlaces,
  pointSource,
  sourcesOf,
  withinYears,
  type ComparisonRow,
} from "../present";
import type { FigureOrigin, PlaceSeries } from "../read";
import { screenSeries } from "../sanity";
import { MAX_PLACES, viewSpecSchema } from "../views";

const origin = (publisher: string): FigureOrigin => ({
  key: publisher,
  url: null,
  retrievedAt: "2026-11-10",
  publisher,
  page: `https://example.org/${publisher}`,
});
const oecd = origin("oecd");
const office = origin("office");

const series = (
  code: string,
  name: string,
  points: [number, number, FigureOrigin?][],
): PlaceSeries => ({
  jurisdictionId: code,
  code,
  name,
  slugPath: null,
  points: points.map(([year, value, source]) => ({
    year,
    value,
    quality: "normal",
    ...(source ? { source } : {}),
  })),
  source: oecd,
});
const metric = {
  key: "tax.revenue",
  unit: "ratio",
  label: { en: "Tax revenue" },
  statistic: {
    definition: { en: "Taxes." },
    series: { publisher: "oecd", code: "T", url: "https://example.org" },
  },
} as unknown as Metric;

describe("where each year was read", () => {
  const mixed = series("LI", "Liechtenstein", [
    [2019, 0.2, office],
    [2020, 0.21, office],
    [2021, 0.22],
  ]);

  it("credits an older year to its own publisher, in a download too", () => {
    const rows = dataRows(metric, [mixed], { from: null, to: null });
    expect(rows.map((r) => r.publisher)).toEqual(["office", "office", "oecd"]);
    expect(rows[0]!.source).toBe(office.page);
    expect(sourcesOf(mixed)).toEqual([
      { source: oecd, years: [2021] },
      { source: office, years: [2019, 2020] },
    ]);
  });

  it("keeps the credit right when the latest year is cut off or held back", () => {
    const [cut] = withinYears([mixed], { from: null, to: 2020 });
    expect(cut!.source).toBe(office);
    expect(cut!.points.map((p) => pointSource(cut!, p))).toEqual([office, office]);
    const held = screenSeries({ min: 0, max: 1 }, [
      { ...mixed, points: [...mixed.points, { year: 2022, value: 9, quality: "normal" }] },
    ]);
    expect(held.series[0]!.source).toBe(oecd);
    const middle = keepPoints(mixed, (p) => p.year !== 2020);
    expect(middle.points.map((p) => pointSource(middle, p).key)).toEqual(["office", "oecd"]);
  });

  it("leaves out a place with nothing in the years asked for", () => {
    expect(withinYears([mixed], { from: 2030, to: null })).toEqual([]);
  });
});

describe("decimals", () => {
  const all = (values: number[]) => values.map((v, i) => series(`P${i}`, `P${i}`, [[2024, v]]));
  it("writes whole and large numbers without any, small ones with two", () => {
    expect(digitsFor({ unit: "count" }, all([8_962_258, 1.5]))).toBe(0);
    expect(digitsFor({ unit: "none" }, all([41_285.3, 30_528.7]))).toBe(0);
    expect(digitsFor({ unit: "per_100k" }, all([0.59, 3.2, 12.1]))).toBe(2);
    expect(digitsFor({ unit: "ratio" }, all([0.271, 0.3415, 0.4]))).toBe(1);
  });
});

describe("a figure far from every other place", () => {
  // The published ends and quartiles of three measures, as the site held them on 2026-12-24.
  it("catches Switzerland's 2.2 % on health, whose nearest neighbour is at 4.7 %", () => {
    const health = [2.2, 4.7, 5, 5.7, 5.7, 6.4, 6.8, 7.2, 8, 8, 9, 9, 9.5];
    expect(farFromOthers(2.2, health)).toBe(true);
    expect(farFromOthers(9.5, health)).toBe(false);
    expect(farFromOthers(6.8, health)).toBe(false);
  });
  it("leaves an ordinary first or last place alone", () => {
    // Defence: Estonia first at 3.7, Poland next at 2.9.
    expect(farFromOthers(3.7, [0.1, 0.2, 0.5, 1, 1, 1.3, 1.5, 1.9, 1.9, 2.7, 2.9, 3.7])).toBe(
      false,
    );
  });
  it("says nothing of a handful of places", () => {
    expect(farFromOthers(1, [1, 50, 51])).toBe(false);
  });
});

describe("a citation names one fact in every language", () => {
  const brief = (shown: PlaceSeries[], locale: string) =>
    buildBrief(
      { metric, shown, years: { from: null, to: null }, events: [], sanity: [], thisYear: 2026 },
      locale,
    ).map((f) => [f.id, f.href]);
  it("numbers the places by code, however the page sorted their names", () => {
    const de = series("DE", "Deutschland", [
      [2024, 0.4],
      [2025, 0.41],
    ]);
    const at = series("AT", "Österreich", [
      [2024, 0.43],
      [2025, 0.42],
    ]);
    expect(brief([de, at], "de")).toEqual(brief([at, de], "en"));
    expect(byCode([de, at]).map((s) => s.code)).toEqual(["AT", "DE"]);
  });
});

describe("what a page of 200 places draws", () => {
  const row = (code: string, before: number, focal = false): ComparisonRow => ({
    code,
    name: code,
    focal,
    before: { year: 2010, value: before },
    at: null,
    later: null,
    change: null,
  });
  it("sets beside an event's place the ones closest to it before the change", () => {
    const rows = [row("CH", 20, true), row("AA", 90), row("BB", 21), row("CC", 18), row("DD", 40)];
    expect(nearestPlaces(rows, 2)).toEqual(["BB", "CC"]);
  });
  it("names no two points whose names would cover each other, and always the chosen one", () => {
    const heap = Array.from({ length: 60 }, (_, i) => ({
      code: `P${i}`,
      name: `Place number ${i}`,
      left: 50 + (i % 5) * 0.1,
      top: 50,
    }));
    const named = labelledPoints(
      [...heap, { code: "CH", name: "Switzerland", left: 50, top: 50 }],
      "CH",
    );
    expect([...named]).toEqual(["CH"]);
  });
  it("writes no name over another place's point", () => {
    const at = (code: string, left: number, top: number) => ({ code, name: "Bahamas", left, top });
    const named = labelledPoints([at("A", 20, 20), at("B", 23, 21), at("C", 40, 80)]);
    expect(named.has("A")).toBe(false);
    expect(named.has("C")).toBe(true);
  });
});

it("saves a view of every place a statistic has, and refuses more than any has", () => {
  const spec = (n: number) => ({
    version: 1,
    metric: "x",
    places: Array.from({ length: n }, (_, i) => `P${i}`),
    from: null,
    to: null,
    axis: null,
  });
  expect(viewSpecSchema.safeParse(spec(210)).success).toBe(true);
  expect(viewSpecSchema.safeParse(spec(MAX_PLACES + 1)).success).toBe(false);
});
