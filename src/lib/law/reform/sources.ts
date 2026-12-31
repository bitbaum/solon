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
import { expressionQuery, expressionsQuery, searchProvisions, type ProvisionHit } from "../search";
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

/** The front of each word of an expression: an inflected ending does not hide it. */
const fronts = (expression: string) => expression.split(/\s+/).filter(Boolean).map(front).join(" ");

/** Each provision once, in the order given. */
function once(hits: readonly ProvisionHit[]): ProvisionHit[] {
  const seen = new Set<string>();
  return hits.filter((hit) => !seen.has(idOf(hit)) && !!seen.add(idOf(hit)));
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
     * The first two expressions together, each expression alone, the acts the plan points at,
     * and the aim's own stems, each its own search taking its turn: asked for all at once, a
     * common word buries the rare one (wish/run.ts). An expression of several words is searched
     * whole, or "legal regime" finds every provision that says "legal".
     */
    async here(plan: SuggestPlan, aim: string) {
      const words = plan.words.map(fronts);
      const alone = [...new Set(words.map(expressionQuery).filter(Boolean))];
      const queries = [...(alone.length > 1 ? [`(${alone[0]}) & (${alone[1]})`] : []), ...alone];
      const own = ideasQuery(questionIdeas(aim));
      const found = await Promise.all([
        ...queries.map((tsquery) =>
          within(searchProvisions(db, { tsquery, authority, limit: 3 }), LAW_MS, []),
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
      return once(inTurn(found)).slice(0, HERE);
    },

    /**
     * Law held for every other place, one passage for each act; never a template.
     * Each set of words is its own search (English, the place's own language, the
     * languages other places' law is held in) and each takes its turn: asked for
     * together, the words of one language bury a law written in another.
     */
    async elsewhere(plan: SuggestPlan) {
      const sets = [plan.subject, plan.elsewhere.map(fronts), plan.words.map(fronts)]
        .map(expressionsQuery)
        .filter(Boolean);
      if (sets.length === 0 || others.length === 0) return [];
      const found = await Promise.all(
        sets.map((tsquery) =>
          within(
            searchProvisions(db, { tsquery, authorities: others.map((a) => a.key), limit: 12 }),
            LAW_MS,
            [],
          ),
        ),
      );
      const acts = new Set<string>();
      return inTurn(found)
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
