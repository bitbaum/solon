/**
 * The questions people in Switzerland ask most, each with the articles that
 * settle it, found by the words of the question and not by a model.
 *
 * On 2026-12-25 "My landlord in Zurich raised my rent. How long do I have to
 * contest it?" was answered with a housing-subsidy rule and "Solon found no
 * specific rule", while Art. 270b of the Code of Obligations gives thirty days
 * and Solon holds it. A missed deadline costs a person their case, so these
 * questions do not depend on what a free model thinks of. As everywhere, this
 * only points: the text is read from the law (refs.ts), and an article Solon
 * does not hold is dropped. Every article here was read on 2026-12-25.
 */
import type { ProvisionRef } from "./refs";

export type EverydayOffice = "tenancy-board" | "labour-court";

interface Topic {
  id: string;
  /** Every one of these must be in the question: German, English, French, Italian. */
  all: readonly RegExp[];
  refs: readonly ProvisionRef[];
  /** Who hears it first in Zürich. */
  office?: EverydayOffice;
}

const or = (...articles: string[]): ProvisionRef[] =>
  articles.map((article) => ({ authority: "ch", act: "220", article }));
const schkg = (...articles: string[]): ProvisionRef[] =>
  articles.map((article) => ({ authority: "ch", act: "281.1", article }));

const act = (number: string, ...articles: string[]): ProvisionRef[] =>
  articles.map((article) => ({ authority: "ch", act: number, article }));

export const ASYLUM =
  /asyl(um|e\b|such|ant)|\b(permit|status|ausweis|permis|permesso|bewilligung) n\b|\bn[- ](permit|status|ausweis|bewilligung)|(разрешени|статус|пермит)\p{L}* n\b/iu;
const PROTECTED =
  /\b(permit|status|ausweis|permis|permesso) [fs]\b|\b[fs][- ](permit|status|ausweis)|temporar(il)?y admi|vorläufig aufgenommen|schutzstatus|recogni[sz]ed refugee|anerkannte\p{L}* flüchtling/iu;
const FOREIGNER =
  /\bforeign|immigrant|\b(permit|ausweis|permis|permesso) [bl]\b|\b[bl][- ](permit|ausweis|bewilligung)|ausländ|étranger|stranier/iu;
export const BUSINESS =
  /business|company|self-?employ|freelanc|\bfirm\b|firma|selbst?ständig|unternehmen|gmbh|entreprise|indépendant|impresa|indipendente/iu;
/** A residence permit named by its letter: "status F", "B permit", "Ausweis L". */
export const permitLetter = (letter: string) =>
  new RegExp(
    `\\b(permit|status|ausweis|permis|permesso|bewilligung) ${letter}\\b|\\b${letter}[- ](permit|status|ausweis|bewilligung)|(разрешени|статус|пермит)\\p{L}* ${letter}\\b`,
    "iu",
  );
export const ASSOCIATION = /\bverein|association|associazione|\bclub\b/iu;
export const WORKING = /\bjobs?\b|\bwork|employ|arbeit|erwerb|travail|emploi|lavor|impiego/iu;

const RENT = /\brent(s|al)?\b|miet(e\b|zins|preis)|\bloyer|affitto|pigione/iu;
const HOME =
  /\brent(ed|ing|al)?\b|landlord|tenan(t|cy)|\bleas(e|ing)\b|\bflat\b|apartment|wohnung|(^|[^\p{L}])(ver)?mieter|mietvertrag|mietverhältnis|\bbail(leur)?\b|locataire|logement|appartement|inquilino|locatore|appartamento/iu;
const WORK =
  /\bjob\b|\bwork(er|ing)?\b|employ|\bboss\b|\bfired\b|arbeit(s|geb|nehm)|\bstelle\b|\bchef|entlass|emploi|employeur|travail|licenci|lavoro|licenzia/iu;
const NOTICE =
  /notice|terminat|cancel|kündig|kuendig|résili|congé|disdetta|disdire|fired|dismiss|entlass|licenci|licenzia/iu;

const TOPICS: readonly Topic[] = [
  {
    id: "asylum-seeker-work",
    all: [ASYLUM, new RegExp(`${BUSINESS.source}|${WORKING.source}|verein|association`, "iu")],
    refs: [...act("142.31", "43"), ...act("142.201", "52"), ...act("142.20", "11")],
  },
  {
    id: "protected-work",
    all: [PROTECTED, new RegExp(`${BUSINESS.source}|${WORKING.source}`, "iu")],
    refs: [...act("142.201", "65"), ...act("142.31", "61")],
  },
  {
    id: "foreigner-business",
    all: [FOREIGNER, BUSINESS],
    refs: act("142.20", "19", "38", "46"),
  },
  {
    id: "association",
    all: [
      ASSOCIATION,
      /found|start|open|create|set up|gründ|register|eintrag|statut|fonder|créer|fondare|creare/iu,
    ],
    refs: act("210", "60", "61"),
  },
  {
    id: "rent-increase",
    all: [
      RENT,
      /increas|rais|rise|rose|higher|went up|erhöh|erhoeh|aufschlag|augment|hausse|aument/iu,
    ],
    refs: or("270b", "269d"),
    office: "tenancy-board",
  },
  {
    id: "first-rent",
    all: [
      RENT,
      /initial|first rent|too high|anfangsmiet|zu hoch|missbräuch|abusi|initial|iniziale/iu,
    ],
    refs: or("270", "270b"),
    office: "tenancy-board",
  },
  {
    id: "rent-reduction",
    all: [RENT, /reduc|lower|decreas|senk|herabsetz|réduc|baisse|riduzione/iu],
    refs: or("270a"),
    office: "tenancy-board",
  },
  {
    id: "home-notice",
    all: [HOME, NOTICE],
    refs: or("266c", "266l", "273", "272"),
    office: "tenancy-board",
  },
  {
    id: "home-early-exit",
    all: [HOME, /early|move out|before the end|nachmieter|vorzeitig|ausserterminlich|anticip/iu],
    refs: or("264"),
    office: "tenancy-board",
  },
  {
    id: "home-defects",
    all: [
      HOME,
      /mou?ld|broken|repair|defect|heating|leak|schimmel|kaputt|mangel|mängel|heizung|reparatur|moisi|défaut|chauffage|muffa|difett/iu,
    ],
    refs: or("259a", "259d"),
    office: "tenancy-board",
  },
  {
    id: "home-deposit",
    all: [HOME, /deposit|kaution|depot|garantie|cauzione|garanzia/iu],
    refs: or("257e"),
    office: "tenancy-board",
  },
  {
    id: "sublet",
    all: [/sublet|sublease|airbnb|untermiet|untervermiet|sous-lou|subaffitt|sublocaz/iu],
    refs: or("262"),
    office: "tenancy-board",
  },
  {
    id: "job-notice",
    all: [WORK, NOTICE],
    refs: or("335c", "335b", "336c", "336b"),
    office: "labour-court",
  },
  {
    id: "sick-pay",
    all: [WORK, /\bsick|\bill(ness)?\b|krank|unfall|malad|malatt/iu],
    refs: or("324a", "336c"),
    office: "labour-court",
  },
  {
    id: "holidays",
    all: [WORK, /holiday|vacation|ferien|vacances|vacanz/iu],
    refs: or("329a"),
    office: "labour-court",
  },
  {
    id: "overtime",
    all: [/overtime|überstund|ueberstund|heures suppl|straordinar/iu],
    refs: or("321c"),
    office: "labour-court",
  },
  {
    id: "maternity",
    all: [
      /maternity|paternity|parental leave|mutterschaftsurlaub|vaterschaftsurlaub|congé (de )?(mat|pat)ernité|congedo (di )?(mat|pat)ernità/iu,
    ],
    refs: or("329f", "329g"),
    office: "labour-court",
  },
  {
    id: "reference",
    all: [
      /arbeitszeugnis|(job|work|employer'?s?|employment) (reference|certificate)|certificat de travail|attestato di lavoro/iu,
    ],
    refs: or("330a"),
    office: "labour-court",
  },
  {
    id: "payment-order",
    all: [
      /payment order|zahlungsbefehl|rechtsvorschlag|betrieben|betreibung|commandement de payer|poursuite|precetto esecutivo|debt collection/iu,
    ],
    refs: schkg("74", "17", "8a"),
  },
];

export interface Everyday {
  topics: string[];
  refs: ProvisionRef[];
  office?: EverydayOffice;
}

const REFS_MAX = 5;

/** What a question is about among these, or null. Swiss law only: the caller knows the place. */
export function everydayOf(question: string): Everyday | null {
  const found = TOPICS.filter((topic) => topic.all.every((word) => word.test(question))).slice(
    0,
    2,
  );
  if (found.length === 0) return null;
  const refs = found.flatMap((t) => t.refs);
  return {
    topics: found.map((t) => t.id),
    refs: refs
      .filter((r, i) => refs.findIndex((o) => o.act === r.act && o.article === r.article) === i)
      .slice(0, REFS_MAX),
    office: found.find((t) => t.office)?.office,
  };
}
