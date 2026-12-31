/**
 * Runs a wish (wish.ts): who decides, in a second or two; then the law of every
 * level over the place and a few encyclopedia articles are read side by side,
 * and one more question chooses among what was read. Few and short calls are
 * the design: with one per part, two readers used up what the free models
 * allow a minute (measured 2026-12-24).
 */
import { z } from "zod";
import type { Database } from "@/lib/db/client";
import type { Completer } from "../ask/plan";
import { RESEARCH_AGENT } from "../ask/research";
import { readRefs } from "../ask/refs";
import { searchProvisions, type ProvisionHit } from "../search";
import {
  aboutSubject,
  chooseMessages,
  choiceFrom,
  planFrom,
  planMessages,
  ruleOf,
  sentencesAbout,
  subjectWords,
  surelyAbout,
  type Choice,
  type Level,
  type Page,
  type WishEvent,
  type WishPlan,
} from "./wish";

/** Looking a rule up may take this long; past it, what was found so far is read. */
const LAW_MS = 9_000;
const PAGE_MS = 5_000;
const LEVELS = 4;
/** Some free models think before they write, and with 1,000 they returned nothing. */
const TOKENS = 1800;
const READ = 8;
export const titleStem = (word: string) => Math.max(5, Math.round(word.length * 0.7));
/** "alkoholimüük" is written "alkoholi jaemüük" in the act: the front of a word is searched. */
export const front = (word: string) => word.slice(0, titleStem(word));

export const within = <T>(work: Promise<T>, ms: number, otherwise: T): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    work.catch(() => otherwise),
    new Promise<T>((resolve) => {
      timer = setTimeout(() => resolve(otherwise), ms);
    }),
  ]).finally(() => clearTimeout(timer));
};

/**
 * The deciding level's articles the plan points at, what acts of that name say with its words,
 * and what any act says with each word alone and with the first two together, at every level: which
 * level decides is the model's guess until a rule is found. Each word alone, because asked for all at
 * once the common one buries the rare one: "Lysergid" is in two Swiss articles, "Betäubungsmittel"
 * in hundreds, and the ban on LSD was not among the first five (2026-12-25).
 */
export async function provisionsFor(
  db: Database,
  plan: WishPlan,
  levels: readonly Level[],
): Promise<ProvisionHit[]> {
  const held = levels.filter((l) => l.acts > 0).map((l) => l.key);
  if (held.length === 0) return [];
  const terms = [...plan.words.map(front), ...plan.subject];
  const ordered = [plan.decides, ...held.filter((k) => k !== plan.decides)].slice(0, LEVELS);
  const words = plan.words.slice(0, 3).map(front);
  const anywhere = [words.slice(0, 2), ...words.map((w) => [w])].filter((w) => w.length > 0);
  const [pointed, ...named] = await Promise.all([
    within(
      readRefs(
        db,
        plan.refs.map((r) => ({ ...r, authority: plan.decides })),
      ),
      LAW_MS,
      [],
    ),
    ...anywhere.map((together) =>
      within(
        searchProvisions(db, {
          groups: together.map((w) => [w]),
          authorities: ordered.filter((k) => held.includes(k)),
          limit: 3,
        }),
        LAW_MS,
        [],
      ),
    ),
    ...ordered
      .filter((k) => held.includes(k))
      .flatMap((authority) =>
        plan.acts.map((act) =>
          within(
            // "Betäubungsmittelgesetz" is the act "über die Betäubungsmittel": the end of a word varies.
            searchProvisions(db, {
              terms,
              title: act.slice(0, titleStem(act)),
              authority,
              limit: 3,
            }),
            LAW_MS,
            [],
          ),
        ),
      ),
  ]);
  return aboutSubject(plan, [...pointed, ...named.flat()]).slice(0, READ);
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
  if (!answer.ok) throw new Error(`The encyclopedia answered ${answer.status}`);
  const page = Found.safeParse(await answer.json()).data?.query.pages[0];
  return page ? { title: page.title, url: page.fullurl, text: page.extract } : null;
}

/** An article changes slowly, and the encyclopedia refuses who asks too often. */
const ARTICLE_MS = 24 * 60 * 60 * 1000;
const ARTICLES_MAX = 300;
const read = new Map<string, { at: number; page: Page | null }>();

async function articleKept(words: string): Promise<Page | null> {
  const key = words.toLowerCase();
  const before = read.get(key);
  if (before && Date.now() - before.at < ARTICLE_MS) return before.page;
  const page = await articleFor(words)
    // Asked too often at once, it refuses; a moment later it answers.
    .catch(() => new Promise((r) => setTimeout(r, 1000)).then(() => articleFor(words)));
  if (read.size >= ARTICLES_MAX) read.delete(read.keys().next().value!);
  read.set(key, { at: Date.now(), page });
  return page;
}

/** The articles found, two asked for at a time, each once. */
export async function articlesFor(titles: readonly string[]): Promise<Page[]> {
  const queue = [...new Set(titles)];
  const found: (Page | null)[] = [];
  const work = async () => {
    for (let title = queue.shift(); title; title = queue.shift())
      found.push(await articleKept(title).catch(() => null));
  };
  await Promise.all([work(), work()]);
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
  /** The models that refused so far, and how. */
  refused: readonly string[];
  emit: (event: WishEvent) => void;
}): Promise<void> {
  const { db, wish, place, country, levels, language, emit } = input;
  emit({ type: "step", step: "who" });
  let plan: WishPlan | null = null;
  // Once more, from another model, when the reply is not what was asked for.
  // When nobody answered at all, asking the same models again only makes a reader wait.
  for (const start of [0, 1]) {
    const reply = await input
      .askFrom(start)({ messages: planMessages(wish, place, levels, language), maxTokens: TOKENS })
      .catch(() => null);
    plan = reply && planFrom(reply.text, levels);
    if (plan || !reply) break;
  }
  const tell = (law: number, sentences: number, articles: string[] = [], chose = "") =>
    emit({
      type: "read",
      law,
      sentences,
      articles,
      chose,
      looked: plan ? [...plan.acts, ...plan.words, ...plan.here, ...plan.elsewhere] : [],
      refused: [...input.refused],
    });
  if (!plan) {
    tell(0, 0);
    return emit({ type: "error" });
  }
  const found = plan;
  const level = levels.find((l) => l.key === found.decides)!;
  emit({ type: "who", goal: found.goal, decides: level.key, name: level.name, why: found.why });

  emit({ type: "step", step: "law" });
  const [hits, pages] = await Promise.all([
    provisionsFor(db, found, levels),
    articlesFor([
      // The plain search finds the article on many countries where a title was guessed wrong.
      ...(found.elsewhere.length && found.subject[0]
        ? [`${found.subject[0]} laws by country`]
        : []),
      ...found.elsewhere,
      ...found.here,
    ]),
  ]);
  const sentences = sentencesAbout(pages, subjectWords(found));
  const something = hits.length + sentences.length > 0;
  let choice: Choice | null = null;
  const terms = [...found.words, ...found.subject];
  for (const start of something ? [1, 0] : []) {
    const reply = await input
      .askFrom(start)({
        messages: chooseMessages(wish, place, country, hits, sentences, terms, language),
        maxTokens: TOKENS,
      })
      .catch(() => null);
    const next = reply && choiceFrom(reply.text, hits, sentences, country, terms);
    choice = next ?? choice;
    // Nothing chosen from so much is worth another model's look, once.
    if (!reply || (next && next.rules.length + next.places.length + next.found.length > 0)) break;
  }
  const ruled = levels.find((l) => l.key === choice?.decides);
  if (ruled && choice?.why)
    emit({ type: "who", goal: found.goal, decides: ruled.key, name: ruled.name, why: choice.why });
  emit({
    type: "rules",
    // No model was free to choose: the law read is still the law, the nearest to the subject first.
    rules:
      choice?.rules ??
      surelyAbout(found, hits)
        .filter((h) => h.authority === found.decides)
        .slice(0, 2)
        .map((h) => ruleOf(h, terms)),
    found: choice?.rules.length ? [] : (choice?.found ?? []),
  });
  emit({
    type: "elsewhere",
    places: choice?.places ?? [],
    ...(something && !choice ? { unread: true as const } : {}),
  });
  tell(
    hits.length,
    sentences.length,
    pages.map((p) => p.title),
    choice?.chose,
  );
  emit({ type: "done" });
}
