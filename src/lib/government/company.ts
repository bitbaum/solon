/**
 * The papers that found a limited company (GmbH) in Switzerland, or enter a
 * sole business in the register: written from plain data in the founders' own
 * browser, in German, as the notary and the register in Zürich read them.
 * Cash only, one class of shares, founders who are people: everything else
 * is for the notary. Each paper holds what the law asks of it, by article:
 * statutes OR 776; deed OR 777 and HRegV 72; registration HRegV 16, 71, 73
 * and 119; owners TJPG 9 and 11; address HRegV 117. Read on 2026-12-28.
 */
import { longDate } from "@/lib/law/amend/letter";
import type { Paper } from "@/lib/law/amend/letter-pdf";

/** One share, in francs: the law only asks for more than nothing (OR 774). */
export const SHARE = 100;
export const LEAST_CAPITAL = 20_000;

export interface Founder {
  name: string;
  /** Place of origin for the Swiss, nationality for everyone else. */
  origin: string;
  /** The commune they live in, with the country where it is not Switzerland. */
  home: string;
  /** ISO yyyy-mm-dd; only for the report on the owners, which is not public. */
  born: string;
  /** What they pay in, in francs. */
  pays: string;
  /** Whether they run the company. */
  runs: boolean;
  /** Whether they live in Switzerland: one who may sign has to (OR 814). */
  resident: boolean;
}
export interface CompanyInput {
  /** Without the legal form: it is added. */
  name: string;
  /** As the end of "Die Gesellschaft bezweckt …". */
  purpose: string;
  seat: string;
  street: string;
  town: string;
  /** Whose address it is, where it is not the company's own. */
  careOf: string;
  bank: string;
  /** Whether two managers sign together; one alone otherwise. */
  jointly: boolean;
  /** Whether an audit is waived: possible up to ten full-time posts (OR 727a). */
  noAudit: boolean;
  founders: readonly Founder[];
}
export interface SoleInput {
  name: string;
  purpose: string;
  seat: string;
  street: string;
  town: string;
  owner: string;
  origin: string;
  home: string;
}

export const line = (s: string) => s.replace(/\s+/g, " ").trim();
const p = (text: string) => ({ kind: "paragraph" as const, text });
const h = (text: string) => ({ kind: "heading" as const, text });
const francs = (n: number) => `CHF ${String(n).replace(/\B(?=(\d{3})+$)/g, "'")}.–`;
const paid = (f: Founder) => Number(f.pays.replace(/['’\s]/g, "")) || 0;
const people = (c: CompanyInput) => c.founders.filter((f) => line(f.name));
const managers = (c: CompanyInput) => people(c).filter((f) => f.runs);
export const capitalOf = (c: CompanyInput) => people(c).reduce((sum, f) => sum + paid(f), 0);

const FORM_WORDS = /[\s,]*\b(gmbh|s\.?à\.?r\.?l\.?|sagl|llc|ltd\.?)\s*$/iu;
/** The name with its legal form once, however it was typed (OR 950). */
export const firm = (name: string) => `${line(name).replace(FORM_WORDS, "")} GmbH`;

/** What still stands in the way, each by its own message; empty when the papers can be made. */
export type Missing =
  "name" | "purpose" | "address" | "people" | "shares" | "capital" | "manager" | "resident" | "two";
export function missing(c: CompanyInput): Missing[] {
  const all = people(c);
  const run = managers(c);
  const gaps: [Missing, boolean][] = [
    ["name", !line(c.name).replace(FORM_WORDS, "")],
    ["purpose", !line(c.purpose)],
    ["address", ![c.seat, c.street, c.town].every((v) => line(v))],
    ["people", !all.length || all.some((f) => !line(f.origin) || !line(f.home) || !f.born)],
    ["shares", all.some((f) => paid(f) < SHARE || paid(f) % SHARE !== 0)],
    ["capital", capitalOf(c) < LEAST_CAPITAL],
    ["manager", !run.length],
    ["resident", run.length > 0 && !run.some((f) => f.resident)],
    ["two", c.jointly && run.length < 2],
  ];
  return gaps.filter(([, is]) => is).map(([key]) => key);
}

const signing = (c: CompanyInput) =>
  c.jointly ? "mit Kollektivunterschrift zu zweien" : "mit Einzelunterschrift";
const address = (c: Pick<CompanyInput, "careOf" | "street" | "town">) =>
  [line(c.careOf) && `c/o ${line(c.careOf)}`, line(c.street), line(c.town)]
    .filter(Boolean)
    .join(", ");
/** A person as the register enters them (HRegV 119). */
const person = (f: Pick<Founder, "name" | "origin" | "home">) =>
  `${line(f.name)} (Heimatort oder Staatsangehörigkeit: ${line(f.origin)}), wohnhaft in ${line(f.home)}`;
const shares = (f: Founder) =>
  `${paid(f) / SHARE} Stammanteile zu ${francs(SHARE)}, Einlage ${francs(paid(f))}`;
const under = (founders: readonly Founder[], role: string) =>
  founders.map((f) => [line(f.name), role]);
const chair = (c: CompanyInput) => managers(c)[0];
const purposeOf = (text: string) => line(text).replace(/\.$/, "");

export function statutes(c: CompanyInput): Paper {
  const capital = capitalOf(c);
  const articles: [string, string[]][] = [
    [
      "Firma und Sitz",
      [
        `Unter der Firma «${firm(c.name)}» besteht mit Sitz in ${line(c.seat)} eine Gesellschaft mit beschränkter Haftung im Sinne von Art. 772 ff. des Obligationenrechts (OR).`,
      ],
    ],
    [
      "Zweck",
      [
        `Die Gesellschaft bezweckt: ${purposeOf(c.purpose)}.`,
        "Sie kann Zweigniederlassungen und Tochtergesellschaften errichten, sich an anderen Unternehmen beteiligen und alle Geschäfte tätigen, die mit ihrem Zweck zusammenhängen.",
      ],
    ],
    [
      "Stammkapital",
      [
        `Das Stammkapital beträgt ${francs(capital)}. Es ist eingeteilt in ${capital / SHARE} Stammanteile mit einem Nennwert von je ${francs(SHARE)}.`,
      ],
    ],
    [
      "Abtretung von Stammanteilen",
      [
        "Für die Abtretung von Stammanteilen und die Zustimmung der Gesellschafterversammlung dazu gilt das Gesetz (Art. 785 ff. OR).",
      ],
    ],
    [
      "Gesellschafterversammlung",
      [
        "Die Gesellschafterversammlung ist das oberste Organ. Die ordentliche Versammlung findet jedes Jahr innerhalb von sechs Monaten nach Schluss des Geschäftsjahres statt.",
        "Die Geschäftsführung lädt mindestens zwanzig Tage vorher schriftlich oder per E-Mail ein und nennt die Traktanden.",
        "Das Stimmrecht bemisst sich nach dem Nennwert der Stammanteile. Befugnisse und Mehrheiten richten sich nach dem Gesetz.",
      ],
    ],
    [
      "Geschäftsführung und Vertretung",
      [
        "Die Gesellschafterversammlung wählt einen oder mehrere Geschäftsführer oder Geschäftsführerinnen und regelt bei mehreren den Vorsitz.",
        "Sie bestimmt, wer die Gesellschaft vertritt und wie diese Personen zeichnen. Mindestens eine von ihnen muss Wohnsitz in der Schweiz haben.",
      ],
    ],
    [
      "Revision",
      [
        "Die Gesellschafterversammlung wählt eine Revisionsstelle. Sie kann mit Zustimmung aller Gesellschafter darauf verzichten, wenn die Gesellschaft nicht zur ordentlichen Revision verpflichtet ist und im Jahresdurchschnitt nicht mehr als zehn Vollzeitstellen hat.",
      ],
    ],
    [
      "Geschäftsjahr und Gewinn",
      [
        "Das Geschäftsjahr entspricht dem Kalenderjahr.",
        "Über den Bilanzgewinn beschliesst die Gesellschafterversammlung im Rahmen des Gesetzes.",
      ],
    ],
    [
      "Mitteilungen",
      [
        "Mitteilungen der Gesellschaft an ihre Gesellschafter erfolgen schriftlich oder per E-Mail an die im Anteilbuch eingetragenen Adressen. Publikationsorgan ist das Schweizerische Handelsamtsblatt.",
      ],
    ],
  ];
  return {
    title: `Statuten der ${firm(c.name)}`,
    body: articles.flatMap(([title, text], i) => [h(`Art. ${i + 1} ${title}`), ...text.map(p)]),
    signatures: under(people(c), "Gründung"),
  };
}

/** Everything the deed has to say (HRegV 72), so the notary only has to put it in form. */
export function notaryOrder(c: CompanyInput): Paper {
  const audit = c.noAudit
    ? "Die Gründer verzichten auf die eingeschränkte Revision. Die Gesellschaft erfüllt die Voraussetzungen für eine ordentliche Revision nicht und hat im Jahresdurchschnitt nicht mehr als zehn Vollzeitstellen. Der Verzicht gilt ab dem ersten Geschäftsjahr."
    : "Die Revisionsstelle wird noch genannt; ihre Annahmeerklärung liegt am Termin vor.";
  return {
    title: `Auftrag an das Notariat: Gründung der ${firm(c.name)}`,
    body: [
      p(
        "Wir bitten um einen Termin für die öffentliche Beurkundung der Gründung mit Bareinlage und vorher um den Entwurf der Urkunde und die Höhe der Gebühr. Die Angaben für die Urkunde (Art. 777 OR, Art. 72 HRegV):",
      ),
      h("Gesellschaft"),
      p(`Firma: ${firm(c.name)}\nSitz: ${line(c.seat)}\nRechtsdomizil: ${address(c)}`),
      p(`Zweck: ${purposeOf(c.purpose)}. Die Statuten liegen im Entwurf bei.`),
      h("Gründer und Zeichnung der Stammanteile"),
      ...people(c).map((f) =>
        p(`${person(f)}\ngeboren am ${longDate(f.born, "de")}\n${shares(f)}, zum Nennwert`),
      ),
      p(
        `Stammkapital: ${francs(capitalOf(c))}, vollständig in Geld einbezahlt. Keine Sacheinlagen, Verrechnungen oder besonderen Vorteile, keine Nachschuss- oder Nebenleistungspflichten.`,
      ),
      p(
        `Bank, bei der die Einlagen hinterlegt sind: ${line(c.bank) || "____________________________"}. Wir bitten, sie in der Urkunde zu nennen.`,
      ),
      h("Organe"),
      ...managers(c).map((f, i) =>
        p(
          `${person(f)}: ${i === 0 && managers(c).length > 1 ? "Vorsitz der Geschäftsführung" : "Geschäftsführung"}, ${signing(c)}`,
        ),
      ),
      p("Die Gewählten sind am Termin anwesend und erklären die Annahme der Wahl in der Urkunde."),
      p(audit),
      h("Am gleichen Termin"),
      p(
        "Bitte beglaubigen Sie die Unterschriften der Geschäftsführung auf der Handelsregisteranmeldung, die wir mitbringen. Wir bringen Pass, Identitätskarte oder Ausländerausweis und die Bescheinigung der Bank mit.",
      ),
    ],
    signatures: under(people(c), "Gründung"),
  };
}

/** The registration (HRegV 16 and 73): signed by the managers, each signature certified (HRegV 18 and 21). */
export function registration(c: CompanyInput): Paper {
  const papers = [
    "Öffentliche Urkunde über die Gründung (Original)",
    "Statuten",
    "Kopie von Pass, Identitätskarte oder Ausländerausweis jeder einzutragenden Person",
    "Bescheinigung der Bank, falls die Urkunde die Bank nicht nennt",
    ...(line(c.careOf) ? ["Erklärung zum Rechtsdomizil"] : []),
    ...(c.noAudit ? [] : ["Annahmeerklärung der Revisionsstelle"]),
    "Meldung der wirtschaftlich berechtigten Personen (nicht öffentlich)",
  ];
  return {
    title: `Anmeldung an das Handelsregisteramt: ${firm(c.name)}`,
    body: [
      p(
        `Zur Eintragung wird die Gründung einer neuen Gesellschaft mit beschränkter Haftung angemeldet:`,
      ),
      p(
        `Firma: ${firm(c.name)}\nRechtsform: Gesellschaft mit beschränkter Haftung\nSitz: ${line(c.seat)}\nRechtsdomizil: ${address(c)}`,
      ),
      p(`Zweck: gemäss Art. 2 der Statuten\nDatum der Statuten: Tag der öffentlichen Urkunde`),
      p(
        `Stammkapital: ${francs(capitalOf(c))}, ${capitalOf(c) / SHARE} Stammanteile zu ${francs(SHARE)}`,
      ),
      p("Mitteilungen an die Gesellschafter: schriftlich oder per E-Mail"),
      h("Gesellschafter"),
      ...people(c).map((f) => p(`${person(f)}: ${paid(f) / SHARE} Stammanteile`)),
      h("Geschäftsführung"),
      ...managers(c).map((f) =>
        p(
          `${person(f)}${f === chair(c) && managers(c).length > 1 ? ", Vorsitz" : ""}, ${signing(c)}`,
        ),
      ),
      ...(c.noAudit
        ? [
            h("Verzicht auf die eingeschränkte Revision"),
            p(
              "Die Gesellschaft erfüllt die Voraussetzungen für die Pflicht zur ordentlichen Revision nicht. Sie hat im Jahresdurchschnitt nicht mehr als zehn Vollzeitstellen. Alle Gesellschafter haben auf eine eingeschränkte Revision verzichtet. Der Verzicht gilt ab dem ersten Geschäftsjahr, das mit der Eintragung beginnt.",
            ),
          ]
        : []),
      h("Belege"),
      p(papers.map((x) => `– ${x}`).join("\n")),
      h("Unterschriften"),
      p(
        "Die Unterschriften unten gelten zugleich als Muster der eigenhändigen Unterschrift (Art. 21 HRegV). Sie werden von einem Notariat oder Gemeindeammannamt beglaubigt oder am Schalter des Handelsregisteramts geleistet.",
      ),
    ],
    signatures: under(managers(c), "Geschäftsführung"),
  };
}

/** From this share on somebody counts as an owner to report (TJPG 4). */
const OWNER_FROM = 0.25;
export const ownersOf = (c: CompanyInput) =>
  people(c).filter((f) => paid(f) / capitalOf(c) >= OWNER_FROM);

/** Who really owns it, sent with the registration instead of separately (TJPG 11). */
export function ownersReport(c: CompanyInput): Paper {
  const owners = ownersOf(c);
  const share = (f: Founder) => Math.round((paid(f) / capitalOf(c)) * 1000) / 10;
  return {
    title: `Meldung der wirtschaftlich berechtigten Personen: ${firm(c.name)}`,
    body: [
      p(
        "Meldung nach Art. 9 und 11 des Bundesgesetzes über die Transparenz juristischer Personen (TJPG), eingereicht mit der Anmeldung zur Eintragung. Diese Angaben sind nicht öffentlich.",
      ),
      ...(owners.length
        ? owners.map((f) =>
            p(
              `${line(f.name)}\ngeboren am ${longDate(f.born, "de")}\nHeimatort oder Staatsangehörigkeit: ${line(f.origin)}\nWohnsitz: ${line(f.home)}\nArt und Umfang der Kontrolle: direkte Beteiligung, ${share(f)} Prozent des Kapitals und der Stimmen`,
            ),
          )
        : [
            p(
              `Keine Person hält 25 Prozent oder mehr des Kapitals oder der Stimmen. Gemeldet wird das oberste Mitglied des leitenden Organs (Art. 4 Abs. 2 TJPG):`,
            ),
            ...managers(c)
              .slice(0, 1)
              .map((f) =>
                p(
                  `${line(f.name)}\ngeboren am ${longDate(f.born, "de")}\nHeimatort oder Staatsangehörigkeit: ${line(f.origin)}\nWohnsitz: ${line(f.home)}`,
                ),
              ),
          ]),
      p(
        "Die Gesellschaft bestätigt, dass alle wirtschaftlich berechtigten Personen als Gesellschafter oder als Organ im Handelsregister eingetragen werden und dass es keine weiteren gibt.",
      ),
    ],
    signatures: under(managers(c), "Geschäftsführung"),
  };
}

/** Whoever lends the company their address says so (HRegV 117). */
export function domicile(c: CompanyInput): Paper {
  return {
    title: "Erklärung zum Rechtsdomizil",
    body: [
      p(
        `${line(c.careOf)} gewährt der ${firm(c.name)} an der Adresse ${line(c.street)}, ${line(c.town)}, ein Rechtsdomizil am Ort ihres Sitzes.`,
      ),
    ],
    signatures: [[line(c.careOf)]],
  };
}

export interface NamedPaper {
  key: "statutes" | "notary" | "register" | "owners" | "domicile" | "sole";
  file: string;
  paper: Paper;
}
/** Every paper this company needs, in the order they are used. */
export const papersOf = (c: CompanyInput): NamedPaper[] => [
  { key: "statutes", file: "1-statuten.pdf", paper: statutes(c) },
  { key: "notary", file: "2-auftrag-notariat.pdf", paper: notaryOrder(c) },
  { key: "register", file: "3-anmeldung-handelsregister.pdf", paper: registration(c) },
  { key: "owners", file: "4-wirtschaftlich-berechtigte.pdf", paper: ownersReport(c) },
  ...(line(c.careOf)
    ? [{ key: "domicile" as const, file: "5-rechtsdomizil.pdf", paper: domicile(c) }]
    : []),
];

const plain = (s: string) => s.toLocaleLowerCase("de").normalize("NFKD").replace(/\p{M}/gu, "");
/** A sole business carries its owner's surname (OR 945): the last word of their name, or any double name in it. */
export function carriesSurname(business: string, owner: string): boolean {
  const surname = line(owner).split(" ").at(-1);
  return Boolean(surname) && plain(business).includes(plain(surname!));
}
export type SoleMissing = "name" | "surname" | "purpose" | "address" | "people";
export function soleMissing(s: SoleInput): SoleMissing[] {
  const gaps: [SoleMissing, boolean][] = [
    ["name", !line(s.name)],
    ["people", ![s.owner, s.origin, s.home].every((v) => line(v))],
    ["surname", Boolean(line(s.name) && line(s.owner)) && !carriesSurname(s.name, s.owner)],
    ["purpose", !line(s.purpose)],
    ["address", ![s.seat, s.street, s.town].every((v) => line(v))],
  ];
  return gaps.filter(([, is]) => is).map(([key]) => key);
}
/** A sole business in the register (HRegV 37 and 38). */
export const soleRegistration = (s: SoleInput): NamedPaper => ({
  key: "sole",
  file: "anmeldung-handelsregister.pdf",
  paper: {
    title: `Anmeldung an das Handelsregisteramt: ${line(s.name)}`,
    body: [
      p("Zur Eintragung wird ein neues Einzelunternehmen angemeldet:"),
      p(
        `Firma: ${line(s.name)}\nRechtsform: Einzelunternehmen\nSitz: ${line(s.seat)}\nRechtsdomizil: ${line(s.street)}, ${line(s.town)}`,
      ),
      p(`Zweck: ${purposeOf(s.purpose)}`),
      p(`Inhaber oder Inhaberin: ${person({ ...s, name: s.owner })}, mit Einzelunterschrift`),
      h("Belege"),
      p("– Kopie von Pass, Identitätskarte oder Ausländerausweis"),
      p(
        "Die Unterschrift unten gilt zugleich als Muster der eigenhändigen Unterschrift (Art. 21 HRegV). Sie wird von einem Notariat oder Gemeindeammannamt beglaubigt oder am Schalter des Handelsregisteramts geleistet.",
      ),
    ],
    signatures: [[line(s.owner), "Inhaber oder Inhaberin"]],
  },
});
