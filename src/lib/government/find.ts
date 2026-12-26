/**
 * Finding the right dealing, office or form of a place from a person's own
 * words, without any AI.
 */
import { createSearch } from "@bitbaum/searchkit";
import { EVERYDAY_WORDS } from "@/lib/config/services/zurich/processes/everyday-words";
import type { CityService, Office } from "@/lib/config/services/zurich/parse";
import type { Process } from "@/lib/config/services/process";
import { SERVICE_TITLES_EN } from "@/lib/config/services/zurich/titles-en";
import { everyTranslation } from "@/lib/i18n/config-catalog";
import { everydayOf, permitLetter } from "@/lib/law/ask/everyday";
import { germanIdeas } from "@/lib/law/glossary";
import {
  dealingsOf,
  eventsOf,
  eventView,
  taskView,
  type EventView,
  type Government,
  type TaskView,
} from "./governments";
import { officesForNeed } from "./needs";
import {
  everydayOffice,
  isZurich,
  officeBySlug,
  officesIn,
  officeView,
  servicesIn,
  serviceView,
  type OfficeView,
  type ServiceView,
} from "./offices";

export interface GovernmentFound {
  events: EventView[];
  tasks: TaskView[];
  services: ServiceView[];
  offices: OfficeView[];
}

/** A title as every reader may type it. */
const inEveryLanguage = (title: { en?: string; de?: string }): string[] =>
  title.en ? [title.en, title.de ?? "", ...everyTranslation(title.en)] : [];

/** Built on a place's first search and kept: the lists change only with a deploy. */
const searchers = new Map<string, ReturnType<typeof build>>();
function searchersOf(government: Government) {
  const known = searchers.get(government.id) ?? build(government);
  searchers.set(government.id, known);
  return known;
}
function build(government: Government) {
  const names = [
    {
      name: "title",
      get: (s: CityService) => [s.title, ...inEveryLanguage({ en: SERVICE_TITLES_EN[s.id] })],
    },
    { name: "links", get: (s: CityService) => s.links.map((l) => l.label) },
  ];
  return {
    // Not the text of a process: "Hund" is the start of its "hundred francs".
    tasks: createSearch(dealingsOf(government), {
      fields: [
        { name: "title", get: (p) => inEveryLanguage(p.title) },
        { name: "words", get: (p) => p.words ?? "" },
      ],
    }),
    events: createSearch(eventsOf(government), {
      fields: [{ name: "title", get: (e) => inEveryLanguage(e.title) }],
    }),
    services: createSearch(servicesIn(government), { fields: names }),
    // Descriptions are long and match by accident, so they are read only when no title fits.
    described: createSearch(servicesIn(government), {
      fields: [...names, { name: "description", get: (s) => s.description }],
      prefix: "none",
    }),
    offices: createSearch(officesIn(government), {
      fields: [
        { name: "name", get: (o) => o.name },
        { name: "code", get: (o) => o.code },
      ],
      // The office a person deals with before a desk deep inside one, and the city's own first.
      rank: (o) => (o.level === "city" ? 10 : 5) - o.within.length,
    }),
  };
}

/** Words that say nothing about the matter: "How do I get a …". Without them the matter is what is searched. */
const FILLER =
  /(?<!\p{L})(how|do|does|i|can|to|the|a|an|my|me|in|of|for|get|want|need|where|what|is|zurich|zürich|please|with|about|wie|kann|ich|einen|eine|ein|mein|meine|meinen|der|die|das|den|wo|was|ist|für|bitte|möchte|will|brauche|apply|order|meinem|muss|zu|zum|zur|there|should|this|that|have|has|was|am|i'm|got|yesterday|today|gestern|heute|who|someone|somebody|open|after|year|years|week|weeks|month|next|new|with|from|come|just|there|wer|jemand|nach|neu|jahr|jahre|avec|pour|dans|une|les|des|mon|mes|che|con|per|una|mio|mia)(?!\p{L})/giu;

/** The words of a text that name something: four letters are enough to know "driving" from "drive". */
const namingWords = (text: string): string[] => [
  ...new Set(
    text
      .replace(FILLER, " ")
      .toLowerCase()
      .split(/[^\p{L}]+/u)
      .filter((w) => w.length > 2),
  ),
];
const sameWord = (a: string, b: string): boolean =>
  a === b ||
  (Math.min(a.length, b.length) > 3 &&
    Math.abs(a.length - b.length) < 4 &&
    a.slice(0, 4) === b.slice(0, 4) &&
    (a.startsWith(b.slice(0, -2)) || b.startsWith(a.slice(0, -2))));

/** What a word that only begins like the asked one counts for, beside the word itself. */
const ALIKE = 0.8;
/** And one that names the dealing: a passport to renew is a passport first. */
const CALLED = 1.6;

/** The same word, or its plural: "debt" and "debts", "tax" and "taxes". */
const oneOrMany = (a: string, b: string): boolean =>
  a === b || [`${a}s`, `${a}es`].includes(b) || [`${b}s`, `${b}es`].includes(a);

const SETTLED = permitLetter("c");

/** Written without spaces between words, or with endings joined on: a word is looked for inside the text. */
const JOINED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

interface Vocabulary {
  id: string;
  /** What the dealing is called. */
  title: string[];
  words: string[];
  joined: string[];
}
const vocabularies = new Map<string, Vocabulary[]>();
function vocabularyOf(government: Government) {
  const known = vocabularies.get(government.id);
  if (known) return known;
  const words = dealingsOf(government).map((p) => {
    const others = (EVERYDAY_WORDS[p.id] ?? "").split(" ");
    const spaced = others.filter((w) => !JOINED.test(w)).join(" ");
    return {
      id: p.id,
      title: namingWords(Object.values(p.title).join(" ")),
      words: namingWords(
        `${Object.values(p.title).join(" ")} ${p.words ?? ""} ${spaced}`.replace(/ё/g, "е"),
      ),
      joined: others.filter((w) => JOINED.test(w)),
    };
  });
  vocabularies.set(government.id, words);
  return words;
}

/**
 * The processes that share the most telling words with a sentence, for when no model could read it:
 * a word few processes have counts for more. A guess, and shown as one.
 */
export function closestProcesses(
  question: string,
  government: Government,
  limit = 3,
  atLeast = 1.5,
): string[] {
  const all = vocabularyOf(government);
  // A permit is one letter, too short to be a word of its own.
  const typed = question.slice(0, 400).replace(SETTLED, " cpermit ").replace(/ё/g, "е");
  const joined = [...new Set(all.flatMap((p) => p.joined))].filter((w) => typed.includes(w));
  const asked = [...namingWords(typed).filter((w) => !JOINED.test(w)), ...joined].flatMap(
    (word) => {
      const holds = all
        .filter((p) => p.joined.includes(word) || p.words.some((w) => sameWord(w, word)))
        .map((p) => p.id);
      // The word itself is worth more than one that begins alike: "fired" is not "firearm".
      const itself = all
        .filter((p) => p.joined.includes(word) || p.words.some((w) => oneOrMany(w, word)))
        .map((p) => p.id);
      const called = all.filter((p) => p.title.some((w) => oneOrMany(w, word))).map((p) => p.id);
      return holds.length
        ? [{ holds, itself, called, weight: Math.log(all.length / holds.length) }]
        : [];
    },
  );
  return all
    .map(({ id }) => ({
      id,
      score: asked.reduce(
        (sum, a) =>
          sum +
          a.weight *
            (a.called.includes(id)
              ? CALLED
              : a.itself.includes(id)
                ? 1
                : a.holds.includes(id)
                  ? ALIKE
                  : 0),
        0,
      ),
    }))
    .filter((p) => p.score > atLeast)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((p) => p.id);
}

/** What a person typed, without its filler, and how to look for it: English is read in German too. */
function reading(typed: string) {
  const words = typed.slice(0, 200);
  const matter = words.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  if (matter.length < 2) return null;
  const queries = [
    ...new Set([matter, ...germanIdeas(words).flat()].filter((q) => q.trim().length > 1)),
  ];
  const run = <T>(
    search: (query: string) => readonly { item: T; index: number }[],
    limit: number,
  ): T[] => {
    const lists = queries.map((q) => search(q));
    const seen = new Set<number>();
    const out: T[] = [];
    for (let i = 0; out.length < limit && lists.some((l) => i < l.length); i++)
      for (const l of lists) {
        const hit = l[i];
        if (!hit || seen.has(hit.index) || out.length >= limit) continue;
        seen.add(hit.index);
        out.push(hit.item);
      }
    return out;
  };
  return { words, matter, run };
}
const every = { limit: 12, relax: false };

/** Only the dealings, for a guess at what a sentence is about: offices and forms take far longer. */
export const dealingsFor = (government: Government, typed: string): readonly Process[] =>
  reading(typed)?.run((q) => searchersOf(government).tasks.search(q, every), 5) ?? [];

/** What a person typed, as tasks, services and offices. */
export function findIn(government: Government, typed: string, locale: string): GovernmentFound {
  const read = reading(typed);
  if (!read) return { events: [], tasks: [], services: [], offices: [] };
  const { words, matter, run } = read;
  const engine = searchersOf(government);
  // Every word must fit: a page for half the sentence is an answer to another question. What a
  // sentence means is the assistant's to say (lib/assistant/government.ts).
  const tasks = run((q) => engine.tasks.search(q, every), 5);
  const events = run((q) => engine.events.search(q, every), 2);
  let services = run((q) => engine.services.search(q, every), 8);
  if (!services.length) services = run((q) => engine.described.search(q, every), 5);
  // Who hears a dispute with a landlord or an employer, then who a need belongs to, then names.
  const which = isZurich(government) ? everydayOf(words)?.office : undefined;
  const known = [
    which ? everydayOffice(which) : null,
    ...(isZurich(government) ? officesForNeed(words) : []).map(officeBySlug),
  ].filter((o): o is Office => o !== null);
  // Names are matched as typed; the German words stand in only where no office is known for the need.
  const offices = run(
    (q) => (q === matter || (!known.length && q.length > 4) ? engine.offices.search(q, every) : []),
    8,
  );
  return {
    events: events.map((e) => eventView(e, locale, government)),
    tasks: tasks.map((t) => taskView(t, locale, government)),
    services: services.map((s) => serviceView(s, locale)),
    offices: [...new Set([...known, ...offices])].slice(0, 8).map(officeView),
  };
}
