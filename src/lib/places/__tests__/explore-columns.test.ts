import { describe, expect, it } from "vitest";
import {
  FIGURE_COLUMNS,
  PARTY_COLUMNS,
  TABLE_COLUMNS,
  columnOf,
  seriesKey,
  voteOf,
} from "../explore";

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
