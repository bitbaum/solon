import { describe, expect, it } from "vitest";
import { MODEL_TEXTS } from "@/lib/config/law/models";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { LICENCES } from "@/lib/config/places/licences";
import { locales } from "@/i18n/routing";
import { findChoices, marksIn, resolveChoice } from "../choices";

describe("the marks a template leaves in its text", () => {
  it("reads a choice with its options and a blank to fill in", () => {
    const text = "Within [[Days to decide: 30 | 60 | 90]] days, by [[The body]].";
    expect(marksIn(text)).toEqual([
      { start: 7, end: 39, label: "Days to decide", options: ["30", "60", "90"] },
      { start: 49, end: 61, label: "The body", options: [] },
    ]);
  });

  it("keeps a colon inside an option, and reads no mark in ordinary brackets", () => {
    const [mark] = marksIn("[[When: at once: no delay | later]]");
    expect(mark?.options).toEqual(["at once: no delay", "later"]);
    expect(marksIn("See [1] and [[]] and [[ | ]].")).toEqual([]);
  });

  it("finds every open choice of a text with the provision that carries it", () => {
    const open = findChoices([
      { id: "art_1", heading: "Art. 1", text: "No mark here." },
      { id: "art_2", heading: "Art. 2", text: "[[A: x | y]] and [[B]]." },
    ]);
    expect(open.map((c) => [c.provision, c.label])).toEqual([
      ["art_2", "A"],
      ["art_2", "B"],
    ]);
  });

  it("resolves a choice by replacing the mark, so the count falls by one", () => {
    const text = "For [[Months: 12 | 24]] months, then [[Months: 12 | 24]] more.";
    const once = resolveChoice(text, { label: "Months" }, "24")!;
    expect(once).toBe("For 24 months, then [[Months: 12 | 24]] more.");
    expect(marksIn(once)).toHaveLength(1);
    expect(resolveChoice(text, { label: "Months", nth: 1 }, "12")).toBe(
      "For [[Months: 12 | 24]] months, then 12 more.",
    );
  });

  it("answers null for a mark that is gone, and never writes a new mark", () => {
    expect(resolveChoice("No mark.", { label: "Months" }, "24")).toBeNull();
    expect(resolveChoice("[[A]]", { label: "A" }, "  ")).toBeNull();
    expect(resolveChoice("[[A]]", { label: "A" }, "the [[Council]]")).toBe("the Council");
  });
});

describe("the model texts held here", () => {
  it("belong to an authority that publishes model texts, under a licence of the policy", () => {
    for (const text of MODEL_TEXTS) {
      expect(LAW_AUTHORITIES.find((a) => a.key === text.authority)?.models, text.ref).toBe(true);
      expect(
        LICENCES.some((l) => l.spdx === text.licenceSpdx),
        text.ref,
      ).toBe(true);
    }
    expect(new Set(MODEL_TEXTS.map((t) => t.ref)).size).toBe(MODEL_TEXTS.length);
  });

  it("say who wrote and who paid for each, in every language", () => {
    for (const text of MODEL_TEXTS) {
      for (const field of [text.summary, text.author, text.funding, text.review]) {
        for (const locale of locales) expect(field[locale], `${text.ref} ${locale}`).toBeTruthy();
      }
    }
  });

  it("hold an empty act, and a template whose every mark reads and whose anchors are unique", () => {
    expect(MODEL_TEXTS.some((t) => t.provisions.length === 0)).toBe(true);
    for (const text of MODEL_TEXTS) {
      const paths = text.provisions.map((p) => p.path);
      expect(new Set(paths).size).toBe(paths.length);
      for (const p of text.provisions) {
        // Every "[[" of the text is a mark the reader understands.
        expect(marksIn(p.text).length, `${text.ref} ${p.path}`).toBe(p.text.split("[[").length - 1);
        expect(/^[A-Za-z0-9_.-]{1,80}$/.test(p.path)).toBe(true);
      }
    }
    const template = MODEL_TEXTS.find((t) => t.provisions.length > 0)!;
    const open = findChoices(template.provisions.map((p) => ({ id: p.path, ...p })));
    expect(open.length).toBeGreaterThan(0);
    expect(open.some((c) => c.options.length > 1)).toBe(true);
    expect(open.some((c) => c.options.length === 0)).toBe(true);
    expect(template.provisions.some((p) => p.commentary)).toBe(true);
  });
});
