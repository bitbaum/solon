import { describe, expect, it } from "vitest";
import { votesOfRows } from "../landtag-li";
import { nameKey, partiesOfPage, partyOf } from "../elections-li";
import { names, passedOn, voteOf } from "../match";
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
    const [a, b] = votesOfRows([...old, ...recent], record).votes;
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

  it("reads past the slips the files hold", () => {
    const slips = [
      "Trakandum 17:",
      "Abänderung des Strafge-",
      "setzbuches; 2. Lesung",
      "- Schlussabstimmung",
      "(02.10.2015 / 09:43:51)",
      "Anwesend: 2",
      "Ja: : 1",
      "Ja: Stimmende: 1",
      "1Anna Beispiel",
      "Nein Stimmende: 1",
      "1 Karl Vorlage",
    ];
    const { votes } = votesOfRows([...recent, ...slips], record);
    expect(votes[1]).toMatchObject({
      matter: "Abänderung des Strafgesetzbuches; 2. Lesung",
      totals: { yes: 1, no: 1 },
    });
  });

  it("refuses the vote whose lists do not add up, and keeps the others", () => {
    const { votes, refused } = votesOfRows([...old.slice(0, -1), ...recent], record);
    expect(refused).toEqual([{ takenAt: "2013-09-04T12:48:06", why: "1 no stated, 0 listed" }]);
    expect(votes).toHaveLength(1);
  });
});

it("keeps how each group voted, and counts who has none apart", () => {
  const [vote] = votesOfRows(old, record).votes;
  const groups = byGroup(vote!.ballots, (name) => (name.startsWith("Karl") ? null : "A"));
  expect(groups).toEqual([
    { group: "A", yes: 2, no: 0, abstain: 0, absent: 0 },
    { group: null, yes: 0, no: 1, abstain: 0, absent: 0 },
  ]);
  expect(JSON.stringify(groups)).not.toContain("Muster");
});

it("reads the party a candidate stood for, under any spelling of the name", () => {
  const flag = (n: number, t: string) =>
    `<li><a href="/k" id="content_repFlags_a_${n}">${t}</a></li>`;
  const person = (last: string, first: string) =>
    `<a class="x" href="/kandidat/1/a-b"><span class="y"><span>${last} <br/>${first}</span><span>Beruf</span></span></a>`;
  const parties = partiesOfPage(
    `${flag(0, "Alle")}${flag(1, "AA")}${flag(2, "BB")}<div>AA</div><div>${person("Muster", "Jürg")}</div><div>BB</div><div>${person("Beispiel-Probe", "Anna (Anni)")}</div>`,
  );
  expect(parties.get(nameKey("Juerg Muster"))).toBe("AA");
  expect(partyOf("Beispiel Probe Anna", parties)).toBe("BB");
  expect(partyOf("Beispiel Anni", parties)).toBe("BB");
  expect(partyOf("Muster Karl", parties)).toBeNull();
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

  it("takes the vote whose question names it, never another law's from the same package", () => {
    const vote = (question: string, time: string) => ({
      matter: "Abänderung des Mediengesetzes und des Baugesetzes sowie weiterer Gesetze",
      question,
      final: true,
      takenAt: `2026-05-08T${time}`,
    });
    const media = vote("Schlussabstimmung über das Mediengesetz", "10:00:00");
    const all = [media, vote("Schlussabstimmung über das Polizeigesetz", "10:01:00")];
    const law = (name: string) => `Gesetz vom 8. Mai 2026 über die Abänderung des ${name}`;
    expect(voteOf(law("Mediengesetzes"), all)).toBe(media);
    expect(voteOf(law("Baugesetzes"), all)).toBeNull();
    const plain = vote("Schlussabstimmung", "10:02:00");
    expect(voteOf(law("Baugesetzes"), [...all, plain])).toBe(plain);
  });
});
