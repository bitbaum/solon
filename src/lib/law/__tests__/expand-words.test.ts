import { createVocabulary } from "@bitbaum/searchkit";
import { describe, expect, it } from "vitest";
import { expandWords, type LawVocabulary } from "../find";

const titles = ["und", "bund", "mund", "hundegesetz", "mietzins", "zurich"];
const law: LawVocabulary = {
  vocab: createVocabulary(titles),
  written: new Map(titles.map((w) => [w, w === "zurich" ? "zürich" : w])),
};
const spellings = (typed: string) => expandWords(typed, law).perWord.map((w) => w.spellings);

describe("the words asked for when a person types", () => {
  it("takes a word the law knows as it is: Hund is not a slip for und or Bund", () => {
    expect(spellings("Hund")).toEqual([["hund"]]);
  });

  it("still corrects a word no title begins with", () => {
    expect(spellings("Mietzis")[0]).toContain("mietzins");
  });

  it("adds the umlaut the law writes", () => {
    expect(spellings("Zurich")).toEqual([["zurich", "zürich"]]);
  });
});
