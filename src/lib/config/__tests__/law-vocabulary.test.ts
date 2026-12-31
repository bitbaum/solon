/**
 * The vocabularies are content the misfit check reads blindly, so the content
 * is held to its shape here: known authorities, a source that was read, keys
 * that are unique, and forms a text could actually contain.
 */
import { describe, expect, it } from "vitest";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { LAW_VOCABULARY, VOCABULARY_KINDS, vocabularyOf } from "@/lib/config/law/vocabulary";

describe("law vocabularies", () => {
  it("are one per authority Solon knows, each with the text it was read from", () => {
    const keys = LAW_VOCABULARY.map((v) => v.authority);
    expect(new Set(keys).size).toBe(keys.length);
    for (const vocabulary of LAW_VOCABULARY) {
      expect(
        LAW_AUTHORITIES.some((a) => a.key === vocabulary.authority),
        vocabulary.authority,
      ).toBe(true);
      expect(vocabulary.source.url).toMatch(/^https:\/\//);
      expect(vocabulary.source.readOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(vocabulary.terms.length).toBeGreaterThan(0);
    }
  });

  it("hold terms with unique keys, a known kind and forms that are words", () => {
    for (const vocabulary of LAW_VOCABULARY) {
      const keys = vocabulary.terms.map((t) => t.key);
      expect(new Set(keys).size, vocabulary.authority).toBe(keys.length);
      for (const term of vocabulary.terms) {
        expect(VOCABULARY_KINDS).toContain(term.kind);
        // `place:` keys are kept for the names read from Places.
        expect(term.key).not.toMatch(/^place:/);
        const forms = Object.values(term.forms).flat();
        expect(forms.length, term.key).toBeGreaterThan(0);
        for (const form of forms) {
          expect(form.replace(/\*$/, "").trim().length, `${term.key}: ${form}`).toBeGreaterThan(2);
          expect(form.slice(0, -1), `${term.key}: ${form}`).not.toContain("*");
        }
      }
    }
  });

  it("answer null for an authority nothing is recorded for", () => {
    expect(vocabularyOf("no-such-authority")).toBeNull();
  });
});
