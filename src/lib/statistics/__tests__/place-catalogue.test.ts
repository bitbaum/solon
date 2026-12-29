import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { LI_SERIES_KEY } from "@/lib/config/places/li-series";
import { SO_SERIES_KEY } from "@/lib/config/places/so-series";
import { PLACES_REPO_FILES } from "@/lib/config/places/repo-files";
import { GAPS } from "@/lib/config/statistics/gaps";
import { SERIES_NOTES } from "@/lib/config/statistics/series-notes";
import type { Database } from "@/lib/db/client";
import * as governanceSchema from "@/lib/db/schema";
import * as placesSchema from "@/lib/db/places-schema";
import { syncPlacesConfigIn } from "@/lib/places/sync-config";
import { runImport } from "@/lib/places/importer/run";
import { envelopeBytes } from "@/lib/places/importer/envelope";
import recorded from "@/lib/places/__tests__/fixtures/liechtenstein/etab-2026-12-27.json";
import {
  catalogueHrefFor,
  cataloguePathIfAny,
  loadPlaceCatalogue,
  placeCataloguePath,
  placeFromSegment,
} from "../place-catalogue";

const LI = { scheme: "iso_3166_1", value: "LI" } as const;
const SOUTH_OSSETIA = { scheme: "wikidata", value: "Q23427" } as const;
const NOWHERE = { scheme: "wikidata", value: "Q999999999" } as const;

describe("a place's address", () => {
  it("is the same for a country with an ISO code and one without, and reads back", () => {
    expect(placeCataloguePath(LI)).toBe("/statistics/place/li");
    expect(placeCataloguePath(SOUTH_OSSETIA)).toBe("/statistics/place/wikidata-q23427");
    expect(placeFromSegment("li")).toEqual(LI);
    expect(placeFromSegment("wikidata-q23427")).toEqual(SOUTH_OSSETIA);
    for (const no of ["", "lie", "wikidata-", "nowhere", "l.i"]) {
      expect(placeFromSegment(no), no).toBeNull();
    }
  });

  it("is linked where something is held or known to be missing, and only there", () => {
    const at = (refs: string[], hasFigures: boolean) =>
      catalogueHrefFor(refs, { hasFigures, coverage: GAPS.coverage });
    expect(at(["bfs:7001", "iso_3166_1:LI"], false)).toBe("/statistics/place/li");
    expect(at(["wikidata:Q23427"], false)).toBe("/statistics/place/wikidata-q23427");
    expect(at(["iso_3166_1:AD"], false)).toBeNull();
    expect(at(["iso_3166_1:AD"], true)).toBe("/statistics/place/ad");
    expect(at(["iso_3166_2:CH-ZH"], true)).toBeNull();
  });
});

/** Solon's own migrations on an in-memory Postgres, the shipped source loaded by the real importer. */
describe("what a place's page lists", () => {
  const pg = new PGlite();
  let soReport: Awaited<ReturnType<typeof runImport>>;
  let ranOn: string;
  const db = drizzle(pg, {
    schema: { ...governanceSchema, ...placesSchema },
  }) as unknown as Database;

  beforeAll(async () => {
    const dir = join(process.cwd(), "drizzle");
    for (const file of readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      await pg.exec(readFileSync(join(dir, file), "utf8"));
    }
    await syncPlacesConfigIn(db, placesConfig);
    const source = randomUUID();
    await db.insert(placesSchema.sources).values({
      id: source,
      sourceKey: "test-places",
      contentSha256: "0".repeat(64),
      snapshotKey: "test",
      licenceSpdx: "CC0-1.0",
      importerVersion: "test",
      retrievedAt: new Date("2026-01-01T00:00:00Z"),
    } as never);
    const place = randomUUID();
    await db.insert(placesSchema.jurisdictions).values({
      id: place,
      origin: "state",
      slugPath: "liechtenstein",
    });
    await db.insert(placesSchema.jurisdictionIdentifiers).values({
      jurisdictionId: place,
      ...LI,
      sourceId: source,
    });
    for (const a of recorded.answers) {
      const report = await runImport(db, {
        config: placesConfig,
        sourceKey: LI_SERIES_KEY,
        retrieval: {
          url: a.url,
          retrievedAt: new Date("2026-12-27T04:00:00Z"),
          bytes: envelopeBytes({ method: "POST", url: a.url, body: a.body }, a.text),
        },
        snapshots: {
          put: async (sha) => `test/${sha}`,
          get: async () => new Uint8Array(),
        },
      });
      expect(report.status, a.url).toBe("applied");
    }
    // A place with no ISO code, its office's figures kept by hand as a file of this repository.
    const ossetia = randomUUID();
    await db.insert(placesSchema.jurisdictions).values({
      id: ossetia,
      origin: "state",
      slugPath: "south-ossetia",
    });
    await db.insert(placesSchema.jurisdictionIdentifiers).values({
      jurisdictionId: ossetia,
      ...SOUTH_OSSETIA,
      sourceId: source,
    });
    const file = PLACES_REPO_FILES.find((f) => f.source === SO_SERIES_KEY)!.file;
    ranOn = new Date().toISOString().slice(0, 10);
    soReport = await runImport(db, {
      config: placesConfig,
      sourceKey: SO_SERIES_KEY,
      retrieval: {
        url: null,
        retrievedAt: new Date("2026-12-28T08:00:00Z"),
        bytes: new Uint8Array(readFileSync(join(process.cwd(), file))),
      },
      snapshots: {
        put: async (sha) => `test/${sha}`,
        get: async () => new Uint8Array(),
      },
    });
  }, 120_000);
  afterAll(() => pg.close());

  it("gives each series its publisher, page, years, last reading and both notes", async () => {
    const found = await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, LI);
    const series = found!.themes.flatMap((t) => t.series);
    expect(series).toHaveLength(20);
    for (const s of series) {
      expect(s.publisher, s.metric.key).toBe("Amt für Statistik, Liechtenstein");
      expect(s.page, s.metric.key).toMatch(/^https:\/\/etab\.llv\.li\/.+\.px/);
      expect(s.readOn >= "2026-12-27", s.metric.key).toBe(true);
      expect(s.from).toBeLessThanOrEqual(s.to);
      expect(s.note?.methodology.de && s.note.reliability.de, s.metric.key).toBeTruthy();
    }
    const people = series.find((s) => s.metric.key === "population.on_31_december")!;
    expect([people.value, people.to]).toEqual([41228, 2025]);
    // The two GDP tables, either side of the change of method, are one series.
    const gdp = series.find((s) => s.metric.key === "economy.gdp_chf")!;
    expect([gdp.from, gdp.to]).toEqual([2013, 2024]);
  });

  it("lists a place without an ISO code the same way, from its own office's file", async () => {
    expect(soReport.problems).toEqual([]);
    expect(soReport.status).toBe("applied");
    // The two cells the compendium leaves unusable are reported, never stored as a number.
    expect(soReport.skipped.map((x) => x.row).sort()).toEqual([
      "wikidata:Q23427 2021 population.net_migration",
      "wikidata:Q23427 2024 work.registered_unemployed",
    ]);
    const found = await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, SOUTH_OSSETIA);
    expect(found!.slugPath).toBe("south-ossetia");
    const series = found!.themes.flatMap((t) => t.series);
    expect(series.map((s) => s.metric.key).sort()).toEqual(
      Object.keys(placesConfig.sources.find((s) => s.key === SO_SERIES_KEY)!.pages!).sort(),
    );
    for (const s of series) {
      expect(s.publisher, s.metric.key).toBe(
        "State Statistics Office of the Republic of South Ossetia",
      );
      expect(s.page, s.metric.key).toMatch(/^https:\/\/ugosstat\.ru\/.+\.pdf#page=\d+$/);
      // Read again by this import, so the day is the run's, not the file's.
      expect(s.readOn, s.metric.key).toBe(ranOn);
      expect([s.from <= 2022, s.to], s.metric.key).toEqual([true, 2025]);
      // Each says whose account it is, in English and in the language the office publishes in.
      expect(s.note?.methodology.ru && s.note.reliability.ru, s.metric.key).toBeTruthy();
      expect(s.note?.methodology.en && s.note.reliability.en, s.metric.key).toBeTruthy();
      expect(s.note!.metric, s.metric.key).toBe(s.metric.key);
    }
    const value = (key: string) => series.find((s) => s.metric.key === key)!.value;
    // As printed in the compendium for 2025: tables 1.1, 9 and 17.1 (money held in millions).
    expect(value("population.on_31_december")).toBe(58801);
    expect(value("economy.gdp_rub")).toBeCloseTo(8732.9416, 4);
    expect(value("economy.government.revenue_rub")).toBeCloseTo(9535.8902, 4);
    expect(value("economy.government.aid_received_rub")).toBeCloseTo(7490.3107, 4);
    // Where another authority counts the same territory, its statement stands beside the series.
    const people = series.find((s) => s.metric.key === "population.on_31_december")!;
    expect(people.note!.others.map((o) => o.publisher)).toContain(
      "National Statistics Office of Georgia (Geostat)",
    );
    const migration = series.find((s) => s.metric.key === "population.net_migration")!;
    expect([migration.from, migration.to]).toEqual([2022, 2025]);
  });

  it("is linked from a page that compares two places only where there is something to read", async () => {
    const path = (place: { scheme: string; value: string }) =>
      cataloguePathIfAny(db, placesConfig, place, []);
    expect(await path(SOUTH_OSSETIA)).toBe("/statistics/place/wikidata-q23427");
    expect(await path(LI)).toBe("/statistics/place/li");
    expect(await path({ scheme: "iso_3166_1", value: "GE" })).toBeNull();
    expect(await path(NOWHERE)).toBeNull();
    // A place with nothing held is still linked once a gap is recorded for it.
    expect(await cataloguePathIfAny(db, placesConfig, NOWHERE, GAPS.coverage)).toBeNull();
    expect(
      await cataloguePathIfAny(
        db,
        placesConfig,
        { scheme: "iso_3166_1", value: "FR" },
        GAPS.coverage,
      ),
    ).toBe("/statistics/place/fr");
  });

  it("holds nothing for a place it does not know", async () => {
    expect(await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, NOWHERE)).toBeNull();
    const rows = await db.execute(sql`SELECT count(*)::int AS n FROM facts`);
    expect(Number((rows as unknown as { rows: { n: number }[] }).rows[0]!.n)).toBeGreaterThan(400);
  });
});
