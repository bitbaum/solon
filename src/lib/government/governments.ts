/**
 * The dealings a place's people have: its own, and those of every level above
 * it that it does not tell for itself (lib/config/services/governments.ts).
 * A dealing's number is the same everywhere; its address is under the place
 * the reader is in, so the way back leads to where they came from.
 */
import { GOVERNMENTS, type Government } from "@/lib/config/services/governments";
import type { LifeEvent, PaperKind } from "@/lib/config/services/life-event";
import type { Move } from "@/lib/config/services/move";
import type { Process, Topic } from "@/lib/config/services/process";
import { townOf } from "@/lib/config/places/towns";
import { textIn } from "@/lib/config/services/types";
import { TOPICS } from "@/lib/config/services/zurich/processes";

export { GOVERNMENTS, type Government };

const governmentById = new Map(GOVERNMENTS.map((g) => [g.id, g]));
export const governmentOf = (id: string): Government | null => governmentById.get(id) ?? null;
/** The place most of the pages were written for first, and the one a question is about unless it says. */
export const ZURICH = governmentOf("zurich")!;

/** Whether a path of the atlas lies under another: `a/b/c` under `a/b` and under `a`. */
const liesIn = (path: string, outer: string) => path.startsWith(`${outer}/`);

/**
 * The government above one, whose dealings hold here too: the nearest whose place this one's lies
 * in. Read from the places' own paths, so no government names its parent.
 */
const above = new Map(
  GOVERNMENTS.map((g) => [
    g.id,
    GOVERNMENTS.filter((o) => liesIn(g.path, o.path))
      .sort((a, b) => b.path.length - a.path.length)
      .at(0) ?? null,
  ]),
);
export const aboveOf = (government: Government): Government | null =>
  above.get(government.id) ?? null;

/** A government and those above it, the nearest first. */
export function lineOf(government: Government): Government[] {
  const next = aboveOf(government);
  return [government, ...(next ? lineOf(next) : [])];
}

/** The language a place's offices are written to in; English where no level says. */
export const languageOf = (government: Government): "de" | "en" =>
  lineOf(government).find((g) => g.language)?.language ?? "en";

/** What holds for the people of a place: the nearest level's first. */
const dealings = new Map<string, Process[]>();
export function dealingsOf(government: Government): Process[] {
  const known = dealings.get(government.id);
  if (known) return known;
  const line = lineOf(government);
  const covered = new Set(line.flatMap((g) => g.covers ?? []));
  const all = line.flatMap((g) => g.processes).filter((p) => !covered.has(p.id));
  dealings.set(government.id, all);
  return all;
}

const byId = new Map(GOVERNMENTS.flatMap((g) => g.processes.map((p) => [p.id, { p, g }] as const)));
export const processById = (id: string): Process | null => byId.get(id)?.p ?? null;
/** The level that decides a dealing. */
export const levelOf = (id: string): Government => byId.get(id)?.g ?? ZURICH;
/** A dealing as a place's page has it: null for one of another country or another city. */
export const processIn = (government: Government, id: string): Process | null =>
  lineOf(government).includes(levelOf(id)) ? processById(id) : null;

/** The nearest level the atlas has a page for: what "its record" leads to. */
export const recordOf = (government: Government): Government =>
  lineOf(government).find((g) => g.atlas !== false) ?? government;

/** The nearest government for a place of the atlas, by its path. */
export const governmentFor = (path: string | null | undefined): Government | null =>
  (path
    ? GOVERNMENTS.filter((g) => path === g.path || liesIn(path, g.path))
        .sort((a, b) => b.path.length - a.path.length)
        .at(0)
    : null) ?? null;

export const GOVERNMENT_PATH = "/government";
export const placePath = (government: Government) => `${GOVERNMENT_PATH}/${government.id}`;
/** Under the place asked for where the dealing holds there, else under the level that decides it. */
export function processPath(id: string, government?: Government): string {
  const at = government && processIn(government, id) ? government : levelOf(id);
  return `${placePath(at)}/do/${id}`;
}
export const eventsOf = (government: Government): readonly LifeEvent[] => government.events ?? [];
export const eventById = (government: Government, id: string): LifeEvent | null =>
  eventsOf(government).find((e) => e.id === id) ?? null;
export const eventPath = (government: Government, id: string) =>
  `${placePath(government)}/life/${id}`;
/** The page that writes the papers a kind of business needs. */
export const papersPath = (government: Government, kind: PaperKind) =>
  `${placePath(government)}/papers/${kind}`;
/** A move to another jurisdiction, as this place or a level above it states it. */
export const moveIn = (government: Government, id: string): Move | null =>
  lineOf(government)
    .flatMap((level) => level.moves ?? [])
    .find((m) => m.id === id) ?? null;
export const movePath = (government: Government, id: string) =>
  `${placePath(government)}/move/${id}`;
/** The life events a process is a step of, so a reader sees what else belongs to it. */
export const eventsWith = (government: Government, id: string): LifeEvent[] =>
  eventsOf(government).filter((e) => e.steps.some((s) => s.process === id));

/** The government a page of the site is about; null for every other page. */
export function governmentAt(path: string): Government | null {
  const [, section, id] = path.split("/");
  if (`/${section}` === GOVERNMENT_PATH) return id ? governmentOf(id) : null;
  // A town's own page (/zurich) and what lies behind it are about its government too.
  const town = townOf(section ?? "");
  return town && "government" in town ? governmentOf(town.government) : null;
}
/** The one a question names, where that is another country or city than the page's. */
export const governmentNamed = (question: string): Government | null =>
  GOVERNMENTS.find((g) => g.named?.test(question)) ?? null;

/**
 * Whose dealings a question is about: the place it names, unless the reader is on the page of a
 * place inside that country already; else the page's place, also on a page of the atlas. Null on
 * the page of a place whose dealings are not written out.
 */
export function governmentAbout(path: string, question: string): Government | null {
  const place = path.startsWith("/places/") ? path.slice("/places/".length) : null;
  const at = governmentAt(path) ?? governmentFor(place);
  const named = governmentNamed(question);
  // On the page of a place not written out here, Zürich's offices are no answer.
  if (!named || !at)
    return named ?? at ?? (place || townOf(path.split("/")[1] ?? "") ? null : ZURICH);
  const countryOf = (g: Government) => lineOf(g).at(-1);
  // "Inside" it: on the page of the country itself, the place the question names is the answer.
  return countryOf(at) === countryOf(named) && at !== countryOf(at) ? at : named;
}

/** A process as a row: enough to know it is the right one. Which authority decides is on its page. */
export interface TaskView {
  id: string;
  href: string;
  title: string;
  body: string;
  fee: string | null;
  time: string | null;
}
export interface EventView {
  id: string;
  href: string;
  title: string;
  lead: string;
}
export const taskView = (p: Process, locale: string, government: Government): TaskView => ({
  id: p.id,
  href: processPath(p.id, government),
  title: textIn(p.title, locale),
  body: textIn(p.body, locale),
  fee: p.fee ? textIn(p.fee, locale) : null,
  time: p.time ? textIn(p.time, locale) : null,
});
export const eventView = (e: LifeEvent, locale: string, government: Government): EventView => ({
  id: e.id,
  href: eventPath(government, e.id),
  title: textIn(e.title, locale),
  lead: textIn(e.lead, locale),
});
export const processesByTopic = (
  locale: string,
  government: Government,
): { topic: Topic; tasks: TaskView[] }[] =>
  TOPICS.map((topic) => ({
    topic,
    tasks: dealingsOf(government)
      .filter((p) => p.topic === topic)
      .map((p) => taskView(p, locale, government)),
  })).filter((g) => g.tasks.length > 0);
