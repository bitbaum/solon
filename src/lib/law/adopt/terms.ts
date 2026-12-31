/**
 * One decision for one name, wherever a draft carries it (design:
 * docs/design/2026-12-law-as-model.md, "Decide once per name").
 *
 * A model law names its parliament in dozens of provisions. A person decides
 * once: other words everywhere, remove the provisions, or keep the name. This
 * file is the pure part: a name, the words to put in its place and the text
 * give the new text of every provision that carries it; and the decisions made
 * for provisions give the changes of the next revision, one per provision
 * however many names were replaced in it.
 *
 * Only words are replaced. An ending or the rest of a compound stays as it was
 * written, and so does every article and adjective around the word; whether
 * the sentence still agrees is for a person to read, so every provision where
 * the word stood in another form than the plain one is named for checking.
 */
import { provisionHash, type Change } from "@/lib/law/amend/changes";
import { findMisfits, type DraftProvision, type Vocabulary } from "./misfits";

/** One provision's text after a name was replaced in it. */
export interface TermEdit {
  id: string;
  text: string;
  /** How many times the name stood in the provision. */
  replaced: number;
  /** The words as they stood where they were not the plain form: read these sentences again. */
  check: string[];
}

/** The provisions of a text that carry a name, in the text's order. */
export function provisionsNaming(
  input: {
    provisions: readonly DraftProvision[];
    lang: string;
    model: Vocabulary | null;
    target: Vocabulary | null;
  },
  term: string,
): string[] {
  const report = findMisfits(input);
  if (!report.checked) return [];
  return report.misfits.filter((m) => m.names.some((n) => n.term === term)).map((m) => m.provision);
}

/**
 * The text of every provision that carries the name, with `replacement` where
 * the name stood. Provisions that do not carry it are not in the answer.
 */
export function replaceTerm(input: {
  provisions: readonly DraftProvision[];
  lang: string;
  model: Vocabulary | null;
  target: Vocabulary | null;
  term: string;
  replacement: string;
}): TermEdit[] {
  const { term, provisions } = input;
  const replacement = input.replacement.trim();
  const report = findMisfits(input);
  if (!report.checked || replacement === "") return [];
  const textOf = new Map(provisions.map((p) => [p.id, p.text]));
  return report.misfits.flatMap((misfit) => {
    const text = textOf.get(misfit.provision);
    const name = misfit.names.find((n) => n.term === term);
    if (text === undefined || !name) return [];
    const plain = name.name.toLowerCase();
    const check: string[] = [];
    let out = "";
    let at = 0;
    let replaced = 0;
    for (const mark of misfit.marks) {
      if (mark.term !== term) continue;
      const found = text.slice(mark.start, mark.end);
      if (found.toLowerCase() !== plain && !check.includes(found)) check.push(found);
      // The recorded form gives way; an ending or the rest of a compound stays.
      out += text.slice(at, mark.start) + replacement + text.slice(mark.stemEnd, mark.end);
      at = mark.end;
      replaced += 1;
    }
    return [{ id: misfit.provision, text: out + text.slice(at), replaced, check }];
  });
}

/** What a person decided for one provision, held until the next revision is saved. */
export type Decision =
  { op: "replace"; text: string; check?: string[] } | { op: "repeal" } | { op: "keep" };

/**
 * The text each open provision has now, with the decisions not yet saved:
 * what the next name is read in and replaced in. A provision decided for
 * removal is not in it.
 */
export function workingText(
  provisions: readonly DraftProvision[],
  decisions: Readonly<Record<string, Decision>>,
): DraftProvision[] {
  return provisions.flatMap((p) => {
    const d = decisions[p.id];
    if (d?.op === "repeal") return [];
    return [d?.op === "replace" ? { ...p, text: d.text } : p];
  });
}

/** The decisions after a name was replaced everywhere: one text per provision, whatever was decided in it before. */
export function withTermReplaced(
  decisions: Readonly<Record<string, Decision>>,
  edits: readonly TermEdit[],
): Record<string, Decision> {
  const next: Record<string, Decision> = { ...decisions };
  for (const edit of edits) {
    const before = decisions[edit.id];
    const earlier = before?.op === "replace" ? (before.check ?? []) : [];
    const check = [...new Set([...earlier, ...edit.check])];
    next[edit.id] = { op: "replace", text: edit.text, ...(check.length > 0 ? { check } : {}) };
  }
  return next;
}

/**
 * The changes of the next revision: those the last one already made, with
 * each decided provision's one change in place of whatever it had. `baseOf`
 * is the model's text per provision, which every change is pinned to. A
 * wording that is the model's again is no change, and neither is a kept one.
 */
export function changesFrom(
  saved: readonly Change[],
  decisions: Readonly<Record<string, Decision>>,
  baseOf: ReadonlyMap<string, string>,
): Change[] {
  const decided = Object.entries(decisions).filter(([, d]) => d.op !== "keep");
  const paths = new Set(decided.map(([path]) => path));
  return [
    ...saved.filter((c) => c.op === "insert" || !paths.has(c.path)),
    ...decided.flatMap(([path, d]): Change[] => {
      const base = baseOf.get(path);
      if (base === undefined || d.op === "keep") return [];
      const baseHash = provisionHash({ text: base });
      if (d.op === "repeal") return [{ op: "repeal", path, baseHash }];
      return d.text.trim() === base.trim() ? [] : [{ op: "replace", path, baseHash, text: d.text }];
    }),
  ];
}
