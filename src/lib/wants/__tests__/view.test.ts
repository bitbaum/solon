import { describe, expect, it } from "vitest";
import { townOf, TOWNS } from "@/lib/config/places/towns";
import { DOORS, WANTS, wantsBehind } from "@/lib/config/services/doors";
import { dealingsOf, eventsOf, GOVERNMENTS } from "@/lib/government/governments";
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

  it("name only plans and dealings that some place has", () => {
    const dealings = new Set(GOVERNMENTS.flatMap((g) => dealingsOf(g).map((p) => p.id)));
    const plans = new Set(GOVERNMENTS.flatMap((g) => eventsOf(g).map((e) => e.id)));
    for (const w of WANTS) {
      if (w.plan) expect(plans.has(w.plan), `${w.id}: ${w.plan}`).toBe(true);
      for (const d of w.dealings ?? []) expect(dealings.has(d), `${w.id}: ${d}`).toBe(true);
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
