/**
 * How the suggestions read the held law (run.ts `SuggestSources`): the
 * existing search over the place's own acts and over every other place's, the
 * templates held as acts, and one provision whole. Reading only.
 */
import { sql } from "drizzle-orm";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { MODEL_TEXTS } from "@/lib/config/law/models";
import { textIn } from "@/lib/config/services/types";
import type { Database } from "@/lib/db/client";
import { ideasQuery, questionIdeas } from "../ask/stems";
import { modelActs } from "../models/sync";
import { readProvision } from "../register/coverage";
import { searchProvisions, type ProvisionHit } from "../search";
import { AMEND_LANG } from "../view";
import { front, titleStem, within } from "../wish/run";
import type { SuggestSources } from "./run";
import { inTurn, type SuggestPlan } from "./suggest";

/** Looking a rule up may take this long; past it, what was found so far is read. */
const LAW_MS = 9_000;
/** How many passages a model reads at once: more, and the free models stop answering. */
const HERE = 8;
const ELSEWHERE = 4;

const idOf = (hit: ProvisionHit) => `${hit.actId}#${hit.path}`;
const speaks = (hit: ProvisionHit, word: string) =>
  `${hit.heading} ${hit.text}`.toLowerCase().includes(front(word).toLowerCase());

/** Each once, those carrying most of the words first; among equals the search's own order stands. */
function ranked(hits: readonly ProvisionHit[], words: readonly string[]): ProvisionHit[] {
  const seen = new Set<string>();
  const matched = (hit: ProvisionHit) => words.filter((w) => speaks(hit, w)).length;
  return hits
    .filter((hit) => !seen.has(idOf(hit)) && !!seen.add(idOf(hit)))
    .map((hit, i) => ({ hit, i, n: matched(hit) }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map(({ hit }) => hit);
}

export function lawSources(
  db: Database,
  input: {
    /** The authority the aim is for. */
    authority: string;
    locale: string;
    /** An authority's name in the reader's language. */
    nameOf: (authority: string) => string;
  },
): SuggestSources {
  const { authority, locale } = input;
  const models = LAW_AUTHORITIES.filter((a) => a.models).map((a) => a.key);
  const others = LAW_AUTHORITIES.filter((a) => a.key !== authority && !a.models);
  const today = new Date().toISOString().slice(0, 10);
  const languages = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });
  return {
    async lawLanguages() {
      const found = await db.execute(sql`
        SELECT v.lang, count(*)::int AS n
        FROM legal_act_versions v
        JOIN legal_acts a ON a.id = v.act_id AND a.in_force
        WHERE a.authority = ${authority} AND v.in_force_to IS NULL
        GROUP BY v.lang ORDER BY n DESC LIMIT 3
      `);
      return (found.rows as { lang: string }[]).flatMap((row) => languages.of(row.lang) ?? []);
    },

    async otherLanguages() {
      const keys = others.map((a) => a.key).join(",");
      if (!keys) return [];
      const found = await within(
        db.execute(sql`
          SELECT v.lang, count(*)::int AS n
          FROM legal_act_versions v
          JOIN legal_acts a ON a.id = v.act_id AND a.in_force
          WHERE a.authority = ANY(string_to_array(${keys}, ',')) AND v.in_force_to IS NULL
          GROUP BY v.lang ORDER BY n DESC LIMIT 6
        `),
        LAW_MS,
        null,
      );
      return ((found?.rows ?? []) as { lang: string }[]).flatMap(
        (row) => languages.of(row.lang) ?? [],
      );
    },

    /**
     * The first two words together, each word alone, the acts the plan points at, and the aim's
     * own stems: asked for all at once, a common word buries the rare one (wish/run.ts).
     */
    async here(plan: SuggestPlan, aim: string) {
      const words = plan.words.slice(0, 4).map(front);
      const together = [words.slice(0, 2), ...words.map((w) => [w])].filter((w) => w.length > 0);
      const own = ideasQuery(questionIdeas(aim));
      const found = await Promise.all([
        ...together.map((group) =>
          within(
            searchProvisions(db, { groups: group.map((w) => [w]), authority, limit: 4 }),
            LAW_MS,
            [],
          ),
        ),
        ...plan.acts.map((act) =>
          within(
            searchProvisions(db, {
              terms: [...words, ...plan.subject],
              title: act.slice(0, titleStem(act)),
              authority,
              limit: 4,
            }),
            LAW_MS,
            [],
          ),
        ),
        ...(own
          ? [within(searchProvisions(db, { tsquery: own, authority, limit: 4 }), LAW_MS, [])]
          : []),
      ]);
      return ranked(found.flat(), [...plan.words, ...plan.subject]).slice(0, HERE);
    },

    /**
     * Law held for every other place, one passage for each act; never a template.
     * Each set of words is its own search (English, the place's own language, the
     * languages other places' law is held in) and each takes its turn: asked for
     * together, the words of one language bury a law written in another.
     */
    async elsewhere(plan: SuggestPlan) {
      const sets = [plan.subject, plan.elsewhere.map(front), plan.words.map(front)].filter(
        (set) => set.length > 0,
      );
      if (sets.length === 0 || others.length === 0) return [];
      const found = await Promise.all(
        sets.map((set) =>
          within(
            searchProvisions(db, {
              groups: [set],
              authorities: others.map((a) => a.key),
              limit: 12,
            }),
            LAW_MS,
            [],
          ),
        ),
      );
      const words = sets.flat();
      const acts = new Set<string>();
      return inTurn(found.map((hits) => ranked(hits, words)))
        .filter(
          (hit) =>
            hit.authority !== authority &&
            !models.includes(hit.authority) &&
            !acts.has(hit.actId) &&
            !!acts.add(hit.actId),
        )
        .slice(0, ELSEWHERE)
        .map((hit) => ({
          ...hit,
          place: LAW_AUTHORITIES.find((a) => a.key === hit.authority)?.label ?? hit.authority,
          placeName: input.nameOf(hit.authority),
        }));
    },

    async models() {
      const held = await modelActs(db, MODEL_TEXTS);
      return {
        blank: held.find((m) => m.text.provisions.length === 0)?.actId ?? null,
        templates: held
          .filter((m) => m.text.provisions.length > 0)
          .map(({ text, actId }) => ({
            actId,
            title: text.title,
            summary: textIn(text.summary, "en"),
            shown: { summary: textIn(text.summary, locale), author: textIn(text.author, locale) },
          })),
      };
    },

    /** In the language the page that writes a change opens the act in, so the hash it is pinned to fits. */
    async provision(actId: string, path: string) {
      const held = await readProvision(db, { actId, path, lang: AMEND_LANG, on: today });
      if (!held || held.inForceTo) return null;
      return {
        lang: held.lang,
        path: held.path,
        heading: held.heading,
        text: held.text,
        sourceUrl: held.sourceUrl,
      };
    },
  };
}
