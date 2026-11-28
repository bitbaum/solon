/**
 * The letter that carries a proposal to the authority that decides (ROADMAP
 * #law-handoff): a petition, or the text of an initiative, addressed as the
 * route's source says, with the writer's own details, the support counted on
 * Solon and the link to the public record.
 *
 * Built from plain data and nothing else, so it can run in the writer's
 * browser: the writer's name and address are never sent to Solon. What a
 * place's law says (the legal basis, the request, the addressee) comes from
 * the route's configuration (src/lib/config/law/routes.ts); this file names
 * no place.
 */

/** The kinds of letter Solon drafts. */
export type LetterKind = "petition" | "single_initiative";

/** Where a letter goes: the name on the envelope and its postal address, with the page that states it. */
export interface LetterAddressee {
  key: string;
  /** Lines of the address block, first the body, last the postcode and town. */
  lines: readonly string[];
  source: { url: string; readOn: string };
}

/** What a route's configuration says a letter of its kind must say. */
export interface LetterTemplate {
  kind: LetterKind;
  /** The language the authority takes the letter in. */
  lang: "de";
  addressees: readonly LetterAddressee[];
  /** The opening sentence: who writes and under which provisions. `{act}` is the act's title. */
  opening: string;
  /** The closing request: what the writer asks the authority to do, citing the provision that obliges it. */
  request: string;
  /** A statement the writer makes about themselves by signing, when the route requires one. */
  declaration?: string;
}

/** The writer, as they typed it. Kept on their device. */
export interface LetterWriter {
  name: string;
  street: string;
  /** Postcode and town, as written on an envelope. */
  town: string;
  email?: string;
}

/** The public facts of the proposal the letter carries. */
export interface LetterProposal {
  title: string;
  actTitle: string;
  actNumber: string | null;
  revision: number;
  contentHash: string;
  recordUrl: string;
  rationale: string;
  changes: readonly {
    status: "replaced" | "repealed" | "inserted";
    heading: string;
    text: string;
  }[];
  support: { total: number; account: number; signed: number };
}

export interface LetterInput {
  template: LetterTemplate;
  addressee: LetterAddressee;
  writer: LetterWriter;
  proposal: LetterProposal;
  /** The day the letter is dated and the support counted, ISO yyyy-mm-dd. */
  day: string;
}

/** One block of the letter's body. */
export type LetterBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "small"; text: string };

export interface Letter {
  sender: string[];
  recipient: string[];
  placeAndDate: string;
  subject: string;
  body: LetterBlock[];
  /** Lines under the space left for the handwritten signature. */
  signature: string[];
  /** A short file name for the download, without the writer's name in it. */
  fileName: string;
}

/** The words of the letter in the authority's language; the place's own law comes from the template. */
const WORDS = {
  de: {
    subject: { petition: "Petition: {title}", single_initiative: "Einzelinitiative: {title}" },
    salutation: "Sehr geehrte Damen und Herren",
    request: "Antrag",
    replaced: "{heading} sei wie folgt zu fassen:",
    inserted: "Neu sei einzufügen: {heading}",
    repealed: "{heading} sei aufzuheben.",
    reasons: "Begründung",
    support: "Unterstützung",
    supportNone: "Auf Solon hat diesen Vorschlag bis zum {date} noch niemand unterstützt.",
    supportOne:
      "Auf Solon unterstützt am {date} eine Person diesen Vorschlag ({account} mit einem Konto, {signed} mit eigenem Schlüssel signiert).",
    supportMany:
      "Auf Solon unterstützen am {date} {total} Personen diesen Vorschlag ({account} mit einem Konto, {signed} mit eigenem Schlüssel signiert).",
    notSignatures:
      "Diese Unterstützung ist keine amtliche Unterschriftensammlung und ersetzt keine; sie zeigt, wie viele Menschen die Änderung wollen. Solon nimmt zum Inhalt nicht Stellung.",
    record:
      "Der Vorschlag, jede Revision und jede Unterstützung sind öffentlich und nachprüfbar: {url} (Revision {revision}, Inhalts-Hash sha256 {hash}).",
    closing: "Freundliche Grüsse",
    act: "{title} ({number})",
    file: { petition: "petition", single_initiative: "einzelinitiative" },
  },
} as const;

/** `{name}` placeholders filled from values; a missing value leaves the placeholder, so a test sees it. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}

/** 2026-11-24 → "24. November 2026". */
export function longDate(day: string, lang: "de"): string {
  return new Intl.DateTimeFormat(lang === "de" ? "de-CH" : lang, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}

/** The town without its postcode: "8004 Zürich" → "Zürich". */
const townName = (town: string) => town.replace(/^\s*\d{4,5}\s+/, "").trim();

/** One line: outer space gone, inner runs of space one space. */
const clean = (s: string | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

/** Turn what a person typed into a letter, every word in the authority's language. */
export function buildLetter(input: LetterInput): Letter {
  const { template, addressee, proposal } = input;
  const w = WORDS[template.lang];
  const writer = {
    name: clean(input.writer.name),
    street: clean(input.writer.street),
    town: clean(input.writer.town),
    email: clean(input.writer.email),
  };
  const date = longDate(input.day, template.lang);
  const act = proposal.actNumber
    ? fill(w.act, { title: proposal.actTitle, number: proposal.actNumber })
    : proposal.actTitle;

  const body: LetterBlock[] = [
    { kind: "paragraph", text: w.salutation },
    { kind: "paragraph", text: fill(template.opening, { act }) },
    { kind: "heading", text: w.request },
  ];
  for (const change of proposal.changes) {
    const heading = clean(change.heading);
    body.push({ kind: "paragraph", text: fill(w[change.status], { heading }) });
    if (change.status !== "repealed") body.push({ kind: "quote", text: change.text.trim() });
  }
  if (proposal.rationale.trim()) {
    body.push({ kind: "heading", text: w.reasons });
    for (const para of proposal.rationale.trim().split(/\n\s*\n/)) {
      body.push({ kind: "paragraph", text: para.replace(/\s*\n\s*/g, " ").trim() });
    }
  }
  const { total, account, signed } = proposal.support;
  body.push(
    { kind: "heading", text: w.support },
    {
      kind: "paragraph",
      text: fill(total === 0 ? w.supportNone : total === 1 ? w.supportOne : w.supportMany, {
        date,
        total,
        account,
        signed,
      }),
    },
    { kind: "paragraph", text: w.notSignatures },
    {
      kind: "small",
      text: fill(w.record, {
        url: proposal.recordUrl,
        revision: proposal.revision,
        hash: proposal.contentHash,
      }),
    },
    { kind: "paragraph", text: template.request },
  );
  if (template.declaration) body.push({ kind: "paragraph", text: template.declaration });
  body.push({ kind: "paragraph", text: w.closing });

  return {
    sender: [writer.name, writer.street, writer.town, writer.email].filter(Boolean),
    recipient: [...addressee.lines],
    placeAndDate: [townName(writer.town), date].filter(Boolean).join(", "),
    subject: fill(w.subject[template.kind], { title: clean(proposal.title) }),
    body,
    signature: [writer.name].filter(Boolean),
    fileName: `${w.file[template.kind]}-${input.day}.pdf`,
  };
}

/** The letter as plain text, in reading order: the preview and the copy a writer can paste. */
export function letterText(letter: Letter): string {
  return [
    letter.sender.join("\n"),
    letter.recipient.join("\n"),
    letter.placeAndDate,
    letter.subject,
    letter.body.map((b) => b.text).join("\n\n"),
    `\n\n${letter.signature.join("\n")}`,
  ]
    .filter((part) => part.trim())
    .join("\n\n");
}
