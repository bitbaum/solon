import { describe, expect, it } from "vitest";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { faultSource } from "@/lib/config/law/fault-sources";
import { faultCounts, faultsAt, faultsOfAct, LAW_FAULTS } from "..";
import { asArticle, faultOf } from "../check";
import { citationsOf, namesOf } from "../cite";
import { code, letterCode } from "../lean";
import { articlesOfFile, readArticle } from "../read";
import { FAULT_KINDS } from "../types";

describe("the structure of an article", () => {
  it("reads paragraphs, letters and what is repealed", () => {
    const a = readArticle(
      "16a",
      "# Art. 16a Titel\n\n1) Text.\n\n2) Wenn:\n\n- a) eins; und\n\nb) zwei.\n\n    - 1. tiefer\n\n3) Aufgehoben\n",
    );
    expect(a.heading).toBe("Art. 16a Titel");
    expect([...a.paragraphs.keys()]).toEqual(["1", "2", "3"]);
    // The copy sometimes drops the list mark: "b)" is still a letter.
    expect([...a.paragraphs.get("2")!.letters.keys()]).toEqual(["a", "b"]);
    expect(a.paragraphs.get("3")!.repealed).toBe(true);
    expect(a.repealed).toBe(false);
  });

  it("reads a file that holds several repealed articles", () => {
    expect(articlesOfFile("art-050-bis-52.md")).toEqual(["50", "51", "52"]);
    expect(articlesOfFile("art-013bis.md")).toEqual(["13bis"]);
    expect(readArticle("50", "# Art. 50 bis 52\n\nAufgehoben\n").repealed).toBe(true);
  });
});

describe("references", () => {
  const targets = (text: string) => citationsOf(text).flatMap((c) => c.targets);

  it("ties each paragraph to its article in a long list", () => {
    expect(targets("Art. 10, 13 Abs. 1, 17 und 22 Abs. 4.")).toEqual([
      { article: "10" },
      { article: "13", paragraph: "1" },
      { article: "13", paragraph: "17", later: true },
      { article: "22", paragraph: "4" },
    ]);
  });

  it("marks the ends of a range", () => {
    expect(targets("Art. 13 bis 58 gelten.")).toEqual([
      { article: "13", range: true },
      { article: "58", range: true },
    ]);
  });

  it("knows which act is meant, and says so when it does not", () => {
    const act = (text: string) => citationsOf(text)[0]!.act;
    expect(act("nach Art. 23 absolvieren")).toEqual({ kind: "self" });
    expect(act("nach Art. 3 dieses Gesetzes")).toEqual({ kind: "self" });
    expect(act("nach Art. 46 Abs. 3 BBG erforderlich")).toEqual({ kind: "name", value: "BBG" });
    expect(
      act("Art. 18 des Gesetzes vom 13. September 2000 über Mietbeiträge, LGBl. 2000 Nr. 202"),
    ).toEqual({
      kind: "lgbl",
      value: "2000.202",
    });
    expect(act("Art. 9 Abs. 1 der Verordnung (EU) 2016/679")).toEqual({
      kind: "name",
      value: "Verordnung",
    });
  });

  it("reads an act's own short names", () => {
    expect(namesOf("Gesetz vom 1. Mai 2010 (Finanzhaushaltsgesetz; FHG)")).toEqual([
      "Finanzhaushaltsgesetz",
      "Finanzhaushaltsgesetzes",
      "FHG",
    ]);
  });
});

describe("what is broken", () => {
  const act = new Map([
    ["1", readArticle("1", "Text ohne Absätze.")],
    ["2", readArticle("2", "1) Eins.\n\n2) Aufgehoben")],
    ["3", readArticle("3", "Aufgehoben")],
  ]);

  it("names what is missing or repealed", () => {
    expect(faultOf(act, { article: "4" })).toEqual({ kind: "missing", part: "article" });
    expect(faultOf(act, { article: "3" })).toEqual({ kind: "repealed", part: "article" });
    expect(faultOf(act, { article: "2", paragraph: "2" })).toEqual({
      kind: "repealed",
      part: "paragraph",
    });
    expect(faultOf(act, { article: "2", paragraph: "3" })?.kind).toBe("missing");
    expect(faultOf(act, { article: "2", paragraph: "1" })).toBeNull();
  });

  it("lets a range end on a repealed article, and Abs. 1 of an unnumbered one", () => {
    expect(faultOf(act, { article: "3", range: true })).toBeNull();
    expect(faultOf(act, { article: "1", paragraph: "1" })).toBeNull();
  });

  it("reads a number after a paragraph as an article when it is no paragraph", () => {
    expect(asArticle(act, { article: "2", paragraph: "3", later: true })).toEqual({ article: "3" });
    expect(asArticle(act, { article: "2", paragraph: "2", later: true })).toEqual({
      article: "2",
      paragraph: "2",
    });
  });
});

describe("the code Lean reads", () => {
  it("gives every number its own", () => {
    const all = ["5", "5a", "5b", "5bis", "5ter", "6", "63bis"].map(code);
    expect(new Set(all).size).toBe(all.length);
    expect(code("1")).toBe(64);
    expect(letterCode("b")).toBe(2);
  });
});

describe("the errors Solon shows", () => {
  it("each has a place, a kind and a source Solon knows, and says something", () => {
    const places = new Set(LAW_AUTHORITIES.map((a) => a.key));
    for (const f of LAW_FAULTS) {
      expect(places.has(f.authority), f.id).toBe(true);
      expect(FAULT_KINDS, f.id).toContain(f.kind);
      expect(faultSource(f.source), f.id).toBeDefined();
      expect(Boolean(f.act && f.article && (f.words || f.note)), f.id).toBe(true);
    }
    expect(new Set(LAW_FAULTS.map((f) => f.id)).size).toBe(LAW_FAULTS.length);
    expect(faultCounts().reduce((n, [, c]) => n + c, 0)).toBe(LAW_FAULTS.length);
  });

  it("finds the error in the article it stands in", () => {
    const faults = faultsOfAct("li", "232.11");
    expect(faultsAt(faults, "art_63a").map((f) => f.words)).toEqual(["Art. 13 Abs. 2a"]);
    expect(faultsAt(faults, "art_63")).toEqual([]);
    expect(faultsOfAct("li", null)).toEqual([]);
  });
});
