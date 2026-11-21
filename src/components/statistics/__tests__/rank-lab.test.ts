import { describe, expect, it } from "vitest";
import { labRows, rankOf, type LabSeries } from "../rank-lab";

const series: LabSeries[] = [
  {
    code: "A",
    name: "A",
    points: [
      [2022, 10, true],
      [2023, 30, false],
    ],
  },
  {
    code: "B",
    name: "B",
    points: [
      [2022, 20, true],
      [2023, 20, true],
    ],
  },
  { code: "C", name: "C", points: [[2021, 25, true]] },
];

describe("the rank, under the reader's rules", () => {
  it("as the page: each place's latest figure, highest first, ties sharing a rank", () => {
    const rows = labRows(series, { finalOnly: false, year: null });
    expect(rankOf(rows, "A", false)).toEqual({ rank: 1, of: 3 });
    expect(rankOf(rows, "B", false)).toEqual({ rank: 3, of: 3 });
    expect(rankOf([...rows, { code: "D", value: 20 }], "D", false)).toEqual({ rank: 3, of: 4 });
  });

  it("without estimates, a place falls back to its latest final figure", () => {
    const rows = labRows(series, { finalOnly: true, year: null });
    expect(rows.find((r) => r.code === "A")).toMatchObject({ value: 10, year: 2022 });
    expect(rankOf(rows, "A", false)).toEqual({ rank: 3, of: 3 });
  });

  it("in one year, a place with no figure that year drops out; lowest first turns it round", () => {
    const rows = labRows(series, { finalOnly: false, year: 2022 });
    expect(rows.map((r) => r.code)).toEqual(["A", "B"]);
    expect(rankOf(rows, "A", true)).toEqual({ rank: 1, of: 2 });
    expect(rankOf(rows, "C", false)).toBeNull();
  });
});
