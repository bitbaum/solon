import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { LI_SERIES_KEY } from "@/lib/config/places/li-series";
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
  loadPlaceCatalogue,
  placeCataloguePath,
  placeFromSegment,
} from "../place-catalogue";

const LI = { scheme: "iso_3166_1", value: "LI" } as const;
const SOUTH_OSSETIA = { scheme: "wikidata", value: "Q23427" } as const;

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

  it("holds nothing for a place it does not know", async () => {
    expect(await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, SOUTH_OSSETIA)).toBeNull();
    const rows = await db.execute(sql`SELECT count(*)::int AS n FROM facts`);
    expect(Number((rows as unknown as { rows: { n: number }[] }).rows[0]!.n)).toBeGreaterThan(400);
  });
});
