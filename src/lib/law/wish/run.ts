/**
 * Runs a wish (wish.ts): who decides first, in seconds; then, side by side,
 * the rule read from the law and the places where it is already so. Each part
 * is sent as soon as it is known, and one that fails or is slow leaves the
 * others standing.
 */
import {
  defaultProviders,
  readPage,
  webSearch,
  wikipediaProvider,
  type WebEnv,
} from "@bitbaum/ai-kit/web";
import type { Database } from "@/lib/db/client";
import type { Completer } from "../ask/plan";
import { RESEARCH_AGENT } from "../ask/research";
import { readRefs } from "../ask/refs";
import { searchProvisions, type ProvisionHit } from "../search";
import {
  elsewhereFrom,
  elsewhereMessages,
  hereFrom,
  hereMessages,
  plainPage,
  planFrom,
  planMessages,
  ruleMessages,
  rulesFrom,
  type Level,
  type Page,
  type WishEvent,
  type WishPlan,
} from "./wish";

/** Looking a rule up may take this long; past it, what was found so far is read. */
const LAW_MS = 9_000;
const PAGES = 3;
const READ = 6;

const within = <T>(work: Promise<T>, ms: number, otherwise: T): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    work.catch(() => otherwise),
    new Promise<T>((resolve) => {
      timer = setTimeout(() => resolve(otherwise), ms);
    }),
  ]).finally(() => clearTimeout(timer));
};

/** The articles the plan points at, then the acts it names, then any rule with its words. */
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
      within(searchProvisions(db, { terms: plan.words, title, authority, limit: 5 }), LAW_MS, []),
    ),
  ]);
  let hits = [...pointed, ...named.flat()];
  if (hits.length < 2 && plan.words.length > 0)
    hits = [
      ...hits,
      ...(await within(
        searchProvisions(db, { terms: plan.words, authority, limit: 6 }),
        LAW_MS,
        [],
      )),
    ];
  const seen = new Set<string>();
  return hits
    .filter((h) => {
      const id = `${h.actId}#${h.path}`;
      return !seen.has(id) && !!seen.add(id);
    })
    .slice(0, READ);
}

/** The pages an encyclopedia, or the search engines when set up, gives for these words. */
export async function pagesFor(queries: readonly string[], env: WebEnv): Promise<Page[]> {
  const providers = [...defaultProviders(env), wikipediaProvider({ userAgent: RESEARCH_AGENT })];
  const found = await Promise.all(
    queries.map((q) =>
      webSearch(q, { limit: 4, timeoutMs: 5_000 }, { env, providers })
        .then((r) => (r.status === "found" ? r.results : []))
        .catch(() => []),
    ),
  );
  // The best of each search before the second of any.
  const urls = [0, 1, 2, 3].flatMap((i) => found.flatMap((r) => (r[i] ? [r[i].url] : [])));
  const pages = await Promise.all(
    [...new Set(urls)].slice(0, PAGES).map((url) =>
      readPage(url, { maxChars: 150_000, timeoutMs: 8_000 })
        .then((p) => (p.ok ? { url: p.url, title: p.title, text: plainPage(p.text) } : null))
        .catch(() => null),
    ),
  );
  return pages.filter((p): p is Page => !!p && p.text.length > 200);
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
  env: WebEnv;
  emit: (event: WishEvent) => void;
}): Promise<void> {
  const { db, wish, place, country, levels, language, env, emit } = input;
  /** One question to the model, once more to another when the reply is not what was asked for. */
  const asked = async <T>(
    messages: Parameters<Completer>[0]["messages"],
    maxTokens: number,
    read: (text: string) => T | null,
    first: number,
  ): Promise<T | null> => {
    for (const ask of [input.askFrom(first), input.askFrom(first + 1)]) {
      const got = await ask({ messages, maxTokens })
        .then((r) => read(r.text))
        .catch(() => null);
      if (got) return got;
    }
    return null;
  };

  emit({ type: "step", step: "who" });
  const plan = await asked(
    planMessages(wish, place, levels, language),
    900,
    (t) => planFrom(t, levels),
    0,
  );
  if (!plan) return emit({ type: "error" });
  const level = levels.find((l) => l.key === plan.decides)!;
  emit({ type: "who", goal: plan.goal, decides: level.key, name: level.name, why: plan.why });

  const law = async () => {
    emit({ type: "step", step: "law" });
    const hits = level.acts > 0 ? await provisionsFor(db, plan) : [];
    const rules = hits.length
      ? await asked(
          ruleMessages(wish, hits, language),
          600,
          (t) => {
            const read = rulesFrom(t, hits);
            return read.length ? read : null;
          },
          1,
        )
      : null;
    if (rules) return emit({ type: "rules", rules, found: [] });
    const pages = await pagesFor(plan.here, env);
    const found = pages.length
      ? await asked(
          hereMessages(wish, place, country, pages, plan.subject, language),
          700,
          (t) => hereFrom(t, pages),
          1,
        )
      : null;
    emit({ type: "rules", rules: [], found: found ?? [] });
  };
  const world = async () => {
    emit({ type: "step", step: "world" });
    const pages = await pagesFor(plan.elsewhere, env);
    const places = pages.length
      ? await asked(
          elsewhereMessages(wish, place, pages, plan.subject, language),
          1400,
          (t) => {
            const read = elsewhereFrom(t, pages);
            return read.length ? read : null;
          },
          2,
        )
      : null;
    emit({ type: "elsewhere", places: places ?? [] });
  };
  await Promise.all([law(), world()]);
  emit({ type: "done" });
}
