import { describe, expect, it } from "vitest";
import { ideaOf, ideasQuery, questionIdeas, stemOf } from "../stems";

describe("the person's own words as a search", () => {
  it("the question that found nothing on 2026-11-29 becomes kündig, frist and miet", () => {
    const ideas = questionIdeas("Welche Kündigungsfrist gilt hier für Mieter?");
    expect(ideas).toEqual([
      { stem: "kündigungsfrist", parts: ["kündig", "frist"] },
      { stem: "miet" },
    ]);
    // Art. 266a OR holds "Frist", "kündigen" and "Miete", not "Kündigungsfrist" or "Mieter".
    expect(ideasQuery(ideas)).toBe(
      "((kündigungsfrist:* | kuendigungsfrist:*) | ((kündig:* | kuendig:*) & frist:*)) & miet:*",
    );
  });

  it("sheds endings but never below four letters", () => {
    expect(stemOf("wohnung")).toBe("wohn");
    expect(stemOf("mieter")).toBe("miet");
    expect(stemOf("hunde")).toBe("hund");
    expect(stemOf("locazione")).toBe("locazion");
    expect(stemOf("lohn")).toBe("lohn");
    expect(stemOf("alter")).toBe("alter");
  });

  it("splits a compound at a head noun, dropping the joining s", () => {
    expect(ideaOf("leinenpflicht")).toEqual({ stem: "leinenpflicht", parts: ["lein", "pflicht"] });
    expect(ideaOf("probezeit")).toEqual({ stem: "probezeit", parts: ["prob", "zeit"] });
    expect(ideaOf("arbeitsvertrag")).toEqual({
      stem: "arbeitsvertrag",
      parts: ["arbeit", "vertrag"],
    });
    // A head noun on its own, or after too short a start, is one word.
    expect(ideaOf("frist")).toEqual({ stem: "frist" });
    expect(ideaOf("abfrist")).toEqual({ stem: "abfrist" });
  });

  it("leaves out question words, articles and 'here' in four languages", () => {
    expect(questionIdeas("Wie lange ist die Probezeit bei einem Arbeitsvertrag?")).toEqual([
      { stem: "probezeit", parts: ["prob", "zeit"] },
      { stem: "arbeitsvertrag", parts: ["arbeit", "vertrag"] },
    ]);
    expect(questionIdeas("Quel est le délai de résiliation pour le locataire ?")).toEqual([
      // Prefixes: "déla" finds délai and délais, "résili" résiliation and résilier.
      { stem: "déla" },
      { stem: "résili" },
      { stem: "locatair" },
    ]);
    expect(questionIdeas("what is the notice period here")).toEqual([
      { stem: "notic" },
      { stem: "period" },
    ]);
  });

  it("asks for nothing when the question has fewer than two ideas", () => {
    expect(ideasQuery(questionIdeas("Und die Frist?"))).toBe("");
    expect(ideasQuery(questionIdeas("?"))).toBe("");
  });

  it("keeps at most four ideas and none twice", () => {
    const ideas = questionIdeas("Hund Hunde Leine Wald Feld Wiese Park");
    expect(ideas.map((i) => i.stem)).toEqual(["hund", "lein", "wald", "feld"]);
  });

  it("builds the query from letters only: nothing typed can change its shape", () => {
    const query = ideasQuery(questionIdeas("miete:* | ') & !frist <-> (kündigung"));
    expect(query).toBe("miet:* & frist:* & (kündig:* | kuendig:*)");
    expect(query).not.toMatch(/[!'<>]/);
  });
});
