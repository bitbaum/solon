/**
 * Runs a wish (wish.ts): one question to a model, which answers who decides in
 * seconds and where it is already so; then, side by side, the rule is read from
 * the law and the places are checked against an encyclopedia with one short
 * question more. Each part is sent as soon as it is known, and one that fails
 * or is slow leaves the others standing. Few and short calls are the design:
 * with one per part, two readers used up what the free models allow a minute
 * (measured 2026-12-24).
 */
import { z } from "zod";
import type { Database } from "@/lib/db/client";
import type { Completer } from "../ask/plan";
import { RESEARCH_AGENT } from "../ask/research";
import { readRefs } from "../ask/refs";
import { searchProvisions, type ProvisionHit } from "../search";
import {
  checkedPlaces,
  checkMessages,
  cluesFor,
  planFrom,
  planMessages,
  saidPlaces,
  rulesFrom,
  saidAbout,
  type Level,
  type Page,
  type WishEvent,
  type WishPlan,
} from "./wish";

/** Looking a rule up may take this long; past it, what was found so far is read. */
const LAW_MS = 9_000;
const PAGE_MS = 5_000;

const within = <T>(work: Promise<T>, ms: number, otherwise: T): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    work.catch(() => otherwise),
    new Promise<T>((resolve) => {
      timer = setTimeout(() => resolve(otherwise), ms);
    }),
  ]).finally(() => clearTimeout(timer));
};

/** The articles the plan points at, then what the acts it names say with its words. */
export async function provisionsFor(db: Database, plan: WishPlan): Promise<ProvisionHit[]> {
  const authority = plan.decides;
  const [pointed, ...named] = await Promise.all([
    within(
      readRefs(
        db,
        plan.refs.map((r) => ({ ...r, authority })),
      ),
      LAW_MS,
      [],
    ),
    ...plan.acts.map((title) =>
      within(searchProvisions(db, { terms: plan.words, title, authority, limit: 3 }), LAW_MS, []),
    ),
  ]);
  return [...pointed, ...named.flat()];
}

const Found = z.object({
  query: z.object({
    pages: z.array(z.object({ title: z.string(), extract: z.string(), fullurl: z.string() })),
  }),
});

/** The article an encyclopedia has for these words, as plain text: one request, no page to take apart. */
async function articleFor(words: string): Promise<Page | null> {
  const query = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: words,
    gsrlimit: "1",
    prop: "extracts|info",
    explaintext: "1",
    inprop: "url",
  });
  const answer = await fetch(`https://en.wikipedia.org/w/api.php?${query}`, {
    headers: { "User-Agent": RESEARCH_AGENT },
    signal: AbortSignal.timeout(PAGE_MS),
  });
  const page = Found.safeParse(await answer.json()).data?.query.pages[0];
  return page ? { title: page.title, url: page.fullurl, text: page.extract } : null;
}

export async function articlesFor(titles: readonly string[]): Promise<Page[]> {
  const found = await Promise.all(titles.map((t) => articleFor(t).catch(() => null)));
  const seen = new Set<string>();
  return found.filter((p): p is Page => !!p && !seen.has(p.url) && !!seen.add(p.url));
}

export async function runWish(input: {
  db: Database;
  wish: string;
  place: string;
  country: string;
  levels: readonly Level[];
  language: string;
  /** Asks the models, the nth of them first. */
  askFrom: (start: number) => Completer;
  emit: (event: WishEvent) => void;
}): Promise<void> {
  const { db, wish, place, country, levels, language, emit } = input;
  emit({ type: "step", step: "who" });
  let plan: WishPlan | null = null;
  // Once more, from another model, when the reply is not what was asked for.
  for (const start of [0, 1])
    plan ??= await input
      .askFrom(start)({ messages: planMessages(wish, place, levels, language), maxTokens: 1800 })
      .then((r) => planFrom(r.text, levels))
      .catch(() => null);
  if (!plan) return emit({ type: "error" });
  const found = plan;
  const level = levels.find((l) => l.key === found.decides)!;
  emit({ type: "who", goal: found.goal, decides: level.key, name: level.name, why: found.why });

  const law = async () => {
    emit({ type: "step", step: "law" });
    const rules = level.acts > 0 ? rulesFrom(found, await provisionsFor(db, found)) : [];
    const said = rules.length
      ? []
      : saidAbout(country, await articlesFor(found.here), found.subject);
    emit({ type: "rules", rules, found: said });
  };
  const world = async () => {
    // What the model knows is of use at once; what a page shows of it follows.
    emit({ type: "elsewhere", places: saidPlaces(found), checked: false });
    const clues = found.places.length
      ? cluesFor(found, await articlesFor(found.elsewhere.concat(found.here)))
      : [];
    const places = clues.length
      ? await input
          .askFrom(1)({ messages: checkMessages(wish, found, clues), maxTokens: 700 })
          .then((r) => checkedPlaces(r.text, found, clues))
          .catch(() => null)
      : null;
    emit({ type: "elsewhere", places: places ?? saidPlaces(found), checked: true });
  };
  await Promise.all([law(), world()]);
  emit({ type: "done" });
}
