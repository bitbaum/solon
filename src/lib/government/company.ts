/**
 * The papers that found a company (GmbH or AG) or a partnership in
 * Switzerland, or enter a sole business in the register: written from plain
 * data in the founders' own browser, in German, as the notary and the register
 * in Zürich read them. Founders are people or companies. Cash only and one
 * class of shares: everything else is for the notary. Each paper holds what
 * the law asks of it, by article: statutes OR 776 and 626; deed OR 777 and
 * 629, HRegV 72 and 44; registration HRegV 16, 41, 43, 45, 71, 73 and 119;
 * the board's minutes HRegV 43; owners TJPG 9 and 11; address HRegV 117.
 * Read on 2026-12-28.
 */
import { longDate } from "@/lib/law/amend/letter";
import type { Paper } from "@/lib/law/amend/letter-pdf";

/** One share, in francs: the law only asks for more than nothing (OR 774). */
export const SHARE = 100;
export type CompanyKind = "company" | "ag";
/** What each asks for (OR 773; 621 and 632). An AG may owe the rest of its capital. */
export const LEAST: Readonly<Record<CompanyKind, { capital: number; paid: number }>> = {
  company: { capital: 20_000, paid: 20_000 },
  ag: { capital: 100_000, paid: 50_000 },
};
/** What the law calls the same thing in a GmbH and in an AG. */
const WORDS = {
  company: {
    suffix: "GmbH",
    form: "Gesellschaft mit beschränkter Haftung",
    law: "Art. 772 ff.",
    capital: "Stammkapital",
    shares: "Stammanteile",
    owners: "Gesellschafter",
    meeting: "Gesellschafterversammlung",
    organ: "Geschäftsführung",
    chair: "Vorsitz der Geschäftsführung",
  },
  ag: {
    suffix: "AG",
    form: "Aktiengesellschaft",
    law: "Art. 620 ff.",
    capital: "Aktienkapital",
    shares: "Namenaktien",
    owners: "Aktionäre",
    meeting: "Generalversammlung",
    organ: "Verwaltungsrat",
    chair: "Präsidium des Verwaltungsrats",
  },
} as const;

export interface Founder {
  /** Whether it is a company, not a person: it can own, but not run (OR 809). */
  firm?: boolean;
  name: string;
  /** Place of origin for the Swiss, nationality for everyone else; of a company its number (UID). */
  origin: string;
  /** The commune they live in, with the country where it is not Switzerland; a company's seat. */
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
  kind: CompanyKind;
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
  /** An AG only: whether half of the capital is paid in now and the rest is owed. */
  half: boolean;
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
const managers = (c: CompanyInput) => people(c).filter((f) => f.runs && !f.firm);
export const capitalOf = (c: CompanyInput) => people(c).reduce((sum, f) => sum + paid(f), 0);

/** The money that is there on the day of the founding. */
export const paidIn = (c: CompanyInput) =>
  c.kind === "ag" && c.half ? capitalOf(c) / 2 : capitalOf(c);

const FORM_WORDS = /[\s,]*\b(gmbh|ag|klg|s\.?à\.?r\.?l\.?|sagl|s\.?a\.?|llc|ltd\.?)\s*$/iu;
const bare = (name: string) => line(name).replace(FORM_WORDS, "");
/** The name with its legal form once, however it was typed (OR 950, HRegV 116a). */
export const firmAs = (name: string, kind: CompanyKind | "partners") =>
  `${bare(name)} ${kind === "partners" ? "KlG" : WORDS[kind].suffix}`;
const firm = (c: Pick<CompanyInput, "name" | "kind">) => firmAs(c.name, c.kind);

/** What still stands in the way, each by its own message; empty when the papers can be made. */
export type Missing =
  "name" | "purpose" | "address" | "people" | "shares" | "capital" | "manager" | "resident" | "two";
export function missing(c: CompanyInput): Missing[] {
  const all = people(c);
  const run = managers(c);
  const gaps: [Missing, boolean][] = [
    ["name", !bare(c.name)],
    ["purpose", !line(c.purpose)],
    ["address", ![c.seat, c.street, c.town].every((v) => line(v))],
    [
      "people",
      !all.length || all.some((f) => !line(f.origin) || !line(f.home) || !(f.firm || f.born)),
    ],
    ["shares", all.some((f) => paid(f) < SHARE || paid(f) % SHARE !== 0)],
    ["capital", capitalOf(c) < LEAST[c.kind].capital],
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
const person = (f: Pick<Founder, "name" | "origin" | "home" | "firm">) =>
  f.firm
    ? `${line(f.name)} (Unternehmens-Identifikationsnummer oder Registernummer: ${line(f.origin)}), mit Sitz in ${line(f.home)}`
    : `${line(f.name)} (Heimatort oder Staatsangehörigkeit: ${line(f.origin)}), wohnhaft in ${line(f.home)}`;
const shares = (c: CompanyInput, f: Founder) =>
  `${paid(f) / SHARE} ${WORDS[c.kind].shares} zu ${francs(SHARE)}, Einlage ${francs(c.kind === "ag" && c.half ? paid(f) / 2 : paid(f))}`;
const under = (founders: readonly Founder[], role: string) =>
  founders.map((f) => [line(f.name), role]);
const chair = (c: CompanyInput) => managers(c)[0];
const purposeOf = (text: string) => line(text).replace(/\.$/, "");

export function statutes(c: CompanyInput): Paper {
  const capital = capitalOf(c);
  const w = WORDS[c.kind];
  const ag = c.kind === "ag";
  const articles: [string, string[]][] = [
    [
      "Firma und Sitz",
      [
        `Unter der Firma «${firm(c)}» besteht mit Sitz in ${line(c.seat)} eine ${w.form} im Sinne von ${w.law} des Obligationenrechts (OR).`,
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
      w.capital,
      [
        `Das ${w.capital} beträgt ${francs(capital)}. Es ist eingeteilt in ${capital / SHARE} ${w.shares} mit einem Nennwert von je ${francs(SHARE)}.`,
        ...(ag
          ? [
              c.half
                ? `Es ist im Betrag von ${francs(paidIn(c))} einbezahlt, je Aktie zu 50 Prozent. Der Verwaltungsrat beschliesst, wann der Rest einzuzahlen ist.`
                : "Es ist vollständig einbezahlt.",
            ]
          : []),
      ],
    ],
    [
      ag ? "Aktien und Aktienbuch" : "Abtretung von Stammanteilen",
      [
        ag
          ? "Der Verwaltungsrat führt ein Aktienbuch mit Namen und Adressen der Eigentümer. Als Aktionär gilt, wer darin eingetragen ist. Die Gesellschaft kann auf Urkunden verzichten."
          : "Für die Abtretung von Stammanteilen und die Zustimmung der Gesellschafterversammlung dazu gilt das Gesetz (Art. 785 ff. OR).",
      ],
    ],
    [
      w.meeting,
      [
        `Die ${w.meeting} ist das oberste Organ. Die ordentliche Versammlung findet jedes Jahr innerhalb von sechs Monaten nach Schluss des Geschäftsjahres statt.`,
        `${ag ? "Der Verwaltungsrat" : "Die Geschäftsführung"} lädt mindestens zwanzig Tage vorher schriftlich oder per E-Mail ein und nennt die Traktanden${ag ? " und seine Anträge" : ""}.`,
        `Das Stimmrecht bemisst sich nach dem Nennwert der ${ag ? "Aktien" : "Stammanteile"}. Befugnisse und Mehrheiten richten sich nach dem Gesetz.`,
      ],
    ],
    [
      ag ? "Verwaltungsrat und Vertretung" : "Geschäftsführung und Vertretung",
      ag
        ? [
            "Die Generalversammlung wählt den Verwaltungsrat. Er besteht aus einem oder mehreren Mitgliedern. Die Amtsdauer beträgt ein Jahr; Wiederwahl ist möglich.",
            "Der Verwaltungsrat konstituiert sich selbst, führt die Geschäfte und bestimmt, wer die Gesellschaft vertritt und wie diese Personen zeichnen. Mindestens eine von ihnen muss Wohnsitz in der Schweiz haben.",
          ]
        : [
            "Die Gesellschafterversammlung wählt einen oder mehrere Geschäftsführer oder Geschäftsführerinnen und regelt bei mehreren den Vorsitz.",
            "Sie bestimmt, wer die Gesellschaft vertritt und wie diese Personen zeichnen. Mindestens eine von ihnen muss Wohnsitz in der Schweiz haben.",
          ],
    ],
    [
      "Revision",
      [
        `Die ${w.meeting} wählt eine Revisionsstelle. Sie kann mit Zustimmung aller ${w.owners} darauf verzichten, wenn die Gesellschaft nicht zur ordentlichen Revision verpflichtet ist und im Jahresdurchschnitt nicht mehr als zehn Vollzeitstellen hat.`,
      ],
    ],
    [
      "Geschäftsjahr und Gewinn",
      [
        "Das Geschäftsjahr entspricht dem Kalenderjahr.",
        `Über den Bilanzgewinn beschliesst die ${w.meeting} im Rahmen des Gesetzes.`,
      ],
    ],
    [
      "Mitteilungen",
      [
        `Mitteilungen der Gesellschaft an ihre ${w.owners} erfolgen schriftlich oder per E-Mail an die im ${ag ? "Aktienbuch" : "Anteilbuch"} eingetragenen Adressen. Publikationsorgan ist das Schweizerische Handelsamtsblatt.`,
      ],
    ],
  ];
  return {
    title: `Statuten der ${firm(c)}`,
    body: articles.flatMap(([title, text], i) => [h(`Art. ${i + 1} ${title}`), ...text.map(p)]),
    signatures: under(people(c), "Gründung"),
  };
}

/** Everything the deed has to say (HRegV 72), so the notary only has to put it in form. */
export function notaryOrder(c: CompanyInput): Paper {
  const w = WORDS[c.kind];
  const ag = c.kind === "ag";
  const audit = c.noAudit
    ? "Die Gründer verzichten auf die eingeschränkte Revision. Die Gesellschaft erfüllt die Voraussetzungen für eine ordentliche Revision nicht und hat im Jahresdurchschnitt nicht mehr als zehn Vollzeitstellen. Der Verzicht gilt ab dem ersten Geschäftsjahr."
    : "Die Revisionsstelle wird noch genannt; ihre Annahmeerklärung liegt am Termin vor.";
  return {
    title: `Auftrag an das Notariat: Gründung der ${firm(c)}`,
    body: [
      p(
        `Wir bitten um einen Termin für die öffentliche Beurkundung der Gründung mit Bareinlage und vorher um den Entwurf der Urkunde und die Höhe der Gebühr. Die Angaben für die Urkunde (${ag ? "Art. 629 OR, Art. 44 HRegV" : "Art. 777 OR, Art. 72 HRegV"}):`,
      ),
      h("Gesellschaft"),
      p(`Firma: ${firm(c)}\nSitz: ${line(c.seat)}\nRechtsdomizil: ${address(c)}`),
      p(`Zweck: ${purposeOf(c.purpose)}. Die Statuten liegen im Entwurf bei.`),
      h(`Gründer und Zeichnung der ${w.shares}`),
      ...people(c).map((f) =>
        p(`${person(f)}\n${f.firm ? "" : `geboren am ${longDate(f.born, "de")}\n`}${shares(c, f)}`),
      ),
      p(
        `${w.capital}: ${francs(capitalOf(c))}, ${paidIn(c) === capitalOf(c) ? "vollständig" : `im Betrag von ${francs(paidIn(c))}`} in Geld einbezahlt. Ausgabebetrag gleich Nennwert. Keine Sacheinlagen, Verrechnungen oder besonderen Vorteile${ag ? "" : ", keine Nachschuss- oder Nebenleistungspflichten"}.`,
      ),
      p(
        `Bank, bei der die Einlagen hinterlegt sind: ${line(c.bank) || "____________________________"}. Wir bitten, sie in der Urkunde zu nennen.`,
      ),
      h("Organe"),
      ...managers(c).map((f, i) =>
        p(`${person(f)}: ${i === 0 && managers(c).length > 1 ? w.chair : w.organ}, ${signing(c)}`),
      ),
      p("Die Gewählten sind am Termin anwesend und erklären die Annahme der Wahl in der Urkunde."),
      ...(people(c).some((f) => f.firm)
        ? [
            p(
              "Für jede beteiligte Gesellschaft bringen wir einen aktuellen Registerauszug, den Beschluss über die Beteiligung und die Unterschriftsberechtigung oder eine Vollmacht mit. Bitte teilen Sie uns mit, was Sie sonst brauchen.",
            ),
          ]
        : []),
      p(audit),
      h("Am gleichen Termin"),
      p(
        "Bitte beglaubigen Sie die Unterschriften der zeichnungsberechtigten Personen auf der Handelsregisteranmeldung, die wir mitbringen. Wir bringen Pass, Identitätskarte oder Ausländerausweis und die Bescheinigung der Bank mit.",
      ),
    ],
    signatures: under(people(c), "Gründung"),
  };
}

/** The registration (HRegV 16 and 73): signed by the managers, each signature certified (HRegV 18 and 21). */
export function registration(c: CompanyInput): Paper {
  const w = WORDS[c.kind];
  const ag = c.kind === "ag";
  const papers = [
    "Öffentliche Urkunde über die Gründung (Original)",
    "Statuten",
    ...(ag ? ["Protokoll des Verwaltungsrats über Konstituierung und Zeichnungsberechtigung"] : []),
    "Kopie von Pass, Identitätskarte oder Ausländerausweis jeder einzutragenden Person",
    "Bescheinigung der Bank, falls die Urkunde die Bank nicht nennt",
    ...(line(c.careOf) ? ["Erklärung zum Rechtsdomizil"] : []),
    ...(c.noAudit ? [] : ["Annahmeerklärung der Revisionsstelle"]),
    ...(reportsHere(c)
      ? ["Meldung der wirtschaftlich berechtigten Personen (nicht öffentlich)"]
      : []),
  ];
  return {
    title: `Anmeldung an das Handelsregisteramt: ${firm(c)}`,
    body: [
      p(`Zur Eintragung wird die Gründung einer neuen ${w.form} angemeldet:`),
      p(
        `Firma: ${firm(c)}\nRechtsform: ${w.form}\nSitz: ${line(c.seat)}\nRechtsdomizil: ${address(c)}`,
      ),
      p(`Zweck: gemäss Art. 2 der Statuten\nDatum der Statuten: Tag der öffentlichen Urkunde`),
      p(
        `${w.capital}: ${francs(capitalOf(c))}, ${ag ? `davon einbezahlt ${francs(paidIn(c))}, ` : ""}${capitalOf(c) / SHARE} ${w.shares} zu ${francs(SHARE)}`,
      ),
      p(`Mitteilungen an die ${w.owners}: schriftlich oder per E-Mail`),
      // An AG's shareholders are not entered (HRegV 45).
      ...(ag
        ? []
        : [
            h("Gesellschafter"),
            ...people(c).map((f) => p(`${person(f)}: ${paid(f) / SHARE} Stammanteile`)),
          ]),
      h(w.organ),
      ...managers(c).map((f) =>
        p(
          `${person(f)}${f === chair(c) && managers(c).length > 1 ? (ag ? ", Präsidium" : ", Vorsitz") : ""}, ${signing(c)}`,
        ),
      ),
      ...(c.noAudit
        ? [
            h("Verzicht auf die eingeschränkte Revision"),
            p(
              `Die Gesellschaft erfüllt die Voraussetzungen für die Pflicht zur ordentlichen Revision nicht. Sie hat im Jahresdurchschnitt nicht mehr als zehn Vollzeitstellen. Alle ${w.owners} haben auf eine eingeschränkte Revision verzichtet. Der Verzicht gilt ab dem ersten Geschäftsjahr, das mit der Eintragung beginnt.`,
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
    signatures: under(managers(c), WORDS[c.kind].organ),
  };
}

/** From this share on somebody counts as an owner to report (TJPG 4). */
const OWNER_FROM = 0.25;
export const ownersOf = (c: CompanyInput) =>
  people(c).filter((f) => paid(f) / capitalOf(c) >= OWNER_FROM);

/**
 * Whether the owners can be reported with the registration: only where each of
 * them is entered in the register, as a GmbH's owner or on an AG's board
 * (TJPG 11). Behind a company stands somebody the register does not see.
 */
export const reportsHere = (c: CompanyInput): boolean =>
  !people(c).some((f) => f.firm) && (c.kind === "company" || ownersOf(c).every((f) => f.runs));

/** The board's first meeting: its chair and who signs (HRegV 43). */
export function minutes(c: CompanyInput): Paper {
  const board = managers(c);
  return {
    title: `Protokoll der konstituierenden Sitzung des Verwaltungsrats der ${firm(c)}`,
    body: [
      p(
        `Ort und Datum: ____________________________\nAnwesend: ${board.map((f) => line(f.name)).join(", ")}`,
      ),
      p("Der Verwaltungsrat ist vollzählig und beschliesst einstimmig:"),
      h("1. Präsidium"),
      p(
        board.length > 1
          ? `${line(board[0]!.name)} übernimmt das Präsidium.`
          : `${line(board[0]!.name)} ist einziges Mitglied des Verwaltungsrats.`,
      ),
      h("2. Zeichnungsberechtigung"),
      p(board.map((f) => `${line(f.name)}, ${signing(c)}`).join("\n")),
      h("3. Rechtsdomizil"),
      p(`Das Rechtsdomizil ist: ${address(c)}.`),
    ],
    signatures: under(board, "Verwaltungsrat"),
  };
}

/** Who really owns it, sent with the registration instead of separately (TJPG 11). */
export function ownersReport(c: CompanyInput): Paper {
  const owners = ownersOf(c);
  const share = (f: Founder) => Math.round((paid(f) / capitalOf(c)) * 1000) / 10;
  return {
    title: `Meldung der wirtschaftlich berechtigten Personen: ${firm(c)}`,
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
    signatures: under(managers(c), WORDS[c.kind].organ),
  };
}

/** Whoever lends the company their address says so (HRegV 117). */
export function domicile(c: Pick<CompanyInput, "careOf" | "street" | "town">, name: string): Paper {
  return {
    title: "Erklärung zum Rechtsdomizil",
    body: [
      p(
        `${line(c.careOf)} gewährt der ${name} an der Adresse ${line(c.street)}, ${line(c.town)}, ein Rechtsdomizil am Ort ihres Sitzes.`,
      ),
    ],
    signatures: [[line(c.careOf)]],
  };
}

export interface NamedPaper {
  key:
    | "statutes"
    | "notary"
    | "minutes"
    | "register"
    | "owners"
    | "domicile"
    | "sole"
    | "agreement"
    | "partners";
  file: string;
  paper: Paper;
}
/** Every paper this company needs, in the order they are used. */
export function papersOf(c: CompanyInput): NamedPaper[] {
  const papers: Omit<NamedPaper, "file">[] = [
    { key: "statutes", paper: statutes(c) },
    { key: "notary", paper: notaryOrder(c) },
    ...(c.kind === "ag" ? [{ key: "minutes" as const, paper: minutes(c) }] : []),
    { key: "register", paper: registration(c) },
    ...(reportsHere(c) ? [{ key: "owners" as const, paper: ownersReport(c) }] : []),
    ...(line(c.careOf) ? [{ key: "domicile" as const, paper: domicile(c, firm(c)) }] : []),
  ];
  return papers.map((made, i) => ({ ...made, file: `${i + 1}-${FILES[made.key]}.pdf` }));
}
const FILES: Readonly<Record<NamedPaper["key"], string>> = {
  statutes: "statuten",
  notary: "auftrag-notariat",
  minutes: "protokoll-verwaltungsrat",
  register: "anmeldung-handelsregister",
  owners: "wirtschaftlich-berechtigte",
  domicile: "rechtsdomizil",
  sole: "anmeldung-handelsregister",
  agreement: "gesellschaftsvertrag",
  partners: "anmeldung-handelsregister",
};

/** Two or more people in business together, each liable for all of it (OR 552 and 568). */
export type PartnersInput = Pick<
  CompanyInput,
  "name" | "purpose" | "seat" | "street" | "town" | "careOf" | "jointly" | "founders"
> & { /** ISO: when they start, or started. */ from: string };
export type PartnersMissing = "name" | "purpose" | "address" | "people" | "pair" | "from";
export function partnersMissing(c: PartnersInput): PartnersMissing[] {
  const all = c.founders.filter((f) => line(f.name));
  const gaps: [PartnersMissing, boolean][] = [
    ["name", !bare(c.name)],
    ["purpose", !line(c.purpose)],
    ["address", ![c.seat, c.street, c.town].every((v) => line(v))],
    ["pair", all.length < 2],
    ["people", all.some((f) => !line(f.origin) || !line(f.home))],
    ["from", !c.from],
  ];
  return gaps.filter(([, is]) => is).map(([key]) => key);
}
/** What they agree among themselves (OR 557), short, and the registration all of them sign (OR 556, HRegV 41). */
export function partnersPapers(c: PartnersInput): NamedPaper[] {
  const all = c.founders.filter((f) => line(f.name));
  const name = firmAs(c.name, "partners");
  const sign = c.jointly ? "mit Kollektivunterschrift zu zweien" : "mit Einzelunterschrift";
  const agreement: Paper = {
    title: `Gesellschaftsvertrag der ${name}`,
    body: [
      h("1. Wer und wozu"),
      p(all.map(person).join("\n")),
      p(
        `führen ab dem ${longDate(c.from, "de")} gemeinsam unter der Firma «${name}» mit Sitz in ${line(c.seat)} eine Kollektivgesellschaft. Zweck: ${purposeOf(c.purpose)}.`,
      ),
      h("2. Einlagen"),
      p(
        all
          .map((f) => `${line(f.name)}: ${paid(f) ? `${francs(paid(f))} in Geld` : "Arbeit"}`)
          .join("\n"),
      ),
      h("3. Gewinn und Verlust"),
      p(
        "Gewinn und Verlust werden zu gleichen Teilen geteilt. Wer wie viel im Voraus beziehen darf, beschliessen alle gemeinsam und schriftlich.",
      ),
      h("4. Entscheide und Unterschrift"),
      p(
        `Über den Alltag entscheidet jede Person selbst. Verträge über mehr als CHF ____________, Kredite, Mietverträge und Anstellungen beschliessen alle gemeinsam. Jede Person vertritt die Gesellschaft ${sign}.`,
      ),
      h("5. Haftung"),
      p(
        "Allen ist bekannt, dass jede Person mit ihrem ganzen Vermögen für alle Schulden der Gesellschaft haftet (Art. 568 OR).",
      ),
      h("6. Ausstieg"),
      p(
        "Jede Person kann mit einer Frist von sechs Monaten auf das Ende eines Kalenderjahres schriftlich austreten. Die übrigen führen die Gesellschaft weiter; bleibt nur eine Person, kann sie das Geschäft allein weiterführen. Wer austritt oder die Erben einer verstorbenen Person erhalten ihren Anteil zum wirklichen Wert, wenn nötig in Raten über höchstens zwei Jahre.",
      ),
      h("7. Streit"),
      p(
        "Bei Streit suchen alle zuerst mit einer Mediation eine Lösung. Danach gilt das Gesetz, und die Gerichte am Sitz sind zuständig. Änderungen dieses Vertrags sind schriftlich.",
      ),
    ],
    signatures: under(all, "Gesellschafter oder Gesellschafterin"),
  };
  const entry: Paper = {
    title: `Anmeldung an das Handelsregisteramt: ${name}`,
    body: [
      p("Zur Eintragung wird eine neue Kollektivgesellschaft angemeldet:"),
      p(
        `Firma: ${name}\nRechtsform: Kollektivgesellschaft\nSitz: ${line(c.seat)}\nRechtsdomizil: ${address(c)}\nBeginn der Gesellschaft: ${longDate(c.from, "de")}`,
      ),
      p(`Zweck: ${purposeOf(c.purpose)}`),
      h("Gesellschafter"),
      ...all.map((f) => p(`${person(f)}, ${sign}`)),
      h("Belege"),
      p(
        [
          "Kopie von Pass, Identitätskarte oder Ausländerausweis jeder Person",
          ...(line(c.careOf) ? ["Erklärung zum Rechtsdomizil"] : []),
        ]
          .map((x) => `– ${x}`)
          .join("\n"),
      ),
      h("Unterschriften"),
      p(
        "Alle Gesellschafter unterschreiben, am Schalter des Handelsregisteramts oder mit beglaubigter Unterschrift (Art. 556 OR). Die Unterschriften gelten zugleich als Muster der eigenhändigen Unterschrift.",
      ),
    ],
    signatures: under(all, "Gesellschafter oder Gesellschafterin"),
  };
  return [
    { key: "agreement", file: `1-${FILES.agreement}.pdf`, paper: agreement },
    { key: "partners", file: `2-${FILES.partners}.pdf`, paper: entry },
    ...(line(c.careOf)
      ? [{ key: "domicile" as const, file: `3-${FILES.domicile}.pdf`, paper: domicile(c, name) }]
      : []),
  ];
}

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
