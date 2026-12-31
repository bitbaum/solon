import { describe, expect, it } from "vitest";
import { townOf, TOWNS } from "@/lib/config/places/towns";
import { DOORS, WANTS, wantsBehind } from "@/lib/config/services/doors";
import { GOVERNMENTS } from "@/lib/government/governments";
import { routing } from "@/i18n/routing";
import { wantViews } from "../view";

describe("the six doors", () => {
  it("each have something behind them, under a name of their own", () => {
    for (const door of DOORS) expect(wantsBehind(door).length, door).toBeGreaterThan(0);
    expect(new Set(WANTS.map((w) => w.id)).size).toBe(WANTS.length);
    for (const w of WANTS)
      for (const locale of routing.locales)
        expect(w.title[locale], `${w.id} ${locale}`).toBeTruthy();
  });

  it("is answered in each government only by its own plans and dealings, for wants that exist", () => {
    const ids = new Set(WANTS.map((w) => w.id));
    for (const g of GOVERNMENTS) {
      const own = new Set(g.processes.map((p) => p.id));
      for (const [want, way] of Object.entries(g.wants ?? {})) {
        expect(ids.has(want), `${g.id}: ${want}`).toBe(true);
        for (const d of way.dealings ?? []) expect(own.has(d), `${g.id} ${want}: ${d}`).toBe(true);
        if (way.plan)
          expect(
            g.events?.map((e) => e.id),
            `${g.id} ${want}`,
          ).toContain(way.plan);
      }
    }
  });

  it("ask the same things in every town, and say where nobody is found", () => {
    const ids = TOWNS.map((town) => wantViews(town, "business", "en").map((w) => w.id));
    for (const list of ids) expect(list).toEqual(ids[0]);
    const zurich = wantViews(townOf("zurich")!, "business", "en");
    expect(zurich.find((w) => w.id === "start")!.ways[0]!.kind).toBe("official");
    expect(zurich.find((w) => w.id === "customers")!.ways).toEqual([]);
    const yalta = wantViews(townOf("yalta")!, "papers", "en");
    expect(yalta.find((w) => w.id === "passport")!.ways[0]!.href).toBe("/yalta#matter-identity");
  });
});

describe("doing it somewhere else", () => {
  it("is offered where a government states it, with what stays, and nowhere else", () => {
    const sf = wantViews(townOf("san-francisco")!, "business", "en").find((w) => w.id === "start")!;
    expect(sf.elsewhere!.options.map((o) => o.place)).toContain("Delaware");
    expect(sf.elsewhere!.stays).toContain("$800");
    const zurich = wantViews(townOf("zurich")!, "business", "en").find((w) => w.id === "start")!;
    expect(zurich.elsewhere).toBeNull();
  });
});
