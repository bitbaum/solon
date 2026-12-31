/**
 * Misfits: where a model's text names what is the model's own, and the place
 * the draft is for has no such thing by that name
 * (design: docs/design/2026-12-law-as-model.md, "Misfits").
 *
 * Pure, and derived on every read: nothing here is stored. It reads the
 * draft's text as it stands, the model authority's vocabulary and the target
 * authority's, and says which provisions still carry which names. It decides
 * nothing and changes nothing: a person replaces the words, removes the
 * provision or keeps it, and a kept one stays counted.
 *
 * The function knows no authority, office or place. What it finds is what the
 * vocabularies hold (src/lib/config/law/vocabulary.ts, and the place names
 * read from Places). Where the model has no vocabulary it says the text was
 * not checked, which is a different statement from "nothing was found".
 */
import type { VocabularyKind, VocabularyTerm } from "@/lib/config/law/vocabulary";

/** One provision of the draft as it reads now. `id` is its path, or any stable key for a new one. */
export interface DraftProvision {
  id: string;
  heading: string;
  text: string;
}

/** An authority's names in the shape the check reads: its recorded terms, with its place names added. */
export interface Vocabulary {
  authority: string;
  terms: readonly VocabularyTerm[];
}

/** One name found in one provision. */
export interface MisfitName {
  /** The term's key in the model's vocabulary. */
  term: string;
  kind: VocabularyKind;
  /** The name as a reader is shown it: the term's first form in the draft's language. */
  name: string;
  /** The words as the provision writes them, each once, in the order met. */
  found: string[];
  /** How often the provision uses them. */
  count: number;
  /**
   * What the target calls its own thing of the same kind, when its vocabulary
   * says: in the draft's language where it has the word, else in its own
   * (`lang` says which). Null when the target's vocabulary has no such thing.
   */
  targetCalls: { text: string; lang: string } | null;
}

export interface Misfit {
  provision: string;
  heading: string;
  names: MisfitName[];
  /**
   * Where in the provision's text the names stand, in order, never overlapping.
   * `stemEnd` is where the recorded form ends and an ending or the rest of a
   * compound begins; it equals `end` where the word is the form itself.
   */
  marks: { start: number; end: number; stemEnd: number; term: string }[];
}

export type MisfitReport =
  /** The model authority has no vocabulary: the text was not checked. */
  | { checked: false }
  | {
      checked: true;
      /** The kinds of name the model's vocabulary holds, so a page can say what was looked for. */
      covers: VocabularyKind[];
      /** False when nothing is recorded for the target: no name could be matched to one of its own. */
      targetKnown: boolean;
      misfits: Misfit[];
      /** Per name, in how many provisions it still stands; most first, then by name. */
      byTerm: { term: string; kind: VocabularyKind; name: string; provisions: number }[];
    };

/** Scripts written without spaces between words: a form may stand anywhere in a run of letters. */
const UNSPACED =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]/u;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `Landtag*` is the stem and whether its endings and compounds count too. */
const stemOf = (form: string) =>
  form.endsWith("*") ? { stem: form.slice(0, -1), open: true } : { stem: form, open: false };

/** The form as a reader is shown it. */
const shown = (form: string) => stemOf(form).stem;

function finder(form: string): RegExp {
  const { stem, open } = stemOf(form);
  const body = escape(stem.trim()).replace(/\s+/g, "\\s+");
  // The form itself is the one group, so a match says where its ending begins.
  if (UNSPACED.test(stem)) return new RegExp(`(${body})`, "gu");
  return new RegExp(
    `(?<![\\p{L}\\p{N}])(${body})${open ? "[\\p{L}-]*" : ""}(?![\\p{L}\\p{N}])`,
    "giu",
  );
}

/** A language's forms, or those of its base language (`de` for `de-CH`). */
const formsIn = (term: VocabularyTerm, lang: string): readonly string[] =>
  term.forms[lang] ?? term.forms[lang.split("-")[0]!] ?? [];

/** What the target calls its own thing of this concept: the draft's language first, else any it has. */
function calledBy(target: Vocabulary | null, concept: string | undefined, lang: string) {
  if (!target || !concept) return null;
  const own = target.terms.find((t) => t.concept === concept);
  if (!own) return null;
  const here = formsIn(own, lang)[0];
  if (here) return { text: shown(here), lang };
  const [other] = Object.entries(own.forms).flatMap(([l, forms]) =>
    forms[0] ? [{ text: shown(forms[0]), lang: l }] : [],
  );
  return other ?? null;
}

/**
 * Which provisions of a draft still name what is the model's own.
 *
 * `model` and `target` are the two authorities' vocabularies, null where
 * nothing is recorded. A name the target uses for the same thing in the
 * draft's language (two places that both call their parliament by one word,
 * or share a currency) is not a misfit.
 */
export function findMisfits(input: {
  provisions: readonly DraftProvision[];
  /** The language the draft is written in. */
  lang: string;
  model: Vocabulary | null;
  target: Vocabulary | null;
}): MisfitReport {
  const { provisions, lang, model, target } = input;
  const terms = (model?.terms ?? []).filter((t) => formsIn(t, lang).length > 0);
  if (!model || terms.length === 0) return { checked: false };

  // The target's own words for the same concept, lower-cased: such a word is at home there too.
  const atHome = new Map<string, Set<string>>();
  for (const own of target?.terms ?? []) {
    if (!own.concept) continue;
    const words = atHome.get(own.concept) ?? new Set<string>();
    for (const form of formsIn(own, lang)) words.add(shown(form).toLowerCase());
    atHome.set(own.concept, words);
  }

  // Longest stem first, so a longer name is never read as the shorter one inside it.
  const finders = terms
    .flatMap((term) => formsIn(term, lang).map((form) => ({ term, form, find: finder(form) })))
    .sort((a, b) => shown(b.form).length - shown(a.form).length);

  const misfits: Misfit[] = [];
  for (const provision of provisions) {
    const marks: Misfit["marks"] = [];
    const names = new Map<string, MisfitName>();
    for (const { term, find } of finders) {
      for (const match of provision.text.matchAll(find)) {
        const start = match.index;
        const end = start + match[0].length;
        if (marks.some((m) => start < m.end && end > m.start)) continue;
        if (term.concept && atHome.get(term.concept)?.has(match[0].toLowerCase())) continue;
        marks.push({ start, end, stemEnd: start + (match[1]?.length ?? 0), term: term.key });
        const name = names.get(term.key) ?? {
          term: term.key,
          kind: term.kind,
          name: shown(formsIn(term, lang)[0]!),
          found: [],
          count: 0,
          targetCalls: calledBy(target, term.concept, lang),
        };
        if (!name.found.includes(match[0])) name.found.push(match[0]);
        name.count += 1;
        names.set(term.key, name);
      }
    }
    if (marks.length === 0) continue;
    marks.sort((a, b) => a.start - b.start);
    // The names in the order the provision first uses them.
    const order = [...new Set(marks.map((m) => m.term))];
    misfits.push({
      provision: provision.id,
      heading: provision.heading,
      names: order.map((key) => {
        const name = names.get(key)!;
        const first = new Map(name.found.map((f) => [f, provision.text.indexOf(f)]));
        return { ...name, found: [...name.found].sort((a, b) => first.get(a)! - first.get(b)!) };
      }),
      marks,
    });
  }

  const counted = new Map<
    string,
    { term: string; kind: VocabularyKind; name: string; provisions: number }
  >();
  for (const misfit of misfits) {
    for (const { term, kind, name } of misfit.names) {
      const seen = counted.get(term) ?? { term, kind, name, provisions: 0 };
      seen.provisions += 1;
      counted.set(term, seen);
    }
  }
  return {
    checked: true,
    covers: [...new Set(terms.map((t) => t.kind))],
    targetKnown: Boolean(target && target.terms.length > 0),
    misfits,
    byTerm: [...counted.values()].sort(
      (a, b) => b.provisions - a.provisions || a.name.localeCompare(b.name),
    ),
  };
}
