/**
 * Dealing with the City and Canton of Zürich: every office, every service the
 * city takes online, the dealings written out from start to finish, and
 * finding the right one from a person's own words. Facts:
 * src/lib/config/services/zurich/ (the directory read from the authorities'
 * own pages by scripts/zurich-government.ts, the processes and profiles
 * written from them). Server only: the directory is a megabyte.
 */
import { everyTranslation } from "@/lib/i18n/config-catalog";
import { createSearch } from "@bitbaum/searchkit";
import { textIn } from "@/lib/config/services/types";
import { LABOUR_COURT, TENANCY_BOARD } from "@/lib/config/services/zurich/court-offices";
import officesFile from "@/lib/config/services/zurich/offices.json";
import type { CityService, Office } from "@/lib/config/services/zurich/parse";
import {
  EVENTS,
  PROCESSES,
  TOPICS,
  type LifeEvent,
  type Process,
  type Topic,
} from "@/lib/config/services/zurich/processes";
import { EVERYDAY_WORDS } from "@/lib/config/services/zurich/processes/everyday-words";
import { SERVICE_OFFICES } from "@/lib/config/services/zurich/profiles";
import servicesFile from "@/lib/config/services/zurich/services.json";
import { SERVICE_TITLES_EN } from "@/lib/config/services/zurich/titles-en";
import { everydayOf, permitLetter, type EverydayOffice } from "@/lib/law/ask/everyday";
import { germanIdeas } from "@/lib/law/glossary";
import { officesForNeed } from "./needs";

export const ZURICH_OFFICES = officesFile.items as Office[];
export const ZURICH_SERVICES = servicesFile.items as CityService[];
export const ZURICH_READ_ON = officesFile.readOn;
export const ZURICH_PATH = "/government/zurich";

const bySlug = new Map(ZURICH_OFFICES.map((o) => [o.slug, o]));
const byCode = new Map(ZURICH_OFFICES.flatMap((o) => (o.code ? [[o.code, o] as const] : [])));

export const officeBySlug = (slug: string): Office | null => bySlug.get(slug) ?? null;
export const officeOf = (service: CityService): Office | null =>
  service.office
    ? (byCode.get(service.office) ?? null)
    : officeBySlug(SERVICE_OFFICES[service.id] ?? "");
export const servicesOf = (office: Office): CityService[] =>
  ZURICH_SERVICES.filter((s) => officeOf(s) === office);

const byId = new Map(PROCESSES.map((p) => [p.id, p]));
export const processById = (id: string): Process | null => byId.get(id) ?? null;
export const processesOf = (office: Office): Process[] =>
  PROCESSES.filter((p) => p.offices.includes(office.slug));
export const eventById = (id: string): LifeEvent | null => EVENTS.find((e) => e.id === id) ?? null;
/** The life events a process is a step of, so a reader sees what else belongs to it. */
export const eventsWith = (id: string): LifeEvent[] =>
  EVENTS.filter((e) => e.steps.some((s) => s.process === id));
export const processPath = (id: string) => `${ZURICH_PATH}/do/${id}`;
export const eventPath = (id: string) => `${ZURICH_PATH}/life/${id}`;
/** The city's own online services for a process. */
export const servicesFor = (process: Process): CityService[] =>
  ZURICH_SERVICES.filter((s) => process.services?.includes(s.id));

const FIRST_OFFICES: Record<EverydayOffice, string> = {
  "tenancy-board": TENANCY_BOARD,
  "labour-court": LABOUR_COURT,
};
/** The office that hears an everyday dispute first (law/ask/everyday.ts). */
export const everydayOffice = (which: EverydayOffice): Office | null =>
  ZURICH_OFFICES.find((o) => o.name === FIRST_OFFICES[which]) ?? null;

/** A service as a reader sees it: the title they read, and the city's own when that is another. */
export interface ServiceView {
  id: string;
  title: string;
  official: string | null;
  description: string;
  office: { name: string; slug: string | null } | null;
  login: 300 | 400 | null;
  formats: string | null;
  links: { label: string; url: string }[];
}
export interface OfficeView {
  slug: string;
  name: string;
  within: string[];
  phone: string | null;
  email: string | null;
  online: boolean;
}
/** A process as a row: enough to know it is the right one. */
export interface TaskView {
  id: string;
  title: string;
  body: string;
  fee: string | null;
  time: string | null;
}
export interface EventView {
  id: string;
  title: string;
  lead: string;
}
export interface GovernmentFound {
  events: EventView[];
  tasks: TaskView[];
  services: ServiceView[];
  offices: OfficeView[];
}

export function serviceView(s: CityService, locale: string): ServiceView {
  const english = locale === "de" ? undefined : SERVICE_TITLES_EN[s.id];
  const translated = english && textIn({ en: english }, locale);
  const office = officeOf(s);
  return {
    id: s.id,
    title: translated ?? s.title,
    official: translated ? s.title : null,
    description: s.description,
    office: office
      ? { name: office.name, slug: office.slug }
      : s.officeName
        ? { name: s.officeName, slug: null }
        : null,
    login: s.login ?? null,
    formats: s.formats ?? null,
    links: s.links,
  };
}

export const officeView = (o: Office): OfficeView => ({
  slug: o.slug,
  name: o.name,
  within: o.within,
  phone: o.phone ?? null,
  email: o.email ?? null,
  online: Boolean(o.filing?.length),
});

export const taskView = (p: Process, locale: string): TaskView => ({
  id: p.id,
  title: textIn(p.title, locale),
  body: textIn(p.body, locale),
  fee: p.fee ? textIn(p.fee, locale) : null,
  time: p.time ? textIn(p.time, locale) : null,
});
export const eventView = (e: LifeEvent, locale: string): EventView => ({
  id: e.id,
  title: textIn(e.title, locale),
  lead: textIn(e.lead, locale),
});
export const eventViews = (locale: string): EventView[] => EVENTS.map((e) => eventView(e, locale));
export const processesByTopic = (locale: string): { topic: Topic; tasks: TaskView[] }[] =>
  TOPICS.map((topic) => ({
    topic,
    tasks: PROCESSES.filter((p) => p.topic === topic).map((p) => taskView(p, locale)),
  }));

/** A title as every reader may type it. */
const inEveryLanguage = (title: { en?: string; de?: string }): string[] =>
  title.en ? [title.en, title.de ?? "", ...everyTranslation(title.en)] : [];

/** Built on the first search and kept: the lists change only with a deploy. */
let searchers: ReturnType<typeof build> | null = null;
function build() {
  const names = [
    {
      name: "title",
      get: (s: CityService) => [s.title, ...inEveryLanguage({ en: SERVICE_TITLES_EN[s.id] })],
    },
    { name: "links", get: (s: CityService) => s.links.map((l) => l.label) },
  ];
  return {
    // Not the text of a process: "Hund" is the start of its "hundred francs".
    tasks: createSearch(PROCESSES, {
      fields: [
        { name: "title", get: (p) => inEveryLanguage(p.title) },
        { name: "words", get: (p) => p.words ?? "" },
      ],
    }),
    events: createSearch(EVENTS, {
      fields: [{ name: "title", get: (e) => inEveryLanguage(e.title) }],
    }),
    services: createSearch(ZURICH_SERVICES, { fields: names }),
    // Descriptions are long and match by accident, so they are read only when no title fits.
    described: createSearch(ZURICH_SERVICES, {
      fields: [...names, { name: "description", get: (s) => s.description }],
      prefix: "none",
    }),
    offices: createSearch(ZURICH_OFFICES, {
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

const SETTLED = permitLetter("c");

/** Written without spaces between words, or with endings joined on: a word is looked for inside the text. */
const JOINED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

let vocabulary: { id: string; words: string[]; joined: string[] }[] | null = null;
/**
 * The processes that share the most telling words with a sentence, for when no model could read it:
 * a word few processes have counts for more. A guess, and shown as one.
 */
export function closestProcesses(question: string, limit = 3, atLeast = 1.5): string[] {
  vocabulary ??= PROCESSES.map((p) => {
    const others = (EVERYDAY_WORDS[p.id] ?? "").split(" ");
    const spaced = others.filter((w) => !JOINED.test(w)).join(" ");
    return {
      id: p.id,
      words: namingWords(
        `${p.title.en} ${p.title.de ?? ""} ${p.words ?? ""} ${spaced}`.replace(/ё/g, "е"),
      ),
      joined: others.filter((w) => JOINED.test(w)),
    };
  });
  const all = vocabulary;
  // A permit is one letter, too short to be a word of its own.
  const typed = question.slice(0, 400).replace(SETTLED, " cpermit ").replace(/ё/g, "е");
  const joined = [...new Set(all.flatMap((p) => p.joined))].filter((w) => typed.includes(w));
  const asked = [...namingWords(typed).filter((w) => !JOINED.test(w)), ...joined].flatMap(
    (word) => {
      const holds = all
        .filter((p) => p.joined.includes(word) || p.words.some((w) => sameWord(w, word)))
        .map((p) => p.id);
      return holds.length ? [{ holds, weight: Math.log(all.length / holds.length) }] : [];
    },
  );
  return all
    .map(({ id }) => ({
      id,
      score: asked.reduce((sum, a) => sum + (a.holds.includes(id) ? a.weight : 0), 0),
    }))
    .filter((p) => p.score > atLeast)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((p) => p.id);
}

/** What a person typed, as tasks, services and offices; a query in English is read in German too. */
export function findInZurich(typed: string, locale: string): GovernmentFound {
  searchers ??= build();
  const words = typed.slice(0, 200);
  const matter = words.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  if (matter.length < 2) return { events: [], tasks: [], services: [], offices: [] };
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
  const engine = searchers;
  const every = { limit: 12, relax: false };
  // Every word must fit: a page for half the sentence is an answer to another question. What a
  // sentence means is the assistant's to say (lib/assistant/government.ts).
  const tasks = run((q) => engine.tasks.search(q, every), 5);
  const events = run((q) => engine.events.search(q, every), 2);
  let services = run((q) => engine.services.search(q, every), 8);
  if (!services.length) services = run((q) => engine.described.search(q, every), 5);
  // Who hears a dispute with a landlord or an employer, then who a need belongs to, then names.
  const which = everydayOf(words)?.office;
  const known = [
    which ? everydayOffice(which) : null,
    ...officesForNeed(words).map(officeBySlug),
  ].filter((o): o is Office => o !== null);
  // Names are matched as typed; the German words stand in only where no office is known for the need.
  const offices = run(
    (q) => (q === matter || (!known.length && q.length > 4) ? engine.offices.search(q, every) : []),
    8,
  );
  return {
    events: events.map((e) => eventView(e, locale)),
    tasks: tasks.map((t) => taskView(t, locale)),
    services: services.map((s) => serviceView(s, locale)),
    offices: [...new Set([...known, ...offices])].slice(0, 8).map(officeView),
  };
}

/** The city's services by the city's own topics, for a reader who would rather look than type. */
export function servicesByTopic(locale: string): { topic: string; services: ServiceView[] }[] {
  const topics = [...new Set(ZURICH_SERVICES.flatMap((s) => s.topics))].sort((a, b) =>
    a.localeCompare(b, "de"),
  );
  return topics.map((topic) => ({
    topic,
    services: ZURICH_SERVICES.filter((s) => s.topics.includes(topic)).map((s) =>
      serviceView(s, locale),
    ),
  }));
}

/** The offices to list on the page, by who runs them; every other one is found by searching. */
export function officesByLevel(): { level: "city" | "canton" | "court"; offices: OfficeView[] }[] {
  const pick = (test: (o: Office) => boolean) => ZURICH_OFFICES.filter(test).map(officeView);
  return [
    { level: "city", offices: pick((o) => o.level === "city") },
    {
      level: "canton",
      offices: pick(
        (o) =>
          o.level === "canton" && o.within[0] === "Kantonale Verwaltung" && o.within.length <= 2,
      ),
    },
    {
      level: "court",
      offices: pick((o) => o.level === "court" && o.within.length <= 1),
    },
  ];
}
