/**
 * Checks of a draft or a reform programme
 * (design: docs/design/2026-12-reform-programme.md, "Checks are content").
 *
 * Each check is a pure function over the drafts as they read now and over
 * content somebody recorded with its source. It has three outcomes and no
 * fourth:
 *
 *   passed        it looked, and found nothing to look at
 *   open          it found something a person should look at, and says what
 *   not_checked   there was nothing to look with: no content for this place,
 *                 no words in the draft's language, no held figure
 *
 * "Not checked" is never shown as "passed". A check finds words and numbers,
 * not meaning: it cannot say whether a draft is wise, lawful or enforceable,
 * and no page says it can. Nothing a check finds is stored.
 */
import type { CapacitySignal, OutsideDependency, ReadSource } from "@/lib/config/law/reform";
import type { TaskText } from "@/lib/config/services/types";
import { findMisfits, type DraftProvision, type Vocabulary } from "@/lib/law/adopt/misfits";
import {
  checkChanges,
  type AmendedProvision,
  type Change,
  type ChangeProblem,
  type Provision,
} from "@/lib/law/amend/changes";

export const CHECK_KEYS = ["references", "bodies", "outside", "capacity", "standing"] as const;
export type CheckKey = (typeof CHECK_KEYS)[number];
export type CheckOutcome = "passed" | "open" | "not_checked";

/** One draft as the checks read it. */
export interface CheckedDraft {
  id: string;
  title: string;
  /** The language its text is written in. */
  lang: string;
  /**
   * A whole text (made from another place's law, from a template or from
   * nothing) rather than a change to an act the place has.
   */
  whole: boolean;
  changes: readonly Change[];
  /** The act's text in force now in that language; null when none is held. */
  now: readonly Provision[] | null;
  /** The act as it would read with the changes. */
  amended: readonly AmendedProvision[];
  /** For a whole text made from another authority's act: that authority's names. */
  modelVocabulary: Vocabulary | null;
}

export type Finding =
  /** A change that no longer fits the text it was written against. */
  | {
      kind: "target";
      draft: string;
      problem: ChangeProblem["kind"] | "no_text";
      where: string;
    }
  /** Words the draft writes that point at an article the act does not have, or that the draft removes. */
  | {
      kind: "reference";
      draft: string;
      problem: "missing" | "removed";
      heading: string;
      reference: string;
    }
  /** A body of another place the draft still names. */
  | { kind: "body_foreign"; draft: string; name: string; provisions: number }
  /** A whole text that names no body of the place it is for. */
  | { kind: "body_none"; draft: string }
  /** Recorded content: something outside the place, or something that stands in the way. */
  | { kind: "content"; key: string; text: TaskText; sources: readonly ReadSource[] }
  /** Something the drafts ask for, beside the place's own held figure. */
  | {
      kind: "figure";
      signal: string;
      label: TaskText;
      words: string[];
      drafts: string[];
      figure: HeldFigure;
    }
  /** Something the drafts ask for that no held statistic measures here. */
  | { kind: "no_figure"; signal: string; label: TaskText; words: string[]; drafts: string[] };

export interface CheckResult {
  key: CheckKey;
  outcome: CheckOutcome;
  /** What a person should look at (open), or what could not be looked at (not checked). */
  findings: Finding[];
  /** What was looked at, as counts a page can say: "7 changes and 3 references". */
  looked: Readonly<Record<string, number>>;
  /** Why nothing was checked, when nothing was. */
  why?: "no_drafts" | "no_content" | "no_words" | "no_figure";
  /** The page the names or the list were read from, when one is recorded. */
  source?: ReadSource;
}

/** The words a draft itself writes: what it rewords and what it adds. */
export const writtenBy = (draft: CheckedDraft): DraftProvision[] =>
  draft.amended.flatMap((p, i) =>
    p.status === "replaced" || p.status === "inserted"
      ? [{ id: p.path ?? `new-${i}`, heading: p.heading, text: p.text }]
      : [],
  );

/** The whole text of a draft as it reads, without what it removes. */
const wholeText = (draft: CheckedDraft): DraftProvision[] =>
  draft.amended.flatMap((p, i) =>
    p.status === "repealed" ? [] : [{ id: p.path ?? `new-${i}`, heading: p.heading, text: p.text }],
  );

/** What a check of names reads: the whole of a whole text, else only what the draft writes. */
const readText = (draft: CheckedDraft) => (draft.whole ? wholeText(draft) : writtenBy(draft));

// ───────────────────────────── (i) references ─────────────────────────────

/**
 * "Art. 12", "Article 12", "Artikel 12", "§ 12", "статья 12", "ст. 12": an
 * article named by its number, with a short suffix (13bis, 4a). Deliberately
 * no more than that: a range, a list or a paragraph is read as its first
 * number, and a reference in other words is not read at all.
 */
const REFERENCE =
  /(?<![\p{L}\p{N}])(?:art(?:icles?|ikeln?|icol[oi]|\.)?|§§?|стать[яиеюёй]|статьями|ст\.)\s*(\d+[a-z]{0,5})(?![\p{L}\p{N}])/giu;
const NUMBERED = /^(?:art(?:icle|ikel|icolo|\.)?|§|статья)\s*(\d+[a-z]{0,5})(?![\p{L}\p{N}])/iu;

/** The number a provision is known by: from its heading, else from an anchor like `art_13bis`. */
function numberOf(p: { path: string | null; heading: string }): string | null {
  const heading = NUMBERED.exec(p.heading.trim())?.[1];
  if (heading) return heading.toLowerCase();
  const anchor = p.path ? /^art_?(\d+[a-z]{0,5})$/i.exec(p.path)?.[1] : undefined;
  return anchor ? anchor.toLowerCase() : null;
}

/**
 * References (i): every provision a change targets exists with the hash it
 * was written against, and every article the draft's own words name by
 * number exists in the act as the draft would leave it.
 *
 * The second half reads a number as an article of the same act. Words that
 * mean an article of another act ("Art. 5 of the Civil Code") are therefore
 * compared with this act too; the finding says so, and a person decides.
 */
export function checkReferences(drafts: readonly CheckedDraft[]): CheckResult {
  const findings: Finding[] = [];
  let targets = 0;
  let references = 0;
  let unnumbered = 0;
  for (const draft of drafts) {
    targets += draft.changes.length;
    if (!draft.now) {
      findings.push({ kind: "target", draft: draft.id, problem: "no_text", where: "" });
      continue;
    }
    for (const problem of checkChanges(draft.now, draft.changes)) {
      // A change that would change nothing is not a broken reference.
      if (problem.kind === "no_effect") continue;
      const where = "path" in problem ? problem.path : problem.after;
      const heading = draft.now.find((p) => p.path === where)?.heading;
      findings.push({
        kind: "target",
        draft: draft.id,
        problem: problem.kind,
        where: heading ?? where,
      });
    }
    const kept = new Set<string>();
    const removed = new Set<string>();
    for (const p of draft.amended) {
      const number = numberOf(p);
      if (number) (p.status === "repealed" ? removed : kept).add(number);
    }
    const written = writtenBy(draft);
    if (kept.size + removed.size === 0) {
      // An act whose provisions carry no number: nothing a number could be compared with.
      if (written.some((p) => [...p.text.matchAll(REFERENCE)].length > 0)) unnumbered += 1;
      continue;
    }
    for (const p of written) {
      const seen = new Set<string>();
      for (const match of p.text.matchAll(REFERENCE)) {
        const number = match[1]!.toLowerCase();
        if (seen.has(number)) continue;
        seen.add(number);
        references += 1;
        if (kept.has(number)) continue;
        findings.push({
          kind: "reference",
          draft: draft.id,
          problem: removed.has(number) ? "removed" : "missing",
          heading: p.heading,
          reference: match[0],
        });
      }
    }
  }
  const looked = { drafts: drafts.length, targets, references, unnumbered };
  if (drafts.length === 0)
    return { key: "references", outcome: "not_checked", findings, looked, why: "no_drafts" };
  return { key: "references", outcome: findings.length ? "open" : "passed", findings, looked };
}

// ───────────────────────────── (ii) who applies it ─────────────────────────────

const BODY_KINDS = new Set(["office", "institution"]);
const bodiesOf = (vocabulary: Vocabulary | null, lang: string): Vocabulary | null => {
  if (!vocabulary) return null;
  const base = lang.split("-")[0]!;
  const terms = vocabulary.terms.filter(
    (t) => BODY_KINDS.has(t.kind) && ((t.forms[lang] ?? t.forms[base])?.length ?? 0) > 0,
  );
  return terms.length ? { authority: vocabulary.authority, terms } : null;
};

/**
 * Who applies it (ii): the bodies a draft names, against the bodies recorded
 * for the place it is for (src/lib/config/law/vocabulary.ts).
 *
 * Open when a whole text still names a body of the place it was taken from,
 * or names no body of the place it is for. Passed when every body it names is
 * one the place has. Not checked for a draft in a language in which nothing
 * is recorded for the place. It reads names: whether the body named can do
 * what the draft asks of it is not something this can know.
 */
export function checkBodies(
  drafts: readonly CheckedDraft[],
  place: Vocabulary | null,
  source?: ReadSource,
): CheckResult {
  const findings: Finding[] = [];
  let checked = 0;
  let unread = 0;
  let named = 0;
  for (const draft of drafts) {
    const own = bodiesOf(place, draft.lang);
    const model = draft.whole ? bodiesOf(draft.modelVocabulary, draft.lang) : null;
    if (!own && !model) {
      unread += 1;
      continue;
    }
    checked += 1;
    const text = readText(draft);
    if (model) {
      const foreign = findMisfits({ provisions: text, lang: draft.lang, model, target: place });
      if (foreign.checked) {
        for (const term of foreign.byTerm) {
          findings.push({
            kind: "body_foreign",
            draft: draft.id,
            name: term.name,
            provisions: term.provisions,
          });
        }
      }
    }
    if (own) {
      const here = findMisfits({ provisions: text, lang: draft.lang, model: own, target: null });
      const count = here.checked ? here.byTerm.length : 0;
      named += count;
      if (draft.whole && count === 0 && text.length > 0) {
        findings.push({ kind: "body_none", draft: draft.id });
      }
    }
  }
  const looked = { drafts: drafts.length, checked, unread, named };
  const base = { key: "bodies" as const, findings, looked, ...(source ? { source } : {}) };
  if (drafts.length === 0) return { ...base, outcome: "not_checked", why: "no_drafts" };
  if (checked === 0) return { ...base, outcome: "not_checked", why: "no_words" };
  return { ...base, outcome: findings.length ? "open" : "passed" };
}

// ───────────────────────────── (iii) who outside can undo it ─────────────────────────────

/** A dependency's or a signal's words as a vocabulary the name finder reads. */
const asVocabulary = (
  rows: readonly { key: string; words?: Readonly<Record<string, readonly string[]>> }[],
): Vocabulary => ({
  authority: "",
  terms: rows.map((row) => ({ key: row.key, kind: "institution", forms: row.words ?? {} })),
});

/** Which of these rows' words stand in the drafts, with the words found and the drafts they stand in. */
function touched(
  rows: readonly { key: string; words?: Readonly<Record<string, readonly string[]>> }[],
  drafts: readonly CheckedDraft[],
): Map<string, { words: string[]; drafts: string[] }> {
  const out = new Map<string, { words: string[]; drafts: string[] }>();
  const vocabulary = asVocabulary(rows);
  for (const draft of drafts) {
    const report = findMisfits({
      provisions: readText(draft),
      lang: draft.lang,
      model: vocabulary,
      target: null,
    });
    if (!report.checked) continue;
    for (const misfit of report.misfits) {
      for (const name of misfit.names) {
        const seen = out.get(name.term) ?? { words: [], drafts: [] };
        for (const word of name.found) {
          if (!seen.words.some((w) => w.toLowerCase() === word.toLowerCase()))
            seen.words.push(word);
        }
        if (!seen.drafts.includes(draft.id)) seen.drafts.push(draft.id);
        out.set(name.term, seen);
      }
    }
  }
  return out;
}

/**
 * Who outside can undo it (iii): the outside dependencies recorded for the
 * place, each with its source. One with no `touches` bears on every draft;
 * one with words bears on the drafts that use them. Not checked where nothing
 * is recorded for the place: that is the state of most places, and it is said.
 */
export function checkOutside(
  drafts: readonly CheckedDraft[],
  recorded: readonly OutsideDependency[] | undefined,
): CheckResult {
  const looked = { drafts: drafts.length, recorded: recorded?.length ?? 0 };
  if (!recorded || recorded.length === 0) {
    return { key: "outside", outcome: "not_checked", findings: [], looked, why: "no_content" };
  }
  const narrowed = recorded.filter((d) => d.touches);
  const hit = touched(
    narrowed.map((d) => ({ key: d.key, words: d.touches })),
    drafts,
  );
  const findings: Finding[] = recorded
    .filter((d) => !d.touches || hit.has(d.key))
    .map((d) => ({ kind: "content", key: d.key, text: d.text, sources: d.sources }));
  return { key: "outside", outcome: findings.length ? "open" : "passed", findings, looked };
}

// ───────────────────────────── (iv) capacity ─────────────────────────────

/** A figure the place itself has, as a page can cite it. */
export interface HeldFigure {
  metric: string;
  /** The measure's name for the reader. */
  name: string;
  value: number;
  year: number;
  unit: string | null;
  publisher: string;
  /** The page a reader checks it on. */
  page: string;
}

/**
 * Capacity (iv): what the drafts ask a place to have (people to do the work,
 * public money, courts, electricity), beside the place's own held figure
 * where there is one.
 *
 * It compares nothing and judges nothing: it puts a number next to a demand.
 * Where the drafts ask for something no held statistic measures here, that
 * demand is not checked, and the check says so.
 */
export function checkCapacity(
  drafts: readonly CheckedDraft[],
  signals: readonly CapacitySignal[],
  figures: ReadonlyMap<string, HeldFigure>,
): CheckResult {
  const hit = touched(signals, drafts);
  const findings: Finding[] = [];
  for (const signal of signals) {
    const found = hit.get(signal.key);
    if (!found) continue;
    const figure = signal.metrics.map((m) => figures.get(m)).find(Boolean);
    findings.push(
      figure
        ? { kind: "figure", signal: signal.key, label: signal.label, ...found, figure }
        : { kind: "no_figure", signal: signal.key, label: signal.label, ...found },
    );
  }
  const looked = {
    drafts: drafts.length,
    asked: findings.length,
    measured: findings.filter((f) => f.kind === "figure").length,
  };
  const base = { key: "capacity" as const, findings, looked };
  if (drafts.length === 0) return { ...base, outcome: "not_checked", why: "no_drafts" };
  if (findings.some((f) => f.kind === "figure")) return { ...base, outcome: "open" };
  if (findings.length > 0) return { ...base, outcome: "not_checked", why: "no_figure" };
  return { ...base, outcome: "passed" };
}

// ───────────────────────────── (v) what stands in the way ─────────────────────────────

/**
 * What stands in the way (v), for a place more than one authority holds to be
 * its own: the standing list recorded for it, each line with its source.
 * Null for every other place: the check is not theirs and is not shown.
 */
export function checkStanding(
  claimed: boolean,
  recorded: readonly { key: string; text: TaskText; sources: readonly ReadSource[] }[],
): CheckResult | null {
  if (!claimed) return null;
  const looked = { recorded: recorded.length };
  if (recorded.length === 0) {
    return { key: "standing", outcome: "not_checked", findings: [], looked, why: "no_content" };
  }
  return {
    key: "standing",
    outcome: "open",
    findings: recorded.map((r) => ({ kind: "content", ...r })),
    looked,
  };
}

/** How many checks stand at each outcome: what a programme's one sentence says. */
export function tally(results: readonly CheckResult[]): Record<CheckOutcome, number> {
  const count = { passed: 0, open: 0, not_checked: 0 };
  for (const result of results) count[result.outcome] += 1;
  return count;
}
