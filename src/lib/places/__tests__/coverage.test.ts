import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { coverageView, type CoverageInput } from "../coverage";
import { withTestland } from "./fixtures/testland/config";

const testland = withTestland(placesConfig);

const input = (overrides: Partial<CoverageInput> = {}): CoverageInput => ({
  config: testland,
  locale: "de",
  placeCounts: [
    { countryPack: "testland", levelKey: "realm", places: 1 },
    { countryPack: "testland", levelKey: "shire", places: 2 },
    { countryPack: "testland", levelKey: "parish", places: 5 },
  ],
  factCounts: [
    { countryPack: "testland", levelKey: "parish", metricKey: "test.multiplier", places: 3 },
    { countryPack: "testland", levelKey: "hamlet", metricKey: "test.multiplier", places: 1 },
  ],
  retrievals: [{ sourceKey: "testland-register", retrievedAt: new Date("2025-06-01T03:00:00Z") }],
  runs: [
    {
      sourceKey: "testland-register",
      status: "failed",
      startedAt: new Date("2025-07-01T03:00:00Z"),
    },
  ],
  ...overrides,
});

const pack = (packs: ReturnType<typeof coverageView>) => packs.find((p) => p.key === "testland")!;

describe("coverageView", () => {
  it("counts every level of the pack, empty ones included, in the reader's language", () => {
    const levels = pack(coverageView(input())).levels;
    expect(levels.map((l) => [l.name, l.places])).toEqual([
      ["Reich", 1],
      ["Grafschaft", 2],
      ["Gemeinde", 5],
      ["Weiler", 0],
      ["Zunft", 0],
    ]);
    expect(levels.find((l) => l.key === "hamlet")!.partial).toBe(true);
    expect(levels.find((l) => l.key === "guild")!.overlapping).toBe(true);
  });

  it("lists each fact the tax model reads, held or not, and facts it does not read", () => {
    const metrics = pack(coverageView(input())).metrics;
    const row = (level: string, metric: string) =>
      metrics.find((m) => m.levelName === level && m.metricLabel === metric);
    expect(row("Gemeinde", "Multiplier")).toMatchObject({ places: 3, of: 5, inTaxModel: true });
    expect(row("Reich", "Crown income tariff")).toMatchObject({
      places: 0,
      of: 1,
      inTaxModel: true,
    });
    expect(row("Weiler", "Multiplier")).toMatchObject({ places: 1, of: 0, inTaxModel: false });
    expect(metrics.filter((m) => m.inTaxModel)).toHaveLength(5);
  });

  it("dates each source by its latest retrieval and its latest real run", () => {
    expect(pack(coverageView(input())).sources).toEqual([
      expect.objectContaining({
        key: "testland-register",
        retrievedOn: "2025-06-01",
        lastRun: { status: "failed", on: "2025-07-01" },
      }),
      // The toll houses' count of moves: a source of the pack that has not been read here.
      expect.objectContaining({ key: "testland-moves", retrievedOn: null, lastRun: null }),
    ]);
    const never = pack(coverageView(input({ retrievals: [], runs: [] }))).sources[0]!;
    expect(never).toMatchObject({ retrievedOn: null, lastRun: null });
  });

  it("counts what a source read under a key it had before, until it reads again", () => {
    const config = {
      ...testland,
      sources: testland.sources.map((s) =>
        s.key === "testland-register" ? { ...s, formerKeys: ["testland-register-old"] } : s,
      ),
    };
    const old = {
      sourceKey: "testland-register-old",
      retrievedAt: new Date("2025-08-01T03:00:00Z"),
    };
    const sources = pack(coverageView(input({ config, retrievals: [old], runs: [] }))).sources;
    expect(sources[0]).toMatchObject({ retrievedOn: "2025-08-01", lastRun: null });
    const both = pack(
      coverageView(input({ config, retrievals: [old, ...input().retrievals], runs: [] })),
    ).sources[0]!;
    expect(both.retrievedOn).toBe("2025-08-01");
    // It read again under its current key: that reading is its date, wherever the rows come.
    const fresh = { sourceKey: "testland-register", retrievedAt: new Date("2025-09-01T03:00:00Z") };
    for (const retrievals of [
      [old, fresh],
      [fresh, old],
    ]) {
      expect(
        pack(coverageView(input({ config, retrievals, runs: [] }))).sources[0]!.retrievedOn,
      ).toBe("2025-09-01");
    }
  });
});
