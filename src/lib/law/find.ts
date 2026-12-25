/**
 * Finding the law the way a person types it (design:
 * docs/design/2026-11-law-navigation.md). The fleet's one search is
 * `@bitbaum/searchkit`; this is how the law goes through it, as OrangeCat's
 * ⌘K and Solon's places do:
 *
 *   1. The vocabulary — every word of every act title in force — is built once
 *      and kept five minutes.
 *   2. What was typed is expanded into the words of that vocabulary it could
 *      mean within searchkit's typo budget, so "Mietzis" also asks for "Mietzins".
 *   3. The database returns candidates: titles holding the typed or corrected
 *      words (folded alike, so "zurich" finds Zürich), and provisions through
 *      the full-text index.
 *   4. searchkit ranks the titles and returns the ranges to mark. Provisions
 *      keep `searchProvisions`' own order, which prefers the fundamental act;
 *      their excerpt carries the marks.
 *
 * When nothing matches, `suggestion` is the closest query made of words that exist.
 */
import {
  candidates,
  createVocabulary,
  didYouMean,
  rerank,
  tokenize,
  umlautSpelling,
  words,
  type Range,
  type Vocabulary,
} from "@bitbaum/searchkit";
import { sql, type SQL } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { kept } from "@/lib/kept";
import { foldName, foldedSql } from "@/lib/places/fold";
import type { ActSearchHit } from "./register/coverage";
import { countryOf } from "@/lib/config/law";
import { germanIdeas } from "./glossary";
import { searchProvisions, type ProvisionHit } from "./search";

const VOCABULARY_FRESH_MS = 60 * 60 * 1000;
/** The same search is answered from what was found in the last hour. */
const FOUND_MS = 60 * 60 * 1000;
const FOUND_MAX = 300;
/** Corrected spellings asked of the database per typed word: enough for a slip, bounded for the query. */
const CORRECTIONS_PER_WORD = 3;
const ACT_CANDIDATES = 120;

export interface LawVocabulary {
  vocab: Vocabulary;
  /** A folded word as the titles write it ("zurich" → "zürich"), for the text index, which does not fold. */
  written: Map<string, string>;
}

const vocabularies = new WeakMap<Database, () => Promise<LawVocabulary>>();

/**
 * The words of every act title in force, as searchkit compares them. Reading
 * them takes seconds and they change about once a week, so they are refreshed
 * behind the reader's back (kept.ts).
 */
export function lawVocabulary(db: Database): Promise<LawVocabulary> {
  let get = vocabularies.get(db);
  if (!get) {
    get = kept(() => buildVocabulary(db), VOCABULARY_FRESH_MS);
    vocabularies.set(db, get);
  }
  return get();
}

async function buildVocabulary(db: Database): Promise<LawVocabulary> {
  const rows = await db.execute(sql`
    SELECT DISTINCT n.text AS title
    FROM legal_act_names n
    JOIN legal_acts a ON a.id = n.act_id AND a.in_force
    WHERE n.kind = 'title' AND n.superseded_at IS NULL
  `);
  const written = new Map<string, string>();
  const entries = (rows.rows as { title: string }[]).flatMap(({ title }) =>
    tokenize(title).flatMap((token) => {
      if (!written.has(token.term))
        written.set(token.term, title.slice(token.start, token.end).toLowerCase());
      // Also as typed without its umlaut ("zuerich"), as searchkit indexes it.
      const spelt = umlautSpelling(title.slice(token.start, token.end));
      return spelt ? [token.term, spelt] : [token.term];
    }),
  );
  return { vocab: createVocabulary(entries), written };
}

export interface QueryWords {
  /** Each typed word with the spellings the titles know that it could mean (the typed one first). */
  perWord: { typed: string; spellings: string[] }[];
}

/**
 * The typed words, each with the title words one slip away; a word no title comes near is kept
 * as typed. A word the titles know, or the start of one, is no slip and gets no corrections:
 * "Hund" once also asked for "und" and "Bund", which found nearly every article and took seconds.
 */
export function expandWords(query: string, { vocab, written }: LawVocabulary): QueryWords {
  return {
    perWord: [...new Set(words(query))].map((typed) => {
      const found = candidates(vocab, typed, { limit: 100 });
      if (found.some((c) => c.typos === 0)) {
        const spelt = written.get(typed);
        return { typed, spellings: spelt && spelt !== typed ? [typed, spelt] : [typed] };
      }
      const near = found.slice(0, CORRECTIONS_PER_WORD).map((c) => written.get(c.term) ?? c.term);
      return { typed, spellings: [typed, ...near] };
    }),
  };
}

const titleHolds = (text: string): SQL =>
  sql`${foldedSql(sql`n.text`)} LIKE ${`%${foldName(text).replace(/[\\%_]/g, "\\$&")}%`}`;

/** A typed phrase as ideas for `searchProvisions`: each word with the spellings the titles know, so a slip still finds it. */
export async function queryGroups(db: Database, query: string): Promise<string[][]> {
  const { perWord } = expandWords(query.slice(0, 200), await lawVocabulary(db));
  return perWord.map((w) => w.spellings);
}

export interface FoundAct extends ActSearchHit {
  /** What matched in `title`, as ranges into it. */
  marks: Range[];
}

/** Acts whose title holds the typed words (or words one slip away), ranked by searchkit. */
export async function findActs(
  db: Database,
  input: { query: string; authority?: string; limit?: number },
  vocabulary?: LawVocabulary,
): Promise<FoundAct[]> {
  const query = input.query.trim().slice(0, 100);
  if (!query) return [];
  const { perWord } = expandWords(query, vocabulary ?? (await lawVocabulary(db)));
  const everyWord = perWord.map((w) => sql`(${sql.join(w.spellings.map(titleHolds), sql` OR `)})`);
  const rows = await db.execute(sql`
    SELECT a.id, a.authority, a.kind, a.in_force AS "inForce", a.status_stated AS "statusStated",
           n.text AS title, num.value AS "systematicNumber", ou.value AS "officialUrl"
    FROM legal_acts a
    JOIN legal_act_names n ON n.act_id = a.id AND n.kind = 'title' AND n.superseded_at IS NULL
    LEFT JOIN legal_act_identifiers num
      ON num.act_id = a.id AND num.scheme = 'systematic_number' AND num.superseded_at IS NULL
    LEFT JOIN legal_act_identifiers ou
      ON ou.act_id = a.id AND ou.scheme = 'official_url' AND ou.superseded_at IS NULL
    WHERE a.in_force
      AND (${input.authority ?? null}::text IS NULL OR a.authority = ${input.authority ?? null})
      AND (${titleHolds(query)} OR (${sql.join(everyWord.length ? everyWord : [sql`false`], sql` AND `)}))
    ORDER BY length(n.text)
    LIMIT ${ACT_CANDIDATES}
  `);
  const found = (rows.rows as unknown as Omit<FoundAct, "marks" | "lexfindId">[]).map((r) => ({
    ...r,
    lexfindId: null,
  }));
  return rerank(
    found,
    {
      fields: [
        { name: "title", get: (a) => a.title },
        { name: "number", get: (a) => a.systematicNumber },
      ],
    },
    query,
  )
    .map(({ item, hit }) => ({ ...item, marks: hit?.matches.title ?? [] }))
    .slice(0, input.limit ?? 20);
}

export interface LawFound {
  acts: FoundAct[];
  provisions: ProvisionHit[];
  /** The closest query of existing words, when nothing matched. */
  suggestion: string | null;
}

/** Where an English word is searched in German when no place is chosen: the places people here live under. */
const GERMAN_FIRST = ["ch", "zh", "bfs261"];

/** Whether a place's law is written in German, or no place was chosen. */
const readsGerman = (authority?: string): boolean =>
  !authority || ["CH", "LI", "DE", "AT"].includes(countryOf(authority) ?? "");

/** Two lists as one, taking turns, none twice. */
export function both<T>(
  a: readonly T[],
  b: readonly T[],
  limit: number,
  key: (t: T) => string,
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    for (const item of [a[i], b[i]]) {
      if (!item || seen.has(key(item))) continue;
      seen.add(key(item));
      out.push(item);
    }
  return out.slice(0, limit);
}

const found = new Map<string, { at: number; value: LawFound }>();

/** `findLawNow`, remembering what was found. An empty answer is not kept: it may have run out of time. */
export async function findLaw(db: Database, input: FindInput): Promise<LawFound> {
  const key = JSON.stringify([
    input.query.trim().toLowerCase(),
    input.authority ?? "",
    input.actLimit ?? 0,
    input.textLimit ?? 0,
  ]);
  const before = found.get(key);
  if (before && Date.now() - before.at < FOUND_MS) return before.value;
  const value = await findLawNow(db, input);
  if (value.acts.length && value.provisions.length) {
    found.delete(key);
    found.set(key, { at: Date.now(), value });
    if (found.size > FOUND_MAX) found.delete(found.keys().next().value!);
  }
  return value;
}

interface FindInput {
  query: string;
  authority?: string;
  actLimit?: number;
  textLimit?: number;
}

/** Titles and text for what was typed, with typos forgiven and a "did you mean" when nothing matches. */
async function findLawNow(db: Database, input: FindInput): Promise<LawFound> {
  const query = input.query.trim().slice(0, 200);
  if (!query) return { acts: [], provisions: [], suggestion: null };
  const vocabulary = await lawVocabulary(db);
  const { perWord } = expandWords(query, vocabulary);
  // "Building permit" is Baubewilligung in the law of a German-speaking place (glossary.ts).
  const ideas = readsGerman(input.authority) ? germanIdeas(query) : [];
  const [typedActs, typedProvisions, germanActs, germanProvisions] = await Promise.all([
    findActs(db, { query, authority: input.authority, limit: input.actLimit }, vocabulary),
    // Each typed word is one idea whose alternatives are its corrected spellings: all ideas first, then the first alone.
    searchProvisions(db, {
      groups: perWord.map((w) => w.spellings),
      authority: input.authority,
      limit: input.textLimit ?? 10,
      // An English phrase in German law: its German reading, below, is the one that will find it.
      budgetMs: ideas.length ? 1500 : 4000,
    }),
    ideas.length === 1
      ? findActs(
          db,
          { query: ideas[0]![0]!, authority: input.authority, limit: input.actLimit },
          vocabulary,
        )
      : [],
    ideas.length
      ? searchProvisions(db, {
          groups: ideas,
          ...(input.authority ? { authority: input.authority } : { authorities: GERMAN_FIRST }),
          limit: input.textLimit ?? 10,
          budgetMs: 3000,
        })
      : [],
  ]);
  const actLimit = input.actLimit ?? 20;
  const textLimit = input.textLimit ?? 10;
  // Both readings of the words, half each when both find something.
  const acts = both(typedActs, germanActs, actLimit, (a) => a.id);
  const provisions = both(
    typedProvisions,
    germanProvisions,
    textLimit,
    (p) => `${p.actId}#${p.path}`,
  );
  return {
    acts,
    provisions,
    suggestion:
      acts.length === 0 && provisions.length === 0 ? didYouMean(query, vocabulary.vocab) : null,
  };
}
