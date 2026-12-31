import { describe, expect, it } from "vitest";
import {
  dealingsOf,
  governmentAbout,
  governmentFor,
  governmentOf,
  GOVERNMENTS,
  levelOf,
  lineOf,
  processById,
  processIn,
  processPath,
  recordOf,
  ZURICH,
} from "../governments";
import { officeBySlug, officesIn } from "../offices";

const of = (id: string) => governmentOf(id)!;
const ids = (place: string) => dealingsOf(of(place)).map((p) => p.id);
const cityOnly = of("zurich").processes.map((p) => p.id);

describe("who decides what", () => {
  it("gives a place its own dealings and those of every level above it", () => {
    expect(lineOf(ZURICH).map((g) => g.id)).toEqual(["zurich", "canton-zurich", "switzerland"]);
    expect(ids("zurich")).toEqual(expect.arrayContaining(["dog", "learner-permit", "ch-serafe"]));
    expect(levelOf("dog").id).toBe("zurich");
    expect(levelOf("learner-permit").id).toBe("canton-zurich");
    expect(levelOf("crisis").id).toBe("switzerland");
  });

  it("gives Vaduz its own dealings and the country's, and tells moving for itself", () => {
    expect(lineOf(of("vaduz")).map((g) => g.id)).toEqual(["vaduz", "liechtenstein"]);
    expect(ids("vaduz")).toEqual(expect.arrayContaining(["vaduz-move", "li-passport"]));
    expect(ids("vaduz")).not.toContain("li-move");
    expect(ids("liechtenstein")).not.toContain("vaduz-move");
  });

  it("keeps the city's dealings from people who live elsewhere", () => {
    for (const place of ["canton-zurich", "switzerland", "liechtenstein", "vaduz"])
      expect(
        ids(place).filter((id) => cityOnly.includes(id)),
        place,
      ).toEqual([]);
    expect(processIn(of("canton-zurich"), "parking-card")).toBeNull();
    expect(processPath("parking-card", of("switzerland"))).toBe(
      "/government/zurich/do/parking-card",
    );
  });

  it("shares nothing between Switzerland and Liechtenstein", () => {
    expect(ids("liechtenstein").every((id) => id.startsWith("li-"))).toBe(true);
    expect(ids("switzerland").some((id) => id.startsWith("li-"))).toBe(false);
  });

  it("shows a matter once: the local telling, or the general one where there is none", () => {
    expect(ids("switzerland")).toContain("ch-tax-return");
    expect(ids("canton-zurich")).toContain("ch-tax-return");
    expect(ids("zurich")).not.toContain("ch-tax-return");
    expect(ids("zurich")).toContain("tax-return");
    for (const g of GOVERNMENTS) {
      expect(new Set(ids(g.id)).size).toBe(ids(g.id).length);
      for (const id of g.covers ?? [])
        expect(processById(id) && lineOf(g).slice(1).includes(levelOf(id)), id).toBe(true);
    }
  });

  it("has whom to call in each place, and names only its offices", () => {
    for (const g of GOVERNMENTS) {
      expect(g.help.police, g.id).toMatch(/^\d{3}$/);
      for (const id of [g.help.crisis, g.help.violence])
        expect(processIn(g, id), id).not.toBeNull();
      const own = new Set(officesIn(g).map((o) => o.slug));
      for (const p of g.processes)
        for (const slug of p.offices) expect(own.has(slug), `${p.id} ${slug}`).toBe(true);
      for (const o of g.offices ?? []) {
        expect(officeBySlug(o.slug)).toBe(o);
        expect(o.source).toMatch(/^https:/);
      }
    }
  });

  it("gives San Francisco its state and country, and no Swiss dealing", () => {
    expect(lineOf(of("san-francisco")).map((g) => g.id)).toEqual([
      "san-francisco",
      "california",
      "united-states",
    ]);
    expect(ids("san-francisco").every((id) => /^(sf|ca|us)-/.test(id))).toBe(true);
    expect(recordOf(of("san-francisco")).id).toBe("california");
    expect(recordOf(ZURICH)).toBe(ZURICH);
  });

  it("speaks the country's own languages", () => {
    const lacking = (place: string, languages: string[]) =>
      of(place).processes.flatMap((p) =>
        [p.title, p.body, ...p.steps, ...p.links.map((l) => l.label)].flatMap((text) =>
          languages.filter((l) => !text[l]).map((l) => `${p.id} ${l}: ${text.en}`),
        ),
      );
    // "crisis" has its French and Italian in the catalogue.
    expect(
      lacking("switzerland", ["de", "fr", "it"]).filter((x) => !x.startsWith("crisis")),
    ).toEqual([]);
    expect(lacking("liechtenstein", ["de"])).toEqual([]);
    expect(lacking("vaduz", ["de"])).toEqual([]);
  });
});

describe("whose authorities a question is about", () => {
  it.each([
    ["/government/zurich", "I need a passport", "zurich"],
    ["/zurich", "I want to open a café", "zurich"],
    ["/vaduz/for/home", "the rubbish is not collected", "vaduz"],
    ["/government/canton-zurich", "Anmeldung in Zürich", "canton-zurich"],
    ["/government/switzerland", "I live in Zürich and want a dog", "zurich"],
    ["/government/zurich", "how do I move to Vaduz", "vaduz"],
    ["/government/zurich", "how do I move to Schaan", "liechtenstein"],
    ["/government/liechtenstein", "a dog in Vaduz", "vaduz"],
    ["/government/vaduz", "passport for Liechtenstein", "vaduz"],
    ["/government/liechtenstein", "tax return", "liechtenstein"],
    ["/places/switzerland/bern/x", "tax return", "switzerland"],
    ["/places/switzerland/zurich/bezirk-winterthur/winterthur", "tax return", "canton-zurich"],
    ["/statistics", "Passport for Liechtenstein", "liechtenstein"],
    ["/statistics", "I need a passport", "zurich"],
    ["/san-francisco", "I need a passport", "san-francisco"],
    ["/statistics", "a dog in San Francisco", "san-francisco"],
  ])("%s, %s: %s", (path, question, place) => {
    expect(governmentAbout(path, question)?.id).toBe(place);
  });

  it("leaves a place that is not written out to its country, or to nobody", () => {
    expect(governmentFor("switzerland/geneva")?.id).toBe("switzerland");
    expect(governmentFor("netherlands/amsterdam")).toBeNull();
    expect(governmentFor(null)).toBeNull();
  });
});
