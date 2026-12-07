import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHANGE_HOW, LINEAGES, lineageFor } from "@/lib/config/world/lineage";
import { placeRef } from "@/lib/config/world/proposals";

describe("a place's lineage", () => {
  it("runs oldest first, each period ending where the next begins, today's last", () => {
    for (const l of LINEAGES) {
      const years = l.periods.map((p) => Number(p.from.slice(0, 4)));
      expect(years, l.name).toEqual([...years].sort((a, b) => a - b));
      l.periods.forEach((p, i) => {
        const last = i === l.periods.length - 1;
        if (last) {
          expect(p.to, `${l.name}: today's period has no end`).toBeUndefined();
          expect(p.ended).toBeUndefined();
        } else {
          expect(p.to, `${l.name}: ${p.authority}`).toBeTruthy();
          expect(CHANGE_HOW).toContain(p.ended);
          expect(p.endedBy).toBeTruthy();
          // A period ends in the year the next begins, or the year before.
          const gap = Number(l.periods[i + 1]!.from.slice(0, 4)) - Number(p.to!.slice(0, 4));
          expect(gap, `${l.name}: ${p.authority} to the next`).toBeGreaterThanOrEqual(0);
          expect(gap).toBeLessThanOrEqual(1);
        }
        expect(p.source.url).toMatch(/^https:\/\//);
      });
    }
  });

  it("names places Solon holds", () => {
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
          for (const j of data.jurisdictions ?? [])
            for (const r of [j.ref, ...(j.identifiers ?? [])]) held.add(`${r.scheme}:${r.value}`);
        }
      }
    };
    walk(join(process.cwd(), "data/places"));
    for (const l of LINEAGES) {
      const { scheme, value } = placeRef(l.place);
      if (scheme.startsWith("iso_3166")) expect(held.has(`${scheme}:${value}`), l.name).toBe(true);
    }
  });

  it("is found by any reference a place carries", () => {
    expect(lineageFor(["wikidata:Q214", "iso_3166_1:SK"])?.name).toBe("Slovakia");
    expect(lineageFor(["bfs_canton:26"])?.name).toBe("Canton of Jura");
    expect(lineageFor(["iso_3166_2:IT-BZ"])?.name).toBe("South Tyrol");
    expect(lineageFor(["iso_3166_1:FR"])).toBeUndefined();
  });
});
