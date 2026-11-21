/**
 * "Where can I legally keep a fox?" names no place: it asks about all of
 * them. A survey searches the law of every place Solon holds a whole body of
 * law for (each country, each Swiss canton, each US state), keeps only
 * provisions that name the thing asked about, and asks the model one narrow
 * question per place: from these provisions, is it allowed, allowed with a
 * permit, forbidden, or not settled? Every verdict cites the provisions it
 * rests on; a place where nothing was found says so and is never guessed.
 * A canton with no rule of its own takes the Confederation's, and says so.
 */
import { REPLIES_INSTRUCTION } from "@bitbaum/chatkit";
import type { ChatMessage } from "@bitbaum/ai-kit";
import { LAW_AUTHORITIES, LISTED_AUTHORITIES, countryOf } from "@/lib/config/law";
import { GLOBE_FEATURES, globeId } from "@/lib/config/law/globe";
import type { Database } from "@/lib/db/client";
import { searchProvisions, type ProvisionHit } from "../search";
import type { Completer, Plan } from "./plan";

export const VERDICTS = ["allowed", "permit", "forbidden", "unclear"] as const;
export type Verdict = (typeof VERDICTS)[number];

/** One place's answer, as the map and the list show it. */
export interface SurveyPlace {
  authority: string;
  /** The place's name in the reader's language. */
  name: string;
  /** Where it is drawn on the globe (`countries:756`), if it is a country or a US state. */
  feature: string | null;
  /** `none`: nothing in its law (or above it) names the thing asked about. */
  verdict: Verdict | "none";
  /** One line, in the reader's language: what the rule is. */
  why: string;
  /** The provisions it rests on, as the answer's handles: `L3`. */
  cite: string[];
  /** The authority whose rule it takes when it has none of its own (`ch` for a canton). */
  from?: string;
}

export interface Survey {
  places: SurveyPlace[];
  /** The provisions, in the order their handles number them. */
  hits: ProvisionHit[];
}

const BY_KEY = new Map(LAW_AUTHORITIES.map((a) => [a.key, a]));

/**
 * The places a survey asks: every authority that is a whole country or state
 * on the globe whose law Solon reads, every Swiss canton, and the Confederation (whose rule a
 * canton without its own takes). Unions are left out: their law is read
 * through their members.
 */
export const SURVEY_AUTHORITIES: readonly string[] = LISTED_AUTHORITIES.filter(
  (a) =>
    !a.members && (a.key in GLOBE_FEATURES || a.place?.scheme === "bfs_canton" || a.key === "ch"),
).map((a) => a.key);

const WHERE =
  /\b(where|which (countries|cantons|states|places)|wo\b|in welchen|welche[nr]? (länder|kantone|staaten|orte)|où|dans quels|dove|in quali|где|в каких)\b/iu;

/** The question asks where something applies and names no place of its own. */
export function isSurvey(plan: Plan, named: readonly string[]): boolean {
  return named.length === 0 && (plan.survey === true || WHERE.test(plan.question));
}

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * How closely a provision names the thing asked about: 2 when it names the
 * most specific word (the fox itself), 1 when only a broader one (wild
 * animals), 0 when neither, and it is not kept.
 */
export function subjectScore(hit: ProvisionHit, subject: readonly string[]): number {
  const text = plain(`${hit.heading} ${hit.text}`);
  const has = (stem: string) => stem.length >= 3 && text.includes(plain(stem).slice(0, 6));
  if (subject.length > 0 && has(subject[0]!)) return 2;
  return subject.slice(1).some(has) ? 1 : 0;
}

/** A provision names the thing asked about: a stem of the plan's first idea is in its words. */
export const namesSubject = (hit: ProvisionHit, subject: readonly string[]) =>
  subjectScore(hit, subject) > 0;

/** At most this many provisions per place: the verdict needs the rule, not the act. */
export const PER_PLACE = 3;

async function inBatches<T, R>(items: readonly T[], size: number, f: (t: T) => Promise<R>) {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await Promise.all(items.slice(i, i + size).map(f))));
  }
  return out;
}

/**
 * The provisions that name the thing asked about, a few per place, each
 * place's own law: first in the acts the plan points at (the animal welfare
 * ordinance), then anywhere; those naming the thing itself first.
 */
export async function surveyRetrieve(
  db: Database,
  plan: Plan,
  authorities: readonly string[] = SURVEY_AUTHORITIES,
): Promise<Map<string, ProvisionHit[]>> {
  const subject = plan.groups[0] ?? plan.terms;
  const groups = plan.groups.slice(0, 2);
  const found = await inBatches(authorities, 6, async (authority) => {
    const lists = await Promise.all([
      ...plan.acts.map((title) => searchProvisions(db, { groups, title, authority, limit: 4 })),
      searchProvisions(db, { groups, authority, limit: PER_PLACE * 3 }),
    ]);
    const seen = new Set<string>();
    const hits = lists
      .flat()
      .filter((h) => {
        const id = `${h.actId}#${h.path}`;
        if (h.authority !== authority || seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .map((hit, order) => ({ hit, order, score: subjectScore(hit, subject) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .slice(0, PER_PLACE)
      .map((x) => x.hit);
    return [authority, hits] as const;
  });
  return new Map(found.filter(([, hits]) => hits.length > 0));
}

/** Places a model is asked about at once: small enough to answer well and in time. */
export const PER_CALL = 6;

const PROMPT = (
  language: string,
) => `You read provisions of law and say, for each place, what they provide on one question. Reply with JSON only:
{"places": [{"authority": "<key>", "verdict": "allowed" | "permit" | "forbidden" | "unclear", "why": "...", "cite": ["L1"]}]}

- One entry per place listed below, and only those.
- verdict, from that place's provisions only: "allowed" (permitted without a permit), "permit" (allowed only with a permit, licence or authorisation), "forbidden" (prohibited), "unclear" (the provisions touch the subject but do not settle the question).
- If a place's provisions do not bear on the question at all, use "unclear" and say so in why.
- why: one short sentence in ${language}, the rule in plain words, no handles.
- cite: the handles of the provisions the verdict rests on, only from that place's own list. Never a handle from another place.
- Never decide from what you know: only from the text given.`;

const parse = (text: string): unknown => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
};

/** Each place's verdict, from its own provisions; the rest of the places as found or taken from above. */
export async function classifySurvey(
  ask: Completer,
  plan: Plan,
  found: ReadonlyMap<string, readonly ProvisionHit[]>,
  authorities: readonly string[] = SURVEY_AUTHORITIES,
  /** The reader's names for places; the English label otherwise. */
  nameOf: (key: string) => string = (key) => BY_KEY.get(key)?.label ?? key,
): Promise<Survey> {
  const hits: ProvisionHit[] = [];
  const handles = new Map<string, string[]>();
  for (const [authority, list] of found) {
    handles.set(
      authority,
      list.map((hit) => {
        hits.push(hit);
        return `L${hits.length}`;
      }),
    );
  }
  const decided = new Map<string, { verdict: Verdict; why: string; cite: string[] }>();
  if (hits.length > 0) {
    const block = (authority: string, list: readonly ProvisionHit[]) => {
      const ids = handles.get(authority)!;
      const label = BY_KEY.get(authority)?.label ?? authority;
      return `PLACE ${authority} (${label})\n${list
        .map(
          (hit, i) => `[${ids[i]}] ${hit.title ?? ""} — ${hit.heading}\n${hit.text.slice(0, 600)}`,
        )
        .join("\n")}`;
    };
    // A few places per call, all at once: one call over every place is too long to answer in time.
    const entries = [...found];
    const calls: (typeof entries)[] = [];
    for (let i = 0; i < entries.length; i += PER_CALL) calls.push(entries.slice(i, i + PER_CALL));
    const replies = await Promise.all(
      calls.map(async (batch) => {
        try {
          return parse(
            (
              await ask({
                messages: [
                  { role: "system", content: PROMPT(plan.language) },
                  {
                    role: "user",
                    content: `Question: ${plan.question}\n\n${batch.map(([a, l]) => block(a, l)).join("\n\n")}`,
                  },
                ],
                maxTokens: 900,
              })
            ).text,
          );
        } catch {
          return null;
        }
      }),
    );
    for (const reply of replies) {
      const rows = (reply as { places?: unknown })?.places;
      for (const row of Array.isArray(rows) ? rows : []) {
        const r = row as { authority?: unknown; verdict?: unknown; why?: unknown; cite?: unknown };
        if (typeof r.authority !== "string" || !found.has(r.authority)) continue;
        const own = handles.get(r.authority)!;
        const cite = (Array.isArray(r.cite) ? r.cite : []).filter(
          (c): c is string => typeof c === "string" && own.includes(c),
        );
        const verdict = VERDICTS.includes(r.verdict as Verdict)
          ? (r.verdict as Verdict)
          : "unclear";
        decided.set(r.authority, {
          // A verdict that cites nothing it was given is not one.
          verdict: cite.length > 0 ? verdict : "unclear",
          why: typeof r.why === "string" ? r.why.slice(0, 240) : "",
          cite: cite.length > 0 ? cite : own,
        });
      }
    }
    // A place the model skipped still says what was found there.
    for (const [authority] of found) {
      if (!decided.has(authority))
        decided.set(authority, { verdict: "unclear", why: "", cite: handles.get(authority)! });
    }
  }
  const places = authorities.map((authority): SurveyPlace => {
    const feature = GLOBE_FEATURES[authority] ? globeId(GLOBE_FEATURES[authority]!) : null;
    const name = nameOf(authority);
    const own = decided.get(authority);
    // The law above it applies there too (a canton is bound by the Confederation's): where its own
    // provisions do not settle the question, the rule above does, and says whose it is.
    const above =
      BY_KEY.get(authority)?.within ?? (countryOf(authority) === "CH" ? "ch" : undefined);
    const inherited = above && above !== authority ? decided.get(above) : undefined;
    if (own && (own.verdict !== "unclear" || !inherited || inherited.verdict === "unclear"))
      return { authority, name, feature, ...own };
    if (inherited) return { authority, name, feature, ...inherited, from: above };
    return { authority, name, feature, verdict: "none", why: "", cite: [] };
  });
  return { places, hits };
}

/** What the answer is told about the survey: each place's verdict, to write up grouped. */
export function surveyBrief(survey: Survey): string {
  const lines = survey.places
    .filter((p) => p.verdict !== "none")
    .map(
      (p) =>
        `${BY_KEY.get(p.authority)?.label ?? p.authority}: ${p.verdict}${p.from ? ` (by ${BY_KEY.get(p.from)?.label ?? p.from} law)` : ""} [${p.cite.join(", ")}]${p.why ? ` — ${p.why}` : ""}`,
    );
  const none = survey.places
    .filter((p) => p.verdict === "none")
    .map((p) => BY_KEY.get(p.authority)?.label ?? p.authority);
  return `\n\nThis question asks WHERE. Solon searched the law of every place it holds and decided, for each, from the provisions below:\n${lines.join("\n") || "(no place's law names it)"}\n${none.length ? `Nothing found in the law Solon holds for: ${none.join(", ")}.` : ""}\n\nAnswer grouped by verdict (allowed, allowed with a permit, forbidden, not settled), naming the places in each group with their handles. Swiss cantons that only take the Confederation's rule can be named together ("every canton, by federal law [L1]"). Then say where nothing was found: Solon does not hold every place's law, and that is not an answer for those places. A map of the verdicts is shown under the answer; do not draw one.`;
}

/**
 * The answer's prompt for a survey: the verdicts, and the text of only the
 * provisions they rest on, cut short. Every provision found for every place
 * at full length is too long to answer from in time (measured live: the fox
 * question failed while writing).
 */
export function surveyMessages(
  turns: readonly { role: "user" | "assistant"; content: string }[],
  plan: Plan,
  survey: Survey,
): ChatMessage[] {
  const used = new Set(
    survey.places.filter((p) => p.verdict !== "none" && !p.from).flatMap((p) => p.cite),
  );
  const provisions = survey.hits
    .map((hit, i) => ({ hit, id: `L${i + 1}` }))
    .filter(({ id }) => used.has(id))
    .map(
      ({ hit, id }) =>
        `[${id}] ${BY_KEY.get(hit.authority)?.label ?? hit.authority} — ${hit.title ?? ""}, ${hit.heading}\n${hit.text.slice(0, 500)}`,
    )
    .join("\n\n");
  const system = `You answer a question about WHERE something is allowed, from the law Solon holds. Write in ${plan.language}, plainly, short first.

Rules:
- Use only the verdicts and provisions below. Never add law from memory.
- Cite every statement with its handle in square brackets right after it, e.g. "A permit is required [L3]." Use only handles listed below.
- This is legal information from the published text, not advice.
${surveyBrief(survey)}

${REPLIES_INSTRUCTION}

PROVISIONS
${provisions || "(none)"}`;
  return [{ role: "system", content: system }, ...turns.slice(-4)];
}
