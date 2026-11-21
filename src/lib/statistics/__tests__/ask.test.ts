import { describe, expect, it } from "vitest";
import type { Metric } from "@/lib/config/places/schema";
import { answerQuery, readQuery, scopeMembers } from "../ask";
import type { PlaceSeries } from "../read";

const keys = new Set(["economy.government.consumption"]);
const metric = { key: "economy.government.consumption", unit: "ratio" } as unknown as Metric;
const s = (code: string, value: number, year = 2024): PlaceSeries => ({
  jurisdictionId: code,
  code,
  name: code,
  slugPath: null,
  points: [{ year, value, quality: "normal" }],
  source: {
    key: "wdi",
    url: null,
    retrievedAt: "2026-11-21",
    publisher: "WB",
    page: `https://wb/${code}`,
  },
});

describe("a question across places", () => {
  it("reads only a query Solon can answer", () => {
    expect(
      readQuery(
        'Sure: {"metric":"economy.government.consumption","scope":"region:ECS","order":"highest","count":3}',
        keys,
      ),
    ).toEqual({
      metric: "economy.government.consumption",
      scope: { kind: "region", id: "ECS" },
      order: "highest",
      count: 3,
    });
    expect(readQuery('{"metric":null}', keys)).toBeNull();
    expect(readQuery('{"metric":"made.up"}', keys)).toBeNull();
    // A group the World Bank does not have is the world, not a guess.
    expect(
      readQuery('{"metric":"economy.government.consumption","scope":"region:XX","count":99}', keys),
    ).toMatchObject({ scope: { kind: "all" }, count: 10 });
  });

  it("answers from the figures: the places in scope, highest first, each with its source", () => {
    const all = [s("CH", 0.12), s("FI", 0.23), s("SE", 0.26, 2023), s("LB", 0.5)];
    const a = answerQuery(metric, all, {
      metric: metric.key,
      scope: { kind: "region", id: "ECS" },
      order: "highest",
      count: 2,
    });
    expect(a.rows.map((r) => [r.code, r.value, r.year, r.source])).toEqual([
      ["SE", 26, 2023, "https://wb/SE"],
      ["FI", 23, 2024, "https://wb/FI"],
    ]);
    expect(a.of).toBe(3);
    expect(a.view).toBe("/statistics/economy-government-consumption?p=SE&p=FI");
  });

  it("knows the European Union's members", () => {
    expect(scopeMembers({ kind: "eu" })).toEqual(expect.objectContaining({ size: 27 }));
    expect(scopeMembers({ kind: "eu" })!.has("CH")).toBe(false);
  });
});
