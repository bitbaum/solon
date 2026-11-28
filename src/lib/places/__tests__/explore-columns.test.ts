import { describe, expect, it } from "vitest";
import {
  FIGURE_COLUMNS,
  PARTY_COLUMNS,
  TABLE_COLUMNS,
  columnOf,
  columnValue,
  seriesKey,
  voteOf,
} from "../explore";
import type { PlaceSeries } from "@/lib/statistics/read";
import { countAbove } from "../place-numbers";

describe("the explorer's columns", () => {
  it("keeps the table to the figures every commune has, and offers the rest to choose", () => {
    expect(TABLE_COLUMNS.map((c) => c.key)).toEqual(["population", "growth", "foreign", "aged65"]);
    expect(FIGURE_COLUMNS.map((c) => c.key)).toContain("jobs");
    expect(FIGURE_COLUMNS.map((c) => c.key)).toContain("housing");
    expect(PARTY_COLUMNS).toHaveLength(6);
  });

  it("reads a party's strength as a variant of one metric, not as a vote", () => {
    const svp = columnOf("party-svp", "population");
    expect(svp.variant).toBe("svp");
    expect(seriesKey(svp)).toBe(`${svp.metric}#svp`);
    expect(voteOf(svp)).toBeUndefined();
  });

  it("falls back for a key it does not know", () => {
    expect(columnOf("party-nobody", "population").key).toBe("population");
  });
});

describe("the explorer's figures, checked", () => {
  const seriesOf = (values: number[]): PlaceSeries =>
    ({
      points: values.map((value, i) => ({ year: 2018 + i, value, quality: "normal" })),
    }) as unknown as PlaceSeries;

  it("shows the last figure that passed where the newest is a publisher's zero", () => {
    const column = columnOf("population", "population");
    expect(columnValue(column, seriesOf([4100, 4150, 4180, 4200, 4230, 4260, 0]))).toBe(4260);
  });

  it("keeps a zero where nothing is an ordinary value", () => {
    const column = columnOf("housing", "population");
    expect(columnValue(column, seriesOf([10.99, 11.63, 9.2, 9.09, 9.3, 0]))).toBe(0);
  });
});

describe("a commune's rank among the communes", () => {
  it("counts the values above it in a list sorted highest first", () => {
    const sorted = [9, 7, 7, 5, 3];
    expect(countAbove(sorted, 9)).toBe(0);
    expect(countAbove(sorted, 7)).toBe(1);
    expect(countAbove(sorted, 5)).toBe(3);
    expect(countAbove(sorted, 1)).toBe(5);
    expect(countAbove([], 4)).toBe(0);
  });
});
