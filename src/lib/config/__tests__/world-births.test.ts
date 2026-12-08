import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BIRTHS, VIOLENCE, birthsTable } from "@/lib/config/world/births";
import { CHANGE_HOW } from "@/lib/config/world/lineage";
import { placeRef } from "@/lib/config/world/proposals";

describe("how states were born", () => {
  it("is coded completely: a route, a violence, a source, a sane referendum", () => {
    for (const b of BIRTHS) {
      expect(b.born, b.state).toMatch(/^(199\d|20\d\d)-\d\d-\d\d$/);
      expect(CHANGE_HOW).toContain(b.how);
      expect(VIOLENCE).toContain(b.violence);
      expect(b.note.length, b.state).toBeGreaterThan(10);
      expect(b.source.url).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
      if (b.referendum) {
        expect(b.referendum.yes).toBeGreaterThan(50);
        expect(b.referendum.yes).toBeLessThanOrEqual(100);
        if (b.referendum.turnout) expect(b.referendum.turnout).toBeLessThanOrEqual(100);
      }
    }
  });

  it("lists each state once, oldest first", () => {
    expect(new Set(BIRTHS.map((b) => b.place)).size).toBe(BIRTHS.length);
    const dates = BIRTHS.map((b) => b.born);
    expect(dates).toEqual([...dates].sort());
  });

  it("counts every birth in exactly one cell", () => {
    const t = birthsTable();
    const n = [...t.agreed, ...t.refused].reduce((s, c) => s + c.length, 0);
    expect(n).toBe(BIRTHS.length);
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
    for (const b of BIRTHS) {
      const r = placeRef(b.place);
      expect(held.has(`${r.scheme}:${r.value}`), `${b.state} (${b.place})`).toBe(true);
    }
  });
});
