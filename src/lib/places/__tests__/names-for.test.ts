import { createVocabulary, words } from "@bitbaum/searchkit";
import { describe, expect, it } from "vitest";
import { foldName } from "../fold";
import { namesFor } from "../search";

const all = [
  "Narva-Jõesuu",
  "Narva",
  "Vana-Narva",
  "Zürich",
  "Bezirk Zürich",
  "Bezirk Meilen",
  "Vaduz",
];
const known = {
  vocab: createVocabulary(all.flatMap((name) => words(name))),
  names: all.map((name) => ({ name, folded: foldName(name) })),
};

describe("the names a search reaches", () => {
  it("puts the name itself first, then those that begin with it, then those that hold it", () => {
    expect(namesFor("narva", known)).toEqual(["Narva", "Narva-Jõesuu", "Vana-Narva"]);
  });

  it("forgives a missing umlaut, a slip, and a word no name holds", () => {
    expect(namesFor("Zuerich", known)[0]).toBe("Zürich");
    expect(namesFor("vaduzz", known)).toEqual(["Vaduz"]);
    expect(namesFor("bezirk meilne", known)).toEqual(["Bezirk Meilen"]);
    expect(namesFor("qqqqqq", known)).toEqual([]);
  });

  it("takes a percent sign as itself", () => {
    expect(namesFor("%", known)).toEqual([]);
  });
});
