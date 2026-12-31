/**
 * Turns a conversation into a search: the question stood on its own ("and in
 * Lucerne?" after a question about foxes is a question about foxes), the places
 * it is about, and the few words the law itself would use. The law is written
 * in German, French and Italian; the person may ask in English or Russian, so
 * the words are the model's to translate. Places named in the last message are
 * added whatever the model says: a place the person typed is never dropped.
 */
import { complete, type ChatMessage, type CompleteOptions } from "@bitbaum/ai-kit";
import { countryOf, LAW_AUTHORITIES, LISTED_AUTHORITIES, unionMembers } from "@/lib/config/law";
import { authoritiesNamed } from "./places";
import { refsOf, type ProvisionRef } from "./refs";

export interface Plan {
  question: string;
  /** Authority keys to search; the Confederation whenever the question is about Switzerland. */
  authorities: string[];
  /** Distinctive words as the law words them, flat (the fallback). */
  terms: string[];
  /** The same words as ideas: each a list of alternative stems, the thing asked about first. */
  groups: string[][];
  /** A word from the titles of the acts that probably govern it ("Tierschutzverordnung", "Obligationenrecht"). */
  acts: string[];
  /** The language to answer in, in English ("English", "German", "Russian"). */
  language: string;
  /** The question asks where (in which places) something applies, naming none: see survey.ts. */
  survey?: boolean;
  /** Provisions the model expects to govern it, read straight from the law (refs.ts). */
  refs?: ProvisionRef[];
}

export type Turn = { role: "user" | "assistant"; content: string };
export type Completer = (
  options: Pick<CompleteOptions, "messages" | "maxTokens">,
) => Promise<{ text: string }>;

const KEYS = new Set(LAW_AUTHORITIES.map((a) => a.key));

/**
 * What law Solon holds, in one sentence for the prompts, read from the
 * register so it never goes stale: every place at the top of its own tree
 * (a country, a union, a de facto state) and the US states, by English label.
 */
export const HELD_LAW = `${LISTED_AUTHORITIES.filter(
  (a) => !a.within && a.key !== "intercantonal" && a.place?.scheme !== "bfs_canton",
)
  .map((a) => (a.key === "ch" ? "Switzerland (federal law)" : a.label))
  .join(", ")}; for Switzerland also every canton and many communes`;

const PROMPT = `You prepare a search of the law Solon holds: ${HELD_LAW}. Reply with JSON only:
{"question": "...", "language": "...", "survey": false, "authorities": ["..."], "acts": ["..."], "refs": [{"authority": "ch", "act": "220", "article": "266c"}], "groups": [["..."], ["..."]]}

- question: the user's latest question as one complete question that needs no earlier messages.
- authorities: keys of the places the latest question is about, from: ${LAW_AUTHORITIES.map((a) => `${a.key} (${a.label})`).join(", ")}. Include every place named, and for a comparison with an earlier place include both. Leave out "ch".
- survey: true when the latest question asks WHERE, or in which places, something is allowed or required and names no place ("Where can I keep a fox?", "In which cantons is …?"); then leave authorities empty. Otherwise false.
- language: the language of the user's latest message, in English ("English", "German", "Russian").
- refs: up to 4 provisions you expect to govern the question, each with the authority key, the act's official number (a Swiss SR number: 220 for the Code of Obligations, 210 for the Civil Code, 455.1 for the Animal Welfare Ordinance, 822.11 for the Labour Act) or its abbreviation as in its title (BGB, ArbZG, TierSchG), and the article ("266c", "19"). You are only pointing; the text is read from the law, and a provision Solon does not hold is dropped. Leave it empty if you do not know.
- acts: up to 3 acts that probably govern the question, each as one distinctive word of its title in the law's own language ("Tierschutzverordnung", "Obligationenrecht", "Tulumaksuseadus", "Revenue"). You are only pointing at where to look; what the law says is read from the text, not from you.
- groups: 2 or 3 ideas the provisions must contain together, each a list of 2 to 4 alternative stems as the LAW would word it, in the language each place's law is written in, never the language of the question: German (and French or Italian for places that speak them; French for Luxembourg), Russian for South Ossetia and the subjects of the Russian Federation, Estonian for Estonia, English for the United Kingdom, Wyoming, New Hampshire and the United States. The first idea is the thing the question is about, its most specific nouns (["Fuchs","Füchse","Wildtier"]); then the act or duty (["Haltung","halten","Bewilligung"]). Stems that match inflections. Never a question word, never a word that fits any law ("Gesetz", "Person").`;

const parse = (text: string): Partial<Plan> | null => {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as Partial<Plan>;
  } catch {
    return null;
  }
};

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];

/** The words of a message that could be in a law, when no model could be asked. */
const fallbackTerms = (text: string): string[] => [
  ...new Set((text.toLowerCase().match(/[\p{L}]{5,}/gu) ?? []).slice(0, 8)),
];

/**
 * A plan that did not do its job: no act pointed at, or every search word is one
 * the person typed (the model copied instead of translating into the law's
 * language, so the search cannot find a German provision from English words).
 */
export function weakPlan(plan: Plan, lastMessage: string): boolean {
  const typed = new Set(lastMessage.toLowerCase().match(/[\p{L}]+/gu) ?? []);
  const words = plan.groups.flat().map((w) => w.toLowerCase());
  return plan.acts.length === 0 || words.every((w) => typed.has(w));
}

const RETRY =
  "\n\nYour previous answer was not usable: it named no act, or it copied the user's own words. Name the acts that govern this question (a distinctive word of each title, in the law's own language) and give the groups as stems in the language of each place's law, not the user's.";

export async function planResearch(
  turns: readonly Turn[],
  ask: Completer,
  /** Asked once more, if the first plan is weak; a different model, when there is one. */
  askAgain?: Completer,
  /** What the page the question was asked from adds (scope.ts). */
  context = "",
): Promise<Plan> {
  const last = turns.at(-1)?.content ?? "";
  const prompt = PROMPT + context;
  const first = await planOnce(turns, ask, prompt);
  if (!weakPlan(first, last)) return first;
  const second = askAgain ? await planOnce(turns, askAgain, prompt + RETRY) : first;
  if (!weakPlan(second, last)) return second;
  // A follow-up ("And in Lucerne?") has no subject of its own. Plan the whole conversation as one question.
  const earlier = turns.filter((t) => t.role === "user");
  if (earlier.length > 1) {
    const joined = [{ role: "user" as const, content: earlier.map((t) => t.content).join(" ") }];
    const third = await planOnce(joined, askAgain ?? ask, prompt + RETRY);
    if (!weakPlan(third, earlier.map((t) => t.content).join(" "))) {
      // The places are the ones the person named last, plus whatever the plan found.
      return {
        ...third,
        authorities: [...new Set([...third.authorities, ...authoritiesNamed(last)])],
      };
    }
  }
  // None of them did better: the plan that named the most acts stands.
  return second.acts.length < first.acts.length ? first : second;
}

async function planOnce(turns: readonly Turn[], ask: Completer, prompt: string): Promise<Plan> {
  const last = turns.at(-1)?.content ?? "";
  const messages: ChatMessage[] = [
    { role: "system", content: prompt },
    ...turns.slice(-6).map((t) => ({ role: t.role, content: t.content.slice(0, 1500) })),
  ];
  let planned: Partial<Plan> | null = null;
  try {
    planned = parse((await ask({ messages, maxTokens: 400 })).text);
  } catch {
    planned = null;
  }
  const named = authoritiesNamed(last);
  const fromModel = strings(planned?.authorities).filter((key) => KEYS.has(key) && key !== "ch");
  const local = [...new Set([...fromModel, ...named])];
  // A union's law applies in each member: a question about Luxembourg is asked of EU law too.
  const unions = local.flatMap((key) => {
    const country = countryOf(key);
    return LAW_AUTHORITIES.filter((a) => country && unionMembers(a)?.includes(country)).map(
      (a) => a.key,
    );
  });
  const places = [...new Set([...local, ...unions])];
  // Swiss federal law applies in Switzerland: asked whenever a Swiss place is, or no place is named.
  const swiss = places.length === 0 || places.some((key) => countryOf(key) === "CH");
  const authorities = swiss ? ["ch", ...places] : places;
  const groups = (Array.isArray(planned?.groups) ? planned.groups : [])
    .map((group) => strings(group).slice(0, 6))
    .filter((group) => group.length > 0)
    .slice(0, 4);
  const acts = strings(planned?.acts)
    .map((a) => a.trim())
    .filter((a) => a.length >= 4 && a.length <= 60)
    .slice(0, 3);
  const terms = groups.length ? groups.flat() : fallbackTerms(last);
  return {
    question:
      typeof planned?.question === "string" && planned.question.trim()
        ? planned.question.trim()
        : last,
    authorities,
    terms,
    acts,
    groups: groups.length ? groups : [terms],
    language:
      typeof planned?.language === "string" && planned.language.trim()
        ? planned.language.trim()
        : "the language of the user's last message",
    survey: planned?.survey === true,
    refs: refsOf(planned?.refs, KEYS),
  };
}
