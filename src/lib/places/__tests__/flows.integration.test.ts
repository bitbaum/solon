/**
 * What moves between Testland's places, through the real importer into a real
 * database and back out through the read layer: nothing but the pack, its
 * toll houses' source and a packed file.
 *
 * Safe to rerun on the same database: each run states the same counts first.
 * Runs only with INTEGRATION=1 against a migrated database.
 */
import { describe, expect, it } from "vitest";
import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { movesPlaceOfPage, runWhoMoves } from "@/lib/assistant/moves";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { flows, jurisdictionIdentifiers } from "@/lib/db/places-schema";
import { packFlows, packedFlowsText, type CountedMove } from "../adapters/packed-flows";
import {
  flowPlaceNamed,
  flowPlacePaths,
  forgetFlows,
  hasFlows,
  latestPeriod,
  loadFlowPartners,
  loadPlaceFlows,
  netOf,
} from "../flows";
import { runImport } from "../importer/run";
import type { SnapshotStore } from "../importer/snapshots";
import { syncPlacesConfig } from "../sync-config";
import { encode, testlandBatch } from "./fixtures/testland/batch";
import { withTestland } from "./fixtures/testland/config";

const RUN = process.env.INTEGRATION === "1";
const testland = withTestland(placesConfig);

const snapshots: SnapshotStore = {
  put: async (sha) => `memory/${sha}`,
  get: async () => {
    throw new Error("not needed here");
  },
};

const NAMES = new Map([
  ["T110", "Northshire"],
  ["T120", "Southshire"],
  ["T111", "Millbrook"],
]);
/** Northshire's year: 40 and 10 left, 25 arrived; the year after, 44 left and 30 arrived. */
const MOVES: CountedMove[] = [
  { measure: "people", from: "T110", to: "T120", year: 2024, value: 40 },
  { measure: "people", from: "T110", to: "T111", year: 2024, value: 10 },
  { measure: "people", from: "T120", to: "T110", year: 2024, value: 25 },
  { measure: "people", from: "T110", to: "T120", year: 2025, value: 44 },
  { measure: "people", from: "T120", to: "T110", year: 2025, value: 30 },
  { measure: "income", from: "T110", to: "T120", year: 2025, value: 900_000 },
  { measure: "income", from: "T120", to: "T110", year: 2025, value: 400_000 },
];

const importMoves = (moves: readonly CountedMove[], dryRun = false) =>
  runImport(db, {
    config: testland,
    sourceKey: "testland-moves",
    retrieval: {
      bytes: new TextEncoder().encode(
        packedFlowsText(packFlows(["people", "income"], moves, NAMES)),
      ),
      url: "https://tolls.testland.invalid/moves.json",
      retrievedAt: new Date(),
    },
    snapshots,
    dryRun,
    gitSha: null,
  });

async function placeId(value: string): Promise<string> {
  const [row] = await db
    .select({ id: jurisdictionIdentifiers.jurisdictionId })
    .from(jurisdictionIdentifiers)
    .where(
      and(
        eq(jurisdictionIdentifiers.scheme, "testland_register"),
        eq(jurisdictionIdentifiers.value, value),
        isNull(jurisdictionIdentifiers.supersededAt),
      ),
    );
  if (!row) throw new Error(`no place ${value}`);
  return row.id;
}

const currentFlows = async (from: string) =>
  (
    await db
      .select({ n: sql<number>`count(*)::int` })
      .from(flows)
      .where(and(eq(flows.fromJurisdictionId, from), isNull(flows.supersededAt)))
  )[0]!.n;

describe.runIf(RUN)("Testland's moves, through the importer", () => {
  it("imports the places first, then what moved between them, and changes nothing when rerun", async () => {
    const places = await runImport(db, {
      config: testland,
      sourceKey: "testland-register",
      retrieval: {
        bytes: encode(testlandBatch()),
        url: "https://register.testland.invalid/2025.json",
        retrievedAt: new Date(),
      },
      snapshots,
      gitSha: null,
    });
    expect(places.problems).toEqual([]);

    const first = await importMoves(MOVES);
    expect(first.problems).toEqual([]);
    expect(first.status).toBe("applied");
    const north = await placeId("T110");
    expect(await currentFlows(north)).toBe(4);
    expect(await currentFlows(await placeId("T120"))).toBe(3);

    const [row] = await db
      .select()
      .from(flows)
      .where(
        and(
          eq(flows.fromJurisdictionId, north),
          eq(flows.metricKey, "test.moved.income"),
          isNull(flows.supersededAt),
        ),
      );
    expect(row).toMatchObject({
      validFrom: "2025-04-01",
      validTo: "2026-04-01",
      unit: "currency",
      currency: "XTS",
      method: "imported",
      quality: "normal",
    });
    expect(row!.sourceId).toBeTruthy();
    expect(Number(row!.valueNumeric)).toBe(900_000);

    // The same bytes again: the run is recorded as applied and unchanged.
    expect((await importMoves(MOVES)).unchanged).toBe(true);
    // The same counts in other bytes: read, compared, nothing written.
    const again = await importMoves([...MOVES].reverse());
    expect(again.counts).toMatchObject({ flowsInserted: 0, flowsSuperseded: 0 });
  });

  it("supersedes a changed count and never overwrites it", async () => {
    const north = await placeId("T110");
    const before = (
      await db
        .select({ n: sql<number>`count(*)::int` })
        .from(flows)
        .where(and(eq(flows.fromJurisdictionId, north), isNotNull(flows.supersededAt)))
    )[0]!.n;
    const revised = MOVES.map((m) =>
      m.from === "T110" && m.to === "T120" && m.year === 2025 && m.measure === "people"
        ? { ...m, value: 45 }
        : m,
    );
    const dry = await importMoves(revised, true);
    expect(dry.status).toBe("dry_run");
    expect(dry.counts).toMatchObject({ flowsInserted: 1, flowsSuperseded: 1 });
    expect(await currentFlows(north)).toBe(4);

    const report = await importMoves(revised);
    expect(report.counts).toMatchObject({ flowsInserted: 1, flowsSuperseded: 1 });
    expect(await currentFlows(north)).toBe(4);
    const superseded = await db
      .select({ value: flows.valueNumeric })
      .from(flows)
      .where(and(eq(flows.fromJurisdictionId, north), isNotNull(flows.supersededAt)));
    expect(superseded).toHaveLength(before + 1);
    expect(superseded.some((r) => Number(r.value) === 44)).toBe(true);

    // And back, so the next run of this file starts from the same counts.
    const back = await importMoves(MOVES);
    expect(back.counts).toMatchObject({ flowsInserted: 1, flowsSuperseded: 1 });
  });

  it("refuses a flow to a place nobody recorded, and writes nothing of the batch", async () => {
    const north = await placeId("T110");
    const report = await importMoves([
      ...MOVES,
      { measure: "people", from: "T110", to: "T999", year: 2025, value: 7 },
      { measure: "people", from: "T110", to: "T111", year: 2025, value: 3 },
    ]);
    expect(report.status).toBe("failed");
    expect(report.problems).toEqual([
      "flow test.moved.people: no place is known by testland_register:T999",
    ]);
    expect(await currentFlows(north)).toBe(4);
  });

  it("keeps the registry from dropping a metric flows are counted in", async () => {
    const without = {
      ...testland,
      metrics: testland.metrics.filter((m) => m.key !== "test.moved.people"),
    };
    await expect(syncPlacesConfig(db, without, { check: true })).rejects.toThrow(
      'metrics "test.moved.people" vanished from config but data still uses it',
    );
  });

  it("refuses to delete a flow", async () => {
    const north = await placeId("T110");
    await expect(db.delete(flows).where(eq(flows.fromJurisdictionId, north))).rejects.toThrow();
    expect(await currentFlows(north)).toBe(4);
  });

  it("reads a place's arrivals and departures by period, and its partners in one", async () => {
    forgetFlows();
    const north = await placeId("T110");
    const read = await loadPlaceFlows(db, testland, north);
    expect(read?.measures.map((m) => m.kind)).toEqual(["people", "income"]);
    const people = read!.measures[0]!;
    expect(people.periods).toEqual([
      { from: "2024-04-01", year: 2024, in: 25, out: 50 },
      { from: "2025-04-01", year: 2025, in: 30, out: 44 },
    ]);
    expect(netOf(latestPeriod(people)!)).toBe(-14);
    const income = read!.measures[1]!;
    expect(income).toMatchObject({ currency: "XTS", earnedBefore: 1 });
    expect(income.periods).toEqual([{ from: "2025-04-01", year: 2025, in: 400_000, out: 900_000 }]);
    expect(read!.periods.map((p) => p.year)).toEqual([2024, 2025]);
    expect(read!.sources.map((s) => s.sourceKey)).toEqual(["testland-moves"]);

    const partners = await loadFlowPartners(db, testland, north, read!, "2024-04-01", "en");
    expect(partners.map((p) => [p.name, p.path, p.values.people])).toEqual([
      ["Southshire", "testland/southshire", { in: 25, out: 40 }],
      ["Millbrook", "testland/northshire/millbrook", { in: null, out: 10 }],
    ]);

    // Millbrook only receives: it has moves all the same, found through the arrivals index.
    const millbrook = await placeId("T111");
    expect(await hasFlows(db, testland, millbrook)).toBe(true);
    expect((await loadPlaceFlows(db, testland, millbrook))!.measures[0]!.periods).toEqual([
      { from: "2024-04-01", year: 2024, in: 10, out: null },
    ]);
    expect(await hasFlows(db, testland, await placeId("T121"))).toBe(false);
    expect(await loadPlaceFlows(db, testland, await placeId("T121"))).toBeNull();
  });

  it("lists the places flows leave from, and finds one by its name", async () => {
    const paths = await flowPlacePaths(db);
    expect(paths).toEqual(expect.arrayContaining(["testland/northshire", "testland/southshire"]));
    expect(paths).not.toContain("testland/southshire/fenwick");
    expect(await flowPlaceNamed(db, "northshire")).toMatchObject({ path: "testland/northshire" });
    expect(await flowPlaceNamed(db, "Fenwick")).toBeNull();
  });

  it("tells the assistant a place's moves, for the place of a page or one it names", async () => {
    forgetFlows();
    const here = await movesPlaceOfPage(db, testland, "/places/moves/testland/northshire", null);
    expect(here).toMatchObject({ path: "testland/northshire" });
    expect(
      await movesPlaceOfPage(db, testland, "/places/testland/southshire/fenwick", null),
    ).toBeNull();
    expect(await movesPlaceOfPage(db, testland, "/law", "testland/northshire")).toEqual(here);

    const told = await runWhoMoves(db, testland, {}, here);
    const text = (told.sources ?? []).map((s) => s.text).join(" ");
    expect(text).toContain("In 2025, counted in people: 30 arrived and 44 left: net -14");
    expect(text).toContain("income: arrived XTS 400,000, left XTS 900,000");
    expect(text).toContain("Most who left in 2025 went to: Southshire 44.");
    expect(text).toContain("Net people by year: 2024: -25; 2025: -14. The data begin in 2024.");
    expect(told.sources![0]!.href).toBe("/places/moves/testland/northshire");
    expect(told.sources!.every((s) => s.text.length <= 1200)).toBe(true);

    const named = await runWhoMoves(db, testland, { place: "Southshire" }, here);
    expect(named.sources![0]!.text).toContain("Who moves, Southshire");
    expect((await runWhoMoves(db, testland, { place: "Atlantis" }, here)).sources).toEqual([]);
    expect((await runWhoMoves(db, testland, {}, null)).sources).toEqual([]);
  });
});
