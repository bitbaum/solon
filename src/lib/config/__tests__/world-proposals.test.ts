import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { WORLD_ROUTES } from "@/lib/config/law/routes-world";
import { IDENTIFIER_SCHEMES } from "@/lib/config/places/identifier-schemes";
import {
  ITALY_REGION_PROVINCES,
  PROPOSALS,
  PROPOSAL_AIMS,
  alternativesOf,
  partsOf,
  placeRef,
  proposalsFor,
} from "@/lib/config/world/proposals";

const ADMIN1 = join(process.cwd(), "public/geography/world/admin1");

/** The feature ids one country's first-level file draws. */
function featureIds(country: string): Set<string> {
  const topology = JSON.parse(readFileSync(join(ADMIN1, `${country}.json`), "utf8")) as {
    objects: { admin1: { geometries: { id?: string }[] } };
  };
  return new Set(topology.objects.admin1.geometries.flatMap((g) => (g.id ? [g.id] : [])));
}

/** Every code a place carries in the committed place data, as `scheme:value`. */
function heldPlaces(): Set<string> {
  const held = new Set<string>();
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".json")) {
        const data = JSON.parse(readFileSync(path, "utf8")) as {
          jurisdictions?: {
            ref: { scheme: string; value: string };
            identifiers?: { scheme: string; value: string }[];
          }[];
        };
        for (const j of data.jurisdictions ?? []) {
          for (const r of [j.ref, ...(j.identifiers ?? [])]) held.add(`${r.scheme}:${r.value}`);
        }
      }
    }
  };
  walk(join(process.cwd(), "data/places"));
  return held;
}

describe("proposed places", () => {
  it("are named once each, with an aim from the closed list", () => {
    const slugs = PROPOSALS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of PROPOSALS) expect(PROPOSAL_AIMS).toContain(p.aim);
  });

  it("draw only features their country's file holds", () => {
    for (const p of PROPOSALS) {
      for (const o of p.outlines) {
        const ids = featureIds(o.country);
        if (o.ids === "all") continue;
        const missing = o.ids.filter((id) => !ids.has(id));
        expect(missing, `${p.slug} in ${o.country}`).toEqual([]);
        expect(o.ids.length, `${p.slug} draws nothing in ${o.country}`).toBeGreaterThan(0);
      }
    }
  });

  it("say why there is no map when they draw nothing", () => {
    for (const p of PROPOSALS.filter((x) => x.outlines.length === 0)) {
      expect(p.unmapped, p.slug).toBeTruthy();
    }
  });

  it("draw each Italian region by exactly the provinces Natural Earth has for it", () => {
    const drawn = featureIds("IT");
    const pack = JSON.parse(
      readFileSync(join(process.cwd(), "data/places/italy/administrative-units.json"), "utf8"),
    ) as {
      jurisdictions: {
        ref: { scheme: string; value: string };
        identifiers?: { scheme: string; value: string }[];
      }[];
      relations: { from: { value: string }; to: { value: string }; relation: string }[];
    };
    const isoOf = new Map<string, string>();
    for (const j of pack.jurisdictions) {
      const iso = [j.ref, ...(j.identifiers ?? [])].find((r) => r.scheme === "iso_3166_2");
      if (iso) isoOf.set(j.ref.value, iso.value);
    }
    for (const [region, provinces] of Object.entries(ITALY_REGION_PROVINCES)) {
      expect(isoOf.has(region) || [...isoOf.values()].includes(region), region).toBe(true);
      for (const province of provinces) expect(drawn.has(province), province).toBe(true);
      // Every province ISTAT places in the region, and that Natural Earth draws, is listed.
      const inPack = pack.relations
        .filter((r) => r.relation === "part_of" && isoOf.get(r.to.value) === region)
        .map((r) => isoOf.get(r.from.value))
        .filter((c): c is string => Boolean(c) && drawn.has(c!));
      for (const c of inPack) expect(provinces, `${region} lacks ${c}`).toContain(c);
    }
  });

  it("link only places Solon holds, by a scheme it knows", () => {
    const held = heldPlaces();
    const schemes = new Set(IDENTIFIER_SCHEMES.map((s) => s.key));
    for (const p of PROPOSALS) {
      for (const ref of p.places) {
        const { scheme, value } = placeRef(ref);
        if (scheme.startsWith("iso_3166")) {
          expect(held.has(`${scheme}:${value}`), `${p.slug}: ${ref}`).toBe(true);
        } else {
          expect(schemes.has(scheme), `${p.slug}: ${scheme}`).toBe(true);
          const pattern = IDENTIFIER_SCHEMES.find((s) => s.key === scheme)?.pattern;
          if (pattern) expect(new RegExp(`^(?:${pattern})$`).test(value), ref).toBe(true);
        }
      }
    }
  });

  it("name only routes the register holds", () => {
    const keys = new Set(WORLD_ROUTES.map((r) => r.key));
    for (const p of PROPOSALS)
      for (const r of p.routes ?? []) expect(keys, `${p.slug}: ${r}`).toContain(r);
  });

  it("relate only to proposals that exist, never to themselves", () => {
    const slugs = new Set(PROPOSALS.map((p) => p.slug));
    for (const p of PROPOSALS) {
      if (p.partOf) expect(slugs.has(p.partOf), p.slug).toBe(true);
      for (const a of p.alternativeTo ?? []) {
        expect(slugs.has(a), `${p.slug} → ${a}`).toBe(true);
        expect(a).not.toBe(p.slug);
      }
    }
  });

  it("read alternatives both ways and parts from the whole", () => {
    const veneto = PROPOSALS.find((p) => p.slug === "veneto")!;
    const padania = PROPOSALS.find((p) => p.slug === "padania")!;
    expect(alternativesOf(padania).map((p) => p.slug)).toContain("veneto");
    expect(alternativesOf(veneto).map((p) => p.slug)).toContain("padania");
    expect(partsOf(padania).map((p) => p.slug)).toEqual(
      expect.arrayContaining(["veneto", "lombardy-autonomy"]),
    );
    expect(proposalsFor("IT-34").map((p) => p.slug)).toEqual(
      expect.arrayContaining(["veneto", "padania"]),
    );
  });

  it("keep each record oldest first, every event with a date and a source", () => {
    for (const p of PROPOSALS) {
      const dates = p.record.map((e) => e.date);
      expect(dates, p.slug).toEqual([...dates].sort());
      for (const e of p.record) {
        expect(e.date).toMatch(/^\d{4}(-\d{2}(-\d{2})?)?$/);
        expect(e.source.url).toMatch(/^https:\/\//);
      }
    }
  });

  it("read a place reference as its scheme and value", () => {
    expect(placeRef("IT-34")).toEqual({ scheme: "iso_3166_2", value: "IT-34" });
    expect(placeRef("GL")).toEqual({ scheme: "iso_3166_1", value: "GL" });
    expect(placeRef("bfs_canton:26")).toEqual({ scheme: "bfs_canton", value: "26" });
  });
});
