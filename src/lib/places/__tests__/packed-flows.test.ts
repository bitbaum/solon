import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { packFlows, packedFlowsAdapter, packedFlowsText } from "../adapters/packed-flows";
import { importBatchSchema } from "../importer/batch";
import { checkBatch } from "../importer/validate";
import { register } from "./fixtures/testland/batch";
import { withTestland } from "./fixtures/testland/config";

const config = withTestland(placesConfig);
const SOURCE = "testland-moves";
const source = config.sources.find((s) => s.key === SOURCE)!;
const pack = config.packs.find((p) => p.key === "testland");

const MOVES = [
  { measure: "people", from: "T110", to: "T120", year: 2024, value: 40 },
  { measure: "people", from: "T120", to: "T110", year: 2024, value: 25 },
  { measure: "people", from: "T110", to: "T120", year: 2025, value: 44 },
  { measure: "income", from: "T110", to: "T120", year: 2025, value: -3000 },
];
const NAMES = new Map([
  ["T110", "Northshire"],
  ["T120", "Southshire"],
]);

function mapped(file: unknown) {
  const skipped: string[] = [];
  const batch = importBatchSchema.parse(
    packedFlowsAdapter.map(packedFlowsAdapter.schema.parse(file), {
      source,
      pack,
      options: packedFlowsAdapter.options!.parse(source.options),
      retrieval: { url: null, validFrom: null },
      skip: (row) => skipped.push(row),
    }),
  );
  return { batch, skipped };
}

describe("flows packed a pair a line", () => {
  const file = packFlows(["people", "income"], MOVES, NAMES);

  it("packs counted moves by pair, a value per year, null where none is stated", () => {
    expect(file).toEqual({
      years: [2024, 2025],
      measures: ["people", "income"],
      places: [
        ["T110", "Northshire"],
        ["T120", "Southshire"],
      ],
      pairs: [
        [0, 1, [40, 44], [null, -3000]],
        [1, 0, [25, null], [null, null]],
      ],
    });
    expect(JSON.parse(packedFlowsText(file))).toEqual(file);
    expect(packedFlowsText(file).split("\n")).toHaveLength(8);
    expect(() => packFlows(["people"], MOVES, NAMES)).toThrow(/income/);
  });

  it("maps them to flows over the pack's own year, an amount with its currency", () => {
    const { batch } = mapped(file);
    expect(batch.jurisdictions).toEqual([]);
    expect(batch.flows).toHaveLength(4);
    expect(batch.flows[0]).toEqual({
      from: register("T110"),
      to: register("T120"),
      metricKey: "test.moved.people",
      validFrom: "2024-04-01",
      validTo: "2025-04-01",
      value: 40,
      currency: null,
      quality: "normal",
      publisherFlag: null,
    });
    expect(batch.flows.find((f) => f.metricKey === "test.moved.income")).toMatchObject({
      value: -3000,
      currency: "XTS",
      validFrom: "2025-04-01",
    });
    expect(checkBatch(batch, config, SOURCE).problems).toEqual([]);
  });

  it("refuses a file whose lists do not fit, or that counts what the source does not name", () => {
    expect(
      packedFlowsAdapter.schema.safeParse({ ...file, pairs: [[0, 1, [40], [null, 1]]] }).success,
    ).toBe(false);
    expect(
      packedFlowsAdapter.schema.safeParse({ ...file, pairs: [[0, 2, [1, 2], [1, 2]]] }).success,
    ).toBe(false);
    expect(() => mapped({ ...file, measures: ["people", "cattle"] })).toThrow(/cattle/);
  });
});

describe("checkBatch on flows", () => {
  const flow = (more: object = {}) => ({
    from: register("T110"),
    to: register("T120"),
    metricKey: "test.moved.people",
    validFrom: "2025-04-01",
    validTo: "2026-04-01",
    value: 44,
    ...more,
  });
  const check = (flows: object[], facts: object[] = []) =>
    checkBatch(
      importBatchSchema.parse({ pack: "testland", jurisdictions: [], flows, facts }),
      config,
      SOURCE,
    );

  it("refuses a flow twice, to itself, of a foreign scheme, or of a metric that is no flow", () => {
    expect(
      check([
        flow(),
        flow(),
        flow({ to: register("T110") }),
        flow({ from: { scheme: "ch_bfs", value: "261" } }),
        flow({ metricKey: "test.multiplier" }),
        flow({ metricKey: "test.unknown", validFrom: "2024-04-01", validTo: null }),
      ]).problems,
    ).toEqual([
      "flow testland_register:T110 > testland_register:T120 test.moved.people 2025-04-01 appears twice",
      "flow testland_register:T110 > testland_register:T110 test.moved.people 2025-04-01: a flow runs between two places",
      `flow ch_bfs:261 > testland_register:T120 test.moved.people 2025-04-01: scheme "ch_bfs" is not one of pack "testland"'s schemes`,
      'flow testland_register:T110 > testland_register:T120 test.multiplier 2025-04-01: "test.multiplier" is a figure of one place, not a flow',
      'flow testland_register:T110 > testland_register:T120 test.unknown 2024-04-01: metric "test.unknown" is not in the catalog',
    ]);
  });

  it("wants a currency on an amount and none on a count, and quarantines what is implausible", () => {
    const result = check([
      flow({ metricKey: "test.moved.income" }),
      flow({ currency: "XTS", validFrom: "2024-04-01", validTo: null }),
      flow({
        metricKey: "test.moved.income",
        currency: "QQQ",
        validFrom: "2023-04-01",
        validTo: null,
      }),
      flow({ value: 2_000_000, validFrom: "2022-04-01", validTo: null }),
    ]);
    expect(result.problems).toEqual([
      expect.stringContaining("an amount of money needs its currency"),
      expect.stringContaining("is not an amount of money, yet has a currency"),
      expect.stringContaining('"QQQ" is not an ISO 4217 currency'),
    ]);
    expect(result.quarantinedFlows.map((q) => q.reason)).toEqual([
      expect.stringContaining("outside the plausible band"),
    ]);
    expect(result.batch.flows).toEqual([]);
  });

  it("refuses a fact counted in a flow's metric", () => {
    const fact = {
      jurisdiction: register("T110"),
      metricKey: "test.moved.people",
      validFrom: "2025-04-01",
      value: 3,
    };
    expect(check([], [fact]).problems).toEqual([
      expect.stringContaining("counts what moves between two places"),
    ]);
  });
});

describe("the registry's packed files", () => {
  it("every source read by this adapter has options it accepts and metrics that are flows", () => {
    const sources = placesConfig.sources.filter((s) => s.adapter === packedFlowsAdapter.key);
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      const options = packedFlowsAdapter.options!.parse(s.options);
      for (const measure of Object.values(options.measures)) {
        const metric = placesConfig.metrics.find((m) => m.key === measure.metric);
        expect(metric?.flow, `${s.key} ${measure.metric}`).toBeDefined();
        expect(metric!.unit === "currency", `${s.key} ${measure.metric}`).toBe(
          measure.currency !== undefined,
        );
      }
    }
  });
});
