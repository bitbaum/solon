import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { helpCards, helpSaid, helpWritten, likelyDealings } from "@/lib/assistant/government";
import { MOST_NEEDED, NEEDS } from "@/lib/config/services/help";
import { GOVERNMENTS, governmentOf, processById, ZURICH } from "../governments";
import { HELPERS, helpersOf, mostNeeded, needsOf, needsSaid, needsWith } from "../help";
import { factsOf, look, pageChanged } from "../watch";
import { readable } from "../watch-page";

const at = (id: string) => governmentOf(id)!;
const said = (place: string, words: string) => needsSaid(at(place), words).map((n) => n.need.id);

describe("who helps beside the authorities", () => {
  it("is whole, in the languages of its place, and rests on its own page", () => {
    expect(new Set(HELPERS.map((h) => h.id)).size).toBe(HELPERS.length);
    const needs = NEEDS.map((n) => n.id);
    for (const h of HELPERS) {
      expect(h.id).toMatch(/^help-/);
      expect(h.needs.length, h.id).toBeGreaterThan(0);
      expect(h.needs.filter((n) => !needs.includes(n))).toEqual([]);
      for (const text of [h.does, h.terms, h.when])
        if (text) expect(Boolean(text.en && text.de), h.id).toBe(true);
      for (const url of [h.url, h.source]) expect(url).toMatch(/^https:\/\//);
    }
  });

  it("names only dealings that exist, and every need with a dealing in each place it is shown", () => {
    const ids = [...NEEDS.flatMap((n) => n.dealings), ...MOST_NEEDED.flat()];
    expect(ids.filter((id) => !processById(id))).toEqual([]);
  });

  it("is a place's own and that of the levels above, never another country's", () => {
    const names = (place: string) => helpersOf(at(place)).map((h) => h.id);
    expect(names("zurich")).toEqual(
      expect.arrayContaining(["help-notschlafstellen", "help-essen-fuer-alle", "help-143"]),
    );
    expect(names("canton-zurich")).not.toContain("help-notschlafstellen");
    expect(names("switzerland")).not.toContain("help-essen-fuer-alle");
    expect(names("vaduz")).toContain("help-li-caritas");
    expect(names("vaduz")).not.toContain("help-essen-fuer-alle");
  });

  it("stands on the pages of the dealings it bears on", () => {
    expect(needsWith(ZURICH, "social-assistance").map((n) => n.need.id)).toEqual([
      "food",
      "sleep",
      "money",
    ]);
    expect(needsWith(ZURICH, "dog")).toEqual([]);
  });
});

describe("a need in a person's own words", () => {
  it("does not take being unsure for being unsafe", () => {
    expect(said("zurich", "Ich bin nicht sicher, ob ich eine Bewilligung brauche")).toEqual([]);
  });

  it.each([
    ["zurich", "I'm hungry and have no money for food", "food"],
    ["zurich", "ich weiss nicht wo ich heute schlafen kann", "sleep"],
    ["zurich", "у меня нет страховки, нужен врач", "doctor"],
    ["zurich", "ich habe Schulden", "money"],
    ["zurich", "I don't feel safe walking home at night", "safety"],
    ["zurich", "ein Mann verfolgt mich", "safety"],
    ["vaduz", "I need a bodyguard", "safety"],
    ["vaduz", "I can't pay my debts", "money"],
    ["vaduz", "wir wollen uns scheiden lassen", "separation"],
  ])("%s: %s", (place, words, need) => {
    expect(said(place, words)).toContain(need);
    expect(helpCards(words, "en", at(place)).map((c) => c.href)).toContain(
      `/government/${place}/help/${need}`,
    );
  });
  it.each([
    "I want to open a restaurant",
    "how do I register my dog",
    "Umzug von Bern nach Zürich",
    "my child starts school",
    "how do I get a building permit",
  ])("%s: none", (words) => {
    expect(said("zurich", words)).toEqual([]);
  });

  it("is answered with who helps and with what the authorities owe, before any model", () => {
    const text = helpSaid("I'm hungry", "en", ZURICH)
      .map((s) => s.text)
      .join("\n");
    expect(text).toContain("Essen für Alle");
    expect(text).toContain("Im Holzerhurd 60");
    expect(likelyDealings("I'm hungry", "en", ZURICH)[0]!.href).toBe(
      "/government/zurich/do/social-assistance",
    );
    expect(likelyDealings("I'm hungry", "en", at("vaduz"))[0]!.href).toBe(
      "/government/vaduz/do/li-social-help",
    );
  });
});

describe("an answer no model wrote", () => {
  it("tells somebody without a bed where to go tonight", () => {
    const text = helpWritten("Мне негде ночевать сегодня", "ru", ZURICH)!;
    expect(text).toContain("Rosengartenstrasse");
    expect(text).toContain("20:30");
    expect(text).toContain("043 244 74 88");
    expect(helpWritten("how do I register my dog", "en", ZURICH)).toBeNull();
  });
});

describe("the example under the question", () => {
  it.each(["en", "de", "fr", "it", "ru", "zh", "ja", "ko"])("names the need in %s", (locale) => {
    const words = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")).Government.examples;
    for (const place of ["zurich", "vaduz"])
      expect(said(place, words.food), words.food).toContain("food");
  });
});

describe("what most people come for", () => {
  it("is shown in every place, with that place's own dealing", () => {
    const first = (place: string) => mostNeeded(at(place), "en").map((task) => task.id);
    expect(first("zurich")[0]).toBe("tax-return");
    expect(first("vaduz")).toContain("vaduz-certificates");
    for (const g of GOVERNMENTS) expect(first(g.id).length, g.id).toBeGreaterThanOrEqual(5);
  });
});

describe("the weekly check of an organisation's page", () => {
  const h = HELPERS.find((x) => x.id === "help-meditrina")!;
  const page = (text: string) => ({ text: readable(text) });
  const now = page(
    "Montag 9.00 bis 12.00 und 13.30 bis 17.00 Uhr, Weinberg\u00adstrasse 160, Tel. 044 360 28 72",
  );
  it("holds its number, street and hours, and notices when one goes", () => {
    expect(factsOf(h)).toEqual(expect.arrayContaining(["says 044 360 28 72", "says 13.30"]));
    const before = look(h, [now]);
    expect(before.holds).toContain("says Weinbergstrasse 160");
    expect(pageChanged(h, { [h.id]: before })).toBe(false);
    const after = look(h, [page("Neu: Seestrasse 1, 044 360 28 72")], before);
    expect(after.lost).toContain("says Weinbergstrasse 160");
    expect(pageChanged(h, { [h.id]: after })).toBe(true);
  });
});
