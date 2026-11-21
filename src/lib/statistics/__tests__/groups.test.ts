import { describe, expect, it } from "vitest";
import { groupOf, membersOf } from "@/lib/config/world/groups";
import { groupLine } from "../groups";
import type { PlaceSeries } from "../read";

const series = (code: string, values: [number, number][]): PlaceSeries => ({
  jurisdictionId: code,
  code,
  name: code,
  slugPath: null,
  points: values.map(([year, value]) => ({ year, value, quality: "normal" as const })),
  source: { key: "wdi", url: null, retrievedAt: "2026-11-21", publisher: "P", page: "https://x" },
});

describe("a place beside its World Bank group", () => {
  it("knows the Bank's groups", () => {
    expect(groupOf("CH", "region")).toBe("ECS");
    expect(groupOf("CH", "income")).toBe("HIC");
    expect(membersOf("region", "ECS")).toEqual(expect.arrayContaining(["CH", "FI", "DE"]));
    expect(groupOf("XX", "region")).toBeNull();
  });

  it("draws the median of the group's figures each year, never from fewer than three", () => {
    const all = [
      series("CH", [
        [2020, 0.1],
        [2021, 0.1],
      ]),
      series("FI", [
        [2020, 0.2],
        [2021, 0.3],
      ]),
      series("DE", [[2020, 0.9]]),
      series("LB", [
        [2020, 0.5],
        [2021, 0.5],
      ]),
    ];
    const line = groupLine({ unit: "ratio" }, all, "CH", "region")!;
    expect(line.id).toBe("ECS");
    expect(line.members).toEqual(["CH", "FI", "DE"]);
    // 2020: CH, FI, DE → median 0.2 → 20 %; 2021 has only two figures in the group.
    expect(line.points).toEqual([{ year: 2020, value: 20, count: 3 }]);
  });
});
