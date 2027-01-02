import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { LI_SERIES_KEY } from "@/lib/config/places/li-series";
import {
  SO_DISTRICT_SERIES_KEY,
  SO_PART_YEAR_SERIES_KEY,
  SO_SERIES_KEY,
} from "@/lib/config/places/so-series";
import { PART_YEAR_PERIODS } from "@/lib/config/statistics/part-year";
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
import { loadSeriesFor } from "../read";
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
/** The districts of South Ossetia's own division, by their Wikidata items, as its pack's file names them. */
/** The city and the districts as the shared hierarchy of places holds them: the units part of it. */
const UNITS = (
  JSON.parse(
    readFileSync(
      join(
        process.cwd(),
        PLACES_REPO_FILES.find((f) => f.source === "so-constitution-units")!.file,
      ),
      "utf8",
    ),
  ) as { relations: { from: { value: string }; to: { value: string }; relation: string }[] }
).relations
  .filter((r) => r.relation === "part_of" && r.to.value === SOUTH_OSSETIA.value)
  .map((r) => r.from.value);
const DZAU = "Q2995277";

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
  let districtReport: Awaited<ReturnType<typeof runImport>>;
  let partYearReport: Awaited<ReturnType<typeof runImport>>;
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
    for (const [i, value] of UNITS.entries()) {
      const id = randomUUID();
      await db.insert(placesSchema.jurisdictions).values({
        id,
        origin: "state",
        slugPath: `south-ossetia/unit-${i}`,
      });
      await db.insert(placesSchema.jurisdictionIdentifiers).values({
        jurisdictionId: id,
        scheme: "wikidata",
        value,
        sourceId: source,
      });
    }
    ranOn = new Date().toISOString().slice(0, 10);
    const load = (sourceKey: string) =>
      runImport(db, {
        config: placesConfig,
        sourceKey,
        retrieval: {
          url: null,
          retrievedAt: new Date("2026-12-28T08:00:00Z"),
          bytes: new Uint8Array(
            readFileSync(
              join(process.cwd(), PLACES_REPO_FILES.find((f) => f.source === sourceKey)!.file),
            ),
          ),
        },
        snapshots: {
          put: async (sha) => `test/${sha}`,
          get: async () => new Uint8Array(),
        },
      });
    soReport = await load(SO_SERIES_KEY);
    districtReport = await load(SO_DISTRICT_SERIES_KEY);
    partYearReport = await load(SO_PART_YEAR_SERIES_KEY);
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
    // The cells no compendium prints, or prints against its own table, are reported, never stored.
    expect(soReport.skipped.map((x) => x.row.replace("wikidata:Q23427 ", "")).sort()).toEqual([
      "2011 economy.government.aid_received_rub",
      "2011 economy.government.expenditure_rub",
      "2011 economy.government.revenue_rub",
      "2011 housing.floor_space",
      "2012 economy.government.aid_received_rub",
      "2012 economy.government.expenditure_rub",
      "2012 economy.government.revenue_rub",
      "2020 economy.government.aid_received_rub",
      "2023 housing.floor_space",
      "2024 work.registered_unemployed",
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
      expect([s.from <= 2013, s.to], s.metric.key).toEqual([true, 2025]);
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
    expect([migration.from, migration.to]).toEqual([2011, 2025]);
    // Each year opens the book it was read in: 2021's balance is printed right only in its own.
    const points = (await loadSeriesFor(db, placesConfig, ["population.net_migration"], "en"))
      .get("population.net_migration")!
      .find((x) => x.slugPath === "south-ossetia")!;
    const pageOf = (year: number) => {
      const point = points.points.find((p) => p.year === year)!;
      return (point.source ?? points.source).page.split("/").at(-1);
    };
    expect(points.points.find((p) => p.year === 2021)!.value).toBe(639);
    expect([pageOf(2011), pageOf(2021), pageOf(2025)]).toEqual([
      "2015.pdf#page=21",
      "spravochnik-yanvar-dekabr-2021.pdf#page=20",
      "spravochnik-za-2025-g.pdf#page=22",
    ]);
    // The university's own table, not the 4,831 the table above it prints.
    expect(value("education.university_students")).toBe(3621);
    // Tables 3.2 and 6.1: pensioners, the average pension and hospital beds, as printed.
    expect(value("income.pensioners")).toBe(6675);
    expect(value("income.mean_pension_rub")).toBe(9681);
    expect(value("health.hospital_beds")).toBe(535);
  });

  it("shows what the office reports within the year beside the yearly series, never in it", async () => {
    expect(partYearReport.problems).toEqual([]);
    expect(partYearReport.status).toBe("applied");
    const found = await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, SOUTH_OSSETIA);
    const series = found!.themes.flatMap((t) => t.series);
    const births = series.find((s) => s.metric.key === "population.births")!;
    // The yearly series is untouched: 308 for 2025, the last whole year the office published.
    expect([births.value, births.to]).toEqual([308, 2025]);
    // Newest year first; within a year the longest part first.
    expect(births.partYear.map((p) => [p.year, p.period, p.value])).toEqual([
      [2026, "jan_mar", 27],
      [2025, "jan_sep", 101],
      [2025, "jan_jun", 46],
      [2025, "jan_mar", 35],
      [2024, "jan_sep", 112],
      [2024, "jan_jun", 71],
      [2024, "jan_mar", 32],
    ]);
    // Each opens the compendium it was printed in, not the newest one.
    expect(births.partYear.map((p) => p.page.split("/").at(-1))).toEqual([
      "spravochnik-yanv-mart-2026.pdf#page=15",
      "spravochnik-yanv-sent-2025.pdf#page=16",
      "spravochnik-yanv-iyun-2025.pdf#page=15",
      "spravochnik-yanv-mart-2026.pdf#page=15",
      "spravochnik-yanv-sent-2025.pdf#page=16",
      "spravochnik-yanv-iyun-2025.pdf#page=15",
      "spravochnik-yanv-mart-2025.pdf#page=15",
    ]);
    // Table 2.1, not the summary's 21,100: its branches add up to it.
    const employed = series.find((s) => s.metric.key === "work.employed")!;
    expect(employed.partYear.find((p) => p.year === 2025 && p.period === "jan_sep")!.value).toBe(
      21000,
    );
    for (const p of births.partYear) {
      expect(PART_YEAR_PERIODS.map((x) => x.key)).toContain(p.period);
    }
    const stated = Object.keys(
      placesConfig.sources.find((s) => s.key === SO_PART_YEAR_SERIES_KEY)!.pages!,
    );
    for (const s of series) {
      expect(s.partYear.length > 0, s.metric.key).toBe(stated.includes(s.metric.key));
    }
    // A series of whole years reads no part of a year as its latest value.
    expect(series.find((s) => s.metric.key === "work.employed")!.value).toBe(21037);
  });

  it("names in each districts' row a unit the shared hierarchy holds, and leaves none out", () => {
    const file = PLACES_REPO_FILES.find((f) => f.source === SO_DISTRICT_SERIES_KEY)!.file;
    const rows = readFileSync(join(process.cwd(), file), "utf8").trim().split("\n").slice(1);
    expect(UNITS).toHaveLength(5);
    expect(new Set(rows.map((r) => r.split(",")[0]))).toEqual(new Set(UNITS));
  });

  it("lists a district on measures of its own, each with its notes and what the file leaves empty", async () => {
    expect(districtReport.problems).toEqual([]);
    expect(districtReport.status).toBe("applied");
    // Each book prints the districts' population for one day, and the site has none for six years.
    const without = (metric: string) =>
      districtReport.skipped.filter((x) => x.row.endsWith(` ${metric}`));
    expect(without("population.unit.residents")).toHaveLength(30);
    for (const x of without("population.unit.residents")) {
      expect(x.row).toMatch(/^wikidata:Q\d+ 201[1-467] /);
    }
    expect(without("population.unit.births")).toEqual([]);
    const of = async (value: string) =>
      (await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, {
        scheme: "wikidata",
        value,
      }))!.themes.flatMap((t) => t.series);
    const dzau = await of(DZAU);
    expect(dzau.map((s) => s.metric.key).sort()).toEqual(
      Object.keys(
        placesConfig.sources.find((s) => s.key === SO_DISTRICT_SERIES_KEY)!.pages!,
      ).sort(),
    );
    const value = (key: string) => dzau.find((s) => s.metric.key === key)!;
    // The town of Kvaisa and the district without it, added: 956 + 6177 and 126 + 630.
    expect([
      value("population.unit.residents").value,
      value("population.unit.residents").from,
    ]).toEqual([7133, 2015]);
    expect(value("income.unit.pensioners").value).toBe(756);
    expect([value("population.unit.births").from, value("population.unit.births").to]).toEqual([
      2011, 2025,
    ]);
    for (const s of dzau) {
      expect(s.page, s.metric.key).toMatch(/^https:\/\/ugosstat\.ru\/.+\.pdf#page=\d+$/);
      expect(s.note?.metric, s.metric.key).toBe(s.metric.key);
      expect(s.note?.methodology.ru && s.note.reliability.en, s.metric.key).toBeTruthy();
      expect(s.partYear, s.metric.key).toEqual([]);
    }
    // The five units add up to what the office prints for the whole territory.
    let people = 0;
    let pensioners = 0;
    for (const id of UNITS) {
      const unit = await of(id);
      people += unit.find((s) => s.metric.key === "population.unit.residents")!.value;
      pensioners += unit.find((s) => s.metric.key === "income.unit.pensioners")!.value;
    }
    expect([people, pensioners]).toEqual([58801, 6675]);
    // No district stands in the whole territory's list, nor the territory's measures in a district's.
    const whole = await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, SOUTH_OSSETIA);
    expect(
      whole!.themes.flatMap((t) => t.series).filter((s) => s.metric.key.includes(".unit.")),
    ).toEqual([]);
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
