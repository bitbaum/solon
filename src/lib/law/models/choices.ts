/**
 * The choices a template leaves open, read from the text as it now is
 * (design: docs/design/2026-12-reform-programme.md, "Templates are acts").
 *
 * A pure function over provisions, like the misfit check of a draft made from
 * another place's law: nothing about a choice is stored. A mark is in the
 * text until its author replaces the provision's words; then it is gone, and
 * the count is one lower. The marks are described in
 * src/lib/config/law/models/types.ts.
 */

export interface ChoiceMark {
  /** Where the mark stands in the provision's text. */
  start: number;
  end: number;
  /** What is being decided, as the template words it. */
  label: string;
  /** The options to pick from; none when the person fills it in. */
  options: string[];
}

export interface OpenChoice extends ChoiceMark {
  /** The provision that carries it: its anchor, or the id a draft gives an inserted one. */
  provision: string;
  heading: string;
}

// A label runs to the first colon; options are separated by a bar. Neither holds a bracket.
const MARK = /\[\[([^[\]|:]+)(?::([^[\]]*))?\]\]/g;

/** The marks in one text, in the order they stand. */
export function marksIn(text: string): ChoiceMark[] {
  return [...text.matchAll(MARK)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    label: m[1]!.trim(),
    options: (m[2] ?? "")
      .split("|")
      .map((o) => o.trim())
      .filter(Boolean),
  }));
}

/** Every choice still open in these provisions, in the text's order. */
export function findChoices(
  provisions: readonly { id: string; heading: string; text: string }[],
): OpenChoice[] {
  return provisions.flatMap((p) =>
    marksIn(p.text).map((mark) => ({ ...mark, provision: p.id, heading: p.heading })),
  );
}

/**
 * The text with one mark replaced by the words decided on. The mark is found
 * again by its label and its place in the order of marks with that label, so
 * a text edited meanwhile is still resolved in the right spot; null when the
 * text carries no such mark any more.
 */
export function resolveChoice(
  text: string,
  choice: { label: string; nth?: number },
  words: string,
): string | null {
  const mark = marksIn(text).filter((m) => m.label === choice.label)[choice.nth ?? 0];
  if (!mark) return null;
  // Brackets in the words would read as a new mark; a decision is plain words.
  const plain = words.replace(/\[\[|\]\]/g, "").trim();
  if (!plain) return null;
  return text.slice(0, mark.start) + plain + text.slice(mark.end);
}
