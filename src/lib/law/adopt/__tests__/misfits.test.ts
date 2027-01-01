/**
 * Misfits on a small invented law: what the model's text names, what the
 * target has under the same idea, and the difference between "nothing found"
 * and "not checked". No real authority is named: the check reads only the
 * vocabularies it is given.
 */
import { describe, expect, it } from "vitest";
import { findMisfits, type DraftProvision, type Vocabulary } from "../misfits";

const HARBOUR_ACT: DraftProvision[] = [
  { id: "art_1", heading: "Art. 1", text: "This act governs the harbour." },
  {
    id: "art_2",
    heading: "Art. 2",
    text: "The Duke appoints the harbour master on a proposal of the Diet.\nWhat the Dukes decide is final.",
  },
  { id: "art_3", heading: "Art. 3", text: "The fee is 20 crowns. The Dietary Board is heard." },
  { id: "art_4", heading: "Art. 4", text: "Appeals go to the High Court of Islandia." },
];

const ISLANDIA: Vocabulary = {
  authority: "model",
  terms: [
    { key: "duke", kind: "office", concept: "head_of_state", forms: { en: ["Duke*"] } },
    { key: "diet", kind: "institution", concept: "parliament", forms: { en: ["Diet"] } },
    { key: "crown", kind: "currency", concept: "currency", forms: { en: ["crown", "crowns"] } },
    { key: "court", kind: "institution", forms: { en: ["High Court"] } },
    { key: "place:self", kind: "place", concept: "self", forms: { en: ["Islandia"] } },
  ],
};

const MAINLAND: Vocabulary = {
  authority: "target",
  terms: [
    { key: "president", kind: "office", concept: "head_of_state", forms: { xx: ["Presidentas"] } },
    { key: "assembly", kind: "institution", concept: "parliament", forms: { en: ["Assembly"] } },
    { key: "crown", kind: "currency", concept: "currency", forms: { en: ["crowns"] } },
    { key: "place:self", kind: "place", concept: "self", forms: { en: ["Mainland"] } },
  ],
};

const check = (
  target: Vocabulary | null,
  provisions = HARBOUR_ACT,
  model: Vocabulary | null = ISLANDIA,
) => findMisfits({ provisions, lang: "en", model, target });

describe("findMisfits", () => {
  it("lists the provisions that name what is the model's own, with what they name", () => {
    const report = check(MAINLAND);
    if (!report.checked) throw new Error("expected a check");
    expect(report.misfits.map((m) => m.provision)).toEqual(["art_2", "art_4"]);
    const [second] = report.misfits;
    expect(second!.names.map((n) => [n.term, n.count])).toEqual([
      ["duke", 2],
      ["diet", 1],
    ]);
    // `Duke*` takes the word's endings with it; the marks are where the words stand, in order.
    expect(second!.names[0]!.found).toEqual(["Duke", "Dukes"]);
    expect(second!.marks.map((m) => second && HARBOUR_ACT[1]!.text.slice(m.start, m.end))).toEqual([
      "Duke",
      "Diet",
      "Dukes",
    ]);
  });

  it("says what the target calls its own, in the draft's language or else in the one it has", () => {
    const report = check(MAINLAND);
    if (!report.checked) throw new Error("expected a check");
    const names = report.misfits.flatMap((m) => m.names);
    expect(names.find((n) => n.term === "diet")?.targetCalls).toEqual({
      text: "Assembly",
      lang: "en",
    });
    expect(names.find((n) => n.term === "duke")?.targetCalls).toEqual({
      text: "Presidentas",
      lang: "xx",
    });
    expect(names.find((n) => n.term === "court")?.targetCalls).toBeNull();
    expect(names.find((n) => n.term === "place:self")?.targetCalls?.text).toBe("Mainland");
  });

  it("does not count a word the target uses for the same thing, nor a longer word that only starts alike", () => {
    const report = check(MAINLAND);
    if (!report.checked) throw new Error("expected a check");
    // Both places count in crowns, and "Dietary" is not the Diet.
    expect(report.misfits.some((m) => m.provision === "art_3")).toBe(false);
    expect(report.byTerm.map((t) => t.term)).not.toContain("crown");
  });

  it("counts, per name, the provisions that still carry it", () => {
    const report = check(MAINLAND);
    if (!report.checked) throw new Error("expected a check");
    expect(report.byTerm).toEqual([
      { term: "diet", kind: "institution", name: "Diet", provisions: 1 },
      { term: "duke", kind: "office", name: "Duke", provisions: 1 },
      { term: "court", kind: "institution", name: "High Court", provisions: 1 },
      { term: "place:self", kind: "place", name: "Islandia", provisions: 1 },
    ]);
    expect(report.covers.sort()).toEqual(["currency", "institution", "office", "place"]);
  });

  it("shows every name when nothing is recorded for the target, and says so", () => {
    const report = check(null);
    if (!report.checked) throw new Error("expected a check");
    expect(report.targetKnown).toBe(false);
    expect(report.misfits.map((m) => m.provision)).toEqual(["art_2", "art_3", "art_4"]);
    expect(report.misfits.flatMap((m) => m.names).every((n) => n.targetCalls === null)).toBe(true);
  });

  it("says the text was not checked when the model has no vocabulary, or none in the draft's language", () => {
    expect(check(MAINLAND, HARBOUR_ACT, null)).toEqual({ checked: false });
    expect(check(MAINLAND, HARBOUR_ACT, { authority: "model", terms: [] })).toEqual({
      checked: false,
    });
    expect(
      findMisfits({ provisions: HARBOUR_ACT, lang: "fr", model: ISLANDIA, target: MAINLAND }),
    ).toEqual({
      checked: false,
    });
  });

  it("finds nothing once the words are replaced or the provision is gone", () => {
    const adapted = [
      HARBOUR_ACT[0]!,
      {
        ...HARBOUR_ACT[1]!,
        text: "The President appoints the harbour master on a proposal of the Assembly.",
      },
      HARBOUR_ACT[2]!,
    ];
    const report = check(MAINLAND, adapted);
    expect(report).toMatchObject({ checked: true, misfits: [], byTerm: [] });
  });

  it("reads a longer name as itself, never as the shorter one inside it", () => {
    const model: Vocabulary = {
      authority: "model",
      terms: [
        { key: "court", kind: "institution", forms: { en: ["Court"] } },
        { key: "high-court", kind: "institution", forms: { en: ["High Court"] } },
      ],
    };
    const report = check(
      null,
      [{ id: "a", heading: "A", text: "The High Court sits; the Court rises." }],
      model,
    );
    if (!report.checked) throw new Error("expected a check");
    expect(report.misfits[0]!.marks.map((m) => m.term)).toEqual(["high-court", "court"]);
  });

  it("finds a name in a script written without spaces", () => {
    const model: Vocabulary = {
      authority: "model",
      terms: [{ key: "diet", kind: "institution", forms: { ja: ["国会"] } }],
    };
    const report = findMisfits({
      provisions: [{ id: "a", heading: "第一条", text: "法律は国会が定める。" }],
      lang: "ja",
      model,
      target: null,
    });
    expect(report.checked && report.misfits[0]?.names[0]?.count).toBe(1);
  });
});
