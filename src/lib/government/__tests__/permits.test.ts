import { describe, expect, it } from "vitest";
import {
  PERMIT_NAMES,
  RESIDENCE_PERMITS,
  PROCESSES,
  ruleFor,
} from "@/lib/config/services/zurich/processes";
import { everydayOf } from "@/lib/law/ask/everyday";
import { paperPdf } from "@/lib/law/amend/letter-pdf";
import { isComplete, minutes, statutes, type AssociationInput } from "../association";
import { FORMS } from "../forms";
import { permitGuide } from "../permit-guide";
import { answerMessages } from "@/lib/law/ask/answer";
import { findInZurich, processById } from "../zurich";

const refs = (question: string) => everydayOf(question)?.refs.map((r) => `${r.act}/${r.article}`);

describe("what a permit changes", () => {
  it("is answered for every permit wherever it is answered at all, in both languages", () => {
    const with_ = PROCESSES.filter((p) => p.permits);
    expect(with_.map((p) => p.id)).toEqual(
      expect.arrayContaining(["sole-business", "gmbh", "restaurant", "association"]),
    );
    for (const p of with_)
      for (const permit of RESIDENCE_PERMITS) {
        const rule = ruleFor(p.permits, permit);
        expect(rule, `${p.id} ${permit}`).not.toBeNull();
        expect(Boolean(rule!.text.en && rule!.text.de && PERMIT_NAMES[permit].de)).toBe(true);
        expect(Boolean(rule!.law?.length || rule!.links?.length)).toBe(true);
        for (const id of rule!.instead ?? []) expect(processById(id), id).not.toBeNull();
      }
  });

  it("says no to a company with an N permit, and to ask first for an association", () => {
    expect(ruleFor(processById("gmbh")!.permits, "n")!.verdict).toBe("no");
    const rule = ruleFor(processById("association")!.permits, "n")!;
    expect(rule.verdict).toBe("ask");
    expect(rule.letter!.text).toContain("sechs Stunden pro Woche");
  });
});

describe("the words people use", () => {
  it.each([
    ["Can I open a business or a Verein in Zurich with status N", ["association", "gmbh"]],
    ["open a business", ["gmbh"]],
    ["open a verein", ["association"]],
    ["start a business as an asylum seeker", ["gmbh"]],
    ["Verein gründen", ["association"]],
    ["work permit N", ["asylum-work"]],
    ["start a club", ["association"]],
    ["Firma gründen", ["sole-business"]],
  ])("finds the page for: %s", (need, ids) => {
    const found = findInZurich(need, "en").tasks.map((t) => t.id);
    expect(found).toEqual(expect.arrayContaining(ids));
  });

  it("takes the question to the law that settles it", () => {
    expect(
      refs("In Zurich, can a person with an N permit (asylum seeker) start a business?"),
    ).toEqual(expect.arrayContaining(["142.31/43", "142.201/52", "142.20/11"]));
    expect(refs("Darf ich mit Ausweis N einen Verein gründen?")).toEqual(
      expect.arrayContaining(["142.31/43", "210/60"]),
    );
    expect(refs("Can I be self-employed with status F?")).toContain("142.201/65");
    expect(refs("Can a foreigner found a GmbH?")).toContain("142.20/19");
    expect(everydayOf("What is the speed limit?")).toBeNull();
  });
});

describe("the law answer about a permit", () => {
  it("is handed the page's own verdict, and told to agree with it", () => {
    const web = permitGuide("Can an asylum seeker with an N permit start a business or a Verein?");
    expect(web.map((w) => w.url.split("/").at(-1))).toEqual(["gmbh", "association"]);
    expect(web[0]!.text).toContain("N, asylum seeker: No.");
    // Nobody who may not found a company is told how.
    expect(web[0]!.text).not.toContain("notary");
    expect(web[1]!.text).toContain("Only after asking");
    const plan = { language: "English", authorities: ["ch"], question: "q" } as never;
    const system = answerMessages([], plan, [], web, web.length)[0]!.content as string;
    expect(system).toContain("CHECKED ANSWER: [W1] and [W2]");
    expect(answerMessages([], plan, [], web)[0]!.content).not.toContain("CHECKED ANSWER");
  });

  it("covers a job with an N permit and a business with F, and stays out of the rest", () => {
    expect(permitGuide("Can I work with status N?")[0]!.url).toContain("asylum-work");
    expect(permitGuide("Can I be self-employed with an F permit?")[0]!.text).toContain("reported");
    expect(permitGuide("Can I start a business?")).toEqual([]);
    expect(permitGuide("What is the speed limit?")).toEqual([]);
  });
});

const club: AssociationInput = {
  name: "Schachclub  Wiedikon",
  purpose: "die Förderung des Schachspiels unter Jugendlichen.",
  seat: "Zürich",
  fee: "30",
  president: "Şirin Őz",
  secretary: "Ada B",
  day: "2027-01-09",
};

describe("an association's papers", () => {
  it("state what Art. 60 of the Civil Code asks for: purpose, means, organisation", () => {
    const text = statutes(club)
      .body.map((b) => b.text)
      .join("\n");
    expect(text).toContain("«Schachclub Wiedikon»");
    expect(text).toContain("bezweckt: die Förderung des Schachspiels unter Jugendlichen.");
    expect(text).not.toContain("..");
    expect(text).toContain("Fr. 30 pro Jahr");
    for (const part of ["Mittel", "Mitgliederversammlung", "Vorstand", "Haftung"])
      expect(text).toContain(part);
    expect(text).toContain("9. Januar 2027");
  });

  it("leaves the fee to the members when none is given, or none that is a number", () => {
    for (const fee of ["", "0", "viel"])
      expect(JSON.stringify(statutes({ ...club, fee }))).toContain("ob und welche");
  });

  it("have both founders sign, and make a real file whatever the names", async () => {
    expect(minutes(club).signatures.map(([name]) => name)).toEqual(["Şirin Őz", "Ada B"]);
    expect(isComplete(club)).toBe(true);
    expect(isComplete({ ...club, secretary: " " })).toBe(false);
    for (const paper of [statutes(club), minutes(club)]) {
      const bytes = await paperPdf(paper);
      expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
    }
  });
});

describe("forms filled by speaking", () => {
  it("never let a model see or write who someone is", () => {
    const names = FORMS.flatMap((f) => f.fields.map((x) => `${f.key}.${x.name}`));
    expect(names).toEqual([
      "office-letter.subject",
      "office-letter.text",
      "association.name",
      "association.purpose",
      "association.seat",
      "association.fee",
    ]);
  });
});
