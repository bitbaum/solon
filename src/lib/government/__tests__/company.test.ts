import { describe, expect, it, vi } from "vitest";
import {
  carriesSurname,
  firmAs,
  minutes,
  missing,
  ownersOf,
  ownersReport,
  papersOf,
  partnersMissing,
  partnersPapers,
  reportsHere,
  soleMissing,
  soleRegistration,
  type CompanyInput,
  type Founder,
} from "../company";
import { companyNames, literal, nameQuery, sortNames } from "../company-names";
import type { Paper } from "@/lib/law/amend/letter-pdf";

const ana: Founder = {
  name: "Ana Beispiel",
  origin: "Zürich",
  home: "Zürich",
  born: "1990-05-04",
  pays: "15'000",
  runs: true,
  resident: true,
};
const ben: Founder = { ...ana, name: "Ben Muster", origin: "Italien", pays: "5000", runs: false };
const company: CompanyInput = {
  kind: "company",
  half: false,
  name: "Nordlicht",
  purpose: "die Entwicklung von Software.",
  seat: "Zürich",
  street: "Beispielweg 1",
  town: "8003 Zürich",
  careOf: "",
  bank: "",
  jointly: false,
  noAudit: true,
  founders: [ana, ben],
};
const text = (p: Paper) => [p.title, ...p.body.map((b) => b.text)].join("\n");
const paper = (c: CompanyInput, key: string) => papersOf(c).find((x) => x.key === key)!.paper;

describe("a GmbH's papers", () => {
  it("names the form once, however it was typed", () => {
    expect(firmAs("Nordlicht", "company")).toBe("Nordlicht GmbH");
    expect(firmAs(" Nordlicht  gmbh ", "company")).toBe("Nordlicht GmbH");
  });

  it("puts what the law asks for into the articles (OR 776)", () => {
    const t = text(paper(company, "statutes"));
    expect(t).toContain("«Nordlicht GmbH» besteht mit Sitz in Zürich");
    expect(t).toContain("Die Gesellschaft bezweckt: die Entwicklung von Software.");
    expect(t).not.toContain("Software..");
    expect(t).toContain("CHF 20'000.–");
    expect(t).toContain("200 Stammanteile mit einem Nennwert von je CHF 100.–");
    expect(t).toContain("Mitteilungen der Gesellschaft an ihre Gesellschafter");
  });

  it("gives the notary what the deed has to say (HRegV 72)", () => {
    const t = text(paper(company, "notary"));
    expect(t).toContain("150 Stammanteile zu CHF 100.–, Einlage CHF 15'000.–");
    expect(t).toContain(
      "Ana Beispiel (Heimatort oder Staatsangehörigkeit: Zürich), wohnhaft in Zürich: Geschäftsführung, mit Einzelunterschrift",
    );
    expect(t).toContain("verzichten auf die eingeschränkte Revision");
  });

  it("lists every paper the register asks for, and lets only managers sign", () => {
    const registration = paper(company, "register");
    expect(text(registration)).toContain("Öffentliche Urkunde");
    expect(registration.signatures).toEqual([["Ana Beispiel", "Geschäftsführung"]]);
    // Birthdays are not for a public file.
    expect(text(registration)).not.toMatch(/1990|geboren/);
  });

  it("adds the address declaration only at somebody else's address", () => {
    expect(papersOf(company).map((x) => x.key)).toEqual([
      "statutes",
      "notary",
      "register",
      "owners",
    ]);
    const guest = { ...company, careOf: "Treuhand Muster AG" };
    expect(papersOf(guest).at(-1)!.key).toBe("domicile");
    expect(text(paper(guest, "register"))).toContain("c/o Treuhand Muster AG");
  });

  it("reports whoever holds a quarter or more, else the head of the company (TJPG 4)", () => {
    expect(ownersOf(company).map((f) => f.name)).toEqual(["Ana Beispiel", "Ben Muster"]);
    expect(text(ownersReport(company))).toContain("75 Prozent");
    const five = {
      ...company,
      founders: Array.from({ length: 5 }, () => ({ ...ana, pays: "4000" })),
    };
    expect(ownersOf(five)).toEqual([]);
    expect(text(ownersReport(five))).toContain("oberste Mitglied des leitenden Organs");
  });
});

describe("a company as an owner", () => {
  const holding: Founder = {
    ...ana,
    firm: true,
    name: "Muster Holding AG",
    origin: "CHE-123.456.789",
    home: "Zug",
    born: "",
    runs: true,
  };
  const owned: CompanyInput = { ...company, founders: [holding, ben, { ...ana, pays: "100" }] };
  it("owns, but neither runs the company nor needs a birthday", () => {
    expect(missing({ ...owned, founders: [holding, { ...ben, pays: "5000" }] })).toContain(
      "manager",
    );
    expect(missing(owned)).toEqual([]);
    const t = text(paper(owned, "notary"));
    expect(t).toContain("CHE-123.456.789), mit Sitz in Zug");
    expect(t).toContain("Für jede beteiligte Gesellschaft");
    expect(paper(owned, "register").signatures).toEqual([["Ana Beispiel", "Geschäftsführung"]]);
  });
  it("cannot be reported with the registration: somebody stands behind it (TJPG 11)", () => {
    expect(papersOf(owned).map((x) => x.key)).toEqual(["statutes", "notary", "register"]);
    expect(text(paper(owned, "register"))).not.toContain("wirtschaftlich berechtigten");
  });
});

describe("an AG's papers", () => {
  const ag: CompanyInput = {
    ...company,
    kind: "ag",
    half: true,
    founders: [
      { ...ana, pays: "60000" },
      { ...ben, pays: "40000", runs: true },
    ],
  };
  it("asks for CHF 100,000 of capital, of which half may wait", () => {
    expect(missing(ag)).toEqual([]);
    expect(missing({ ...ag, founders: company.founders })).toContain("capital");
    const t = text(paper(ag, "statutes"));
    expect(t).toContain("«Nordlicht AG» besteht mit Sitz in Zürich eine Aktiengesellschaft");
    expect(t).toContain("1000 Namenaktien mit einem Nennwert von je CHF 100.–");
    expect(t).toContain("im Betrag von CHF 50'000.– einbezahlt");
    expect(t).not.toMatch(/Stammanteil|Stammkapital|Gesellschafterversammlung|Geschäftsführung/);
  });
  it("adds the board's minutes and leaves the shareholders out of the register (HRegV 43, 45)", () => {
    expect(papersOf(ag).map((x) => x.key)).toEqual([
      "statutes",
      "notary",
      "minutes",
      "register",
      "owners",
    ]);
    expect(text(minutes(ag))).toContain("Ana Beispiel übernimmt das Präsidium.");
    expect(text(paper(ag, "register"))).not.toMatch(/600|Gesellschafter/);
  });
  it("reports owners with the registration only if they sit on the board", () => {
    expect(reportsHere(ag)).toBe(true);
    expect(reportsHere({ ...ag, founders: [ag.founders[0]!, { ...ben, pays: "40000" }] })).toBe(
      false,
    );
  });
});

describe("a partnership", () => {
  const pair = { ...company, from: "2027-03-01", founders: [ana, { ...ben, pays: "" }] };
  it("writes the agreement and a registration everybody signs (OR 556)", () => {
    expect(partnersMissing(pair)).toEqual([]);
    const [agreement, entry] = partnersPapers(pair);
    expect(text(agreement!.paper)).toContain("Ben Muster: Arbeit");
    expect(text(agreement!.paper)).toContain("mit ihrem ganzen Vermögen für alle Schulden");
    expect(text(entry!.paper)).toContain("Firma: Nordlicht KlG");
    expect(entry!.paper.signatures).toHaveLength(2);
  });
  it("needs two people and a day", () => {
    expect(partnersMissing({ ...pair, founders: [ana], from: "" })).toEqual(["pair", "from"]);
  });
});

describe("what is still missing", () => {
  it("is nothing for a complete founding", () => expect(missing(company)).toEqual([]));
  it.each<[string, Partial<CompanyInput>]>([
    ["name", { name: "GmbH" }],
    ["capital", { founders: [{ ...ana, pays: "19900" }] }],
    ["shares", { founders: [ana, { ...ben, pays: "5050" }] }],
    ["manager", { founders: [{ ...ana, pays: "20000", runs: false }] }],
    ["resident", { founders: [{ ...ana, pays: "20000", resident: false }] }],
    ["two", { jointly: true }],
    ["people", { founders: [{ ...ana, pays: "20000", born: "" }] }],
  ])("says %s", (gap, change) => expect(missing({ ...company, ...change })).toContain(gap));
});

describe("a sole business", () => {
  const sole = {
    name: "Velo Müller",
    purpose: "Reparatur von Velos",
    seat: "Zürich",
    street: "Beispielweg 1",
    town: "8003 Zürich",
    owner: "Ida Müller",
    origin: "Bern",
    home: "Zürich",
  };
  it("carries its owner's surname (OR 945)", () => {
    expect(carriesSurname("Velo MÜLLER", "Ida Müller")).toBe(true);
    expect(soleMissing(sole)).toEqual([]);
    expect(soleMissing({ ...sole, name: "Velo Blitz" })).toEqual(["surname"]);
    expect(text(soleRegistration(sole).paper)).toContain("Rechtsform: Einzelunternehmen");
  });
});

describe("the name check", () => {
  it("keeps what is typed inside the query's own quotes", () => {
    expect(literal('a" } DROP \\ \n')).toBe('"a\\" } DROP \\\\  "');
    expect(nameQuery("nordlicht")).toContain('"nordlicht"');
  });
  it("tells the same name from a close one, whatever the legal form", () => {
    expect(sortNames("nordlicht", ["Nordlicht Reisen AG", "Nordlicht AG", "Nordlicht AG"])).toEqual(
      {
        taken: ["Nordlicht AG"],
        close: ["Nordlicht Reisen AG"],
      },
    );
  });
  it("asks for the first word where nothing has them all", async () => {
    const answers = [[], ["Nordlicht AG"]];
    const fetcher = vi.fn(async () =>
      Response.json({
        results: { bindings: answers.shift()!.map((value) => ({ name: { value } })) },
      }),
    );
    expect(await companyNames("Nordlicht Digital", fetcher as unknown as typeof fetch)).toEqual({
      taken: [],
      close: ["Nordlicht AG"],
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
