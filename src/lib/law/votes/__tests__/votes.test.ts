import { describe, expect, it } from "vitest";
import { votesOfRows } from "../landtag-li";
import { names, passedOn } from "../match";
import { byGroup } from "../types";

const record = { ref: "20130904", url: "https://example.test/a.pdf" };
// The names are invented; the layout is the one the files have.
const old = [
  "Traktandum 7:",
  "Abänderung des Jugend-",
  "gesetzes (Nr. 1/2013)",
  "- Schlussabstimmung",
  "( 4.09.2013 / 12:48:06)",
  "Anwesend: 3",
  "Ja: 2",
  "Nein: 1",
  "Ja Stimmende: 2",
  "1 J¸rg Muster",
  "2 Anna Beispiel - Probe",
  "Nein Stimmende: 1",
  "1 Karl Vorlage",
];
const recent = [
  "Traktandum 22: Abänderung des Mediengesetzes (Nr. 110/2025) [1. Lesung: 6. März 2026]",
  "Abstimmung über den Antrag",
  "12.06.2026 11:40:28",
  "Anwesend: 1",
  "Ja 1",
  "Nein 0",
  "Ja Stimmende: 1",
  "1 Anna Beispiel",
];

describe("the Landtag's files", () => {
  it("reads both layouts, one vote after another", () => {
    const [a, b] = votesOfRows([...old, ...recent], record);
    expect(a).toMatchObject({
      takenAt: "2013-09-04T12:48:06",
      matter: "Abänderung des Jugendgesetzes (Nr. 1/2013)",
      question: "Schlussabstimmung",
      final: true,
      totals: { yes: 2, no: 1, abstain: 0, absent: 0 },
    });
    expect(a!.ballots.map((x) => x.name)).toEqual([
      "Jürg Muster",
      "Anna Beispiel-Probe",
      "Karl Vorlage",
    ]);
    expect(b).toMatchObject({ question: "Abstimmung über den Antrag", final: false });
  });

  it("refuses a record whose lists do not add up to its counts", () => {
    expect(() => votesOfRows(old.slice(0, -1), record)).toThrow("1 no stated, 0 listed");
  });
});

it("keeps how each group voted, and counts who has none apart", () => {
  const [vote] = votesOfRows(old, record);
  const groups = byGroup(vote!.ballots, (name) => (name.startsWith("Karl") ? null : "A"));
  expect(groups).toEqual([
    { group: "A", yes: 2, no: 0, abstain: 0, absent: 0 },
    { group: null, yes: 0, no: 1, abstain: 0, absent: 0 },
  ]);
  expect(JSON.stringify(groups)).not.toContain("Muster");
});

describe("the law a vote passed", () => {
  it("has the day in its title", () => {
    expect(passedOn("Gesetz vom 8. Mai 2026 über die Abänderung")).toBe("2026-05-08");
    expect(passedOn("Kundmachung")).toBeNull();
  });
  it("is named by the matter", () => {
    const matter = "Abänderung des Kinder- und Jugendgesetzes (Nr. 12/2026)";
    expect(
      names(matter, "Gesetz vom 8. Mai 2026 über die Abänderung des Kinder- und Jugendgesetzes"),
    ).toBe(true);
    expect(names(matter, "Gesetz vom 8. Mai 2026 über die Abänderung des Steuergesetzes")).toBe(
      false,
    );
  });
});
