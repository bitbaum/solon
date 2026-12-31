/**
 * Writing a draft made from a model text: the provisions as they read, edited
 * in place, removed or added, and the ordinary changes that says
 * (design: docs/design/2026-12-reform-programme.md, "Templates are acts").
 *
 * Pure. A draft made from a template or from the empty act is an amendment of
 * that act like any other; this only turns what a person sees into the three
 * operations the amendment engine knows.
 */
import { provisionHash, type AmendedProvision, type Change } from "@/lib/law/amend/changes";

/** One provision as its author is shown it. */
export interface Composed {
  /** Stable while the draft is being written. */
  key: string;
  /** The model's anchor; null for a provision the author added. */
  path: string | null;
  heading: string;
  /** The model's own words, which a change is pinned to; null for an added provision. */
  base: string | null;
  text: string;
  removed?: true;
}

/** The draft as its latest revision leaves it, ready to be written on. */
export function composedFrom(amended: readonly AmendedProvision[]): Composed[] {
  return amended.map((p, i) => {
    if (p.status === "inserted") {
      return { key: `new-${i}`, path: null, heading: p.heading, base: null, text: p.text };
    }
    const base = p.status === "unchanged" ? p.text : p.before.text;
    return {
      key: p.path,
      path: p.path,
      heading: p.heading,
      base,
      text: p.status === "repealed" ? base : p.text,
      ...(p.status === "repealed" ? { removed: true as const } : {}),
    };
  });
}

/**
 * Every change the draft now makes to the model: a reworded provision is a
 * replace pinned to the model's words, a removed one a repeal, an added one an
 * insert after the model's provision it follows. An added provision with no
 * words yet, or one added and removed again, is no change.
 */
export function changesOf(provisions: readonly Composed[]): Change[] {
  const changes: Change[] = [];
  let after: string | null = null;
  for (const p of provisions) {
    if (p.path === null || p.base === null) {
      const heading = p.heading.trim();
      const text = p.text.trim();
      if (!p.removed && heading && text) changes.push({ op: "insert", after, heading, text });
      continue;
    }
    after = p.path;
    const baseHash = provisionHash({ text: p.base });
    if (p.removed) changes.push({ op: "repeal", path: p.path, baseHash });
    else if (p.text !== p.base)
      changes.push({ op: "replace", path: p.path, baseHash, text: p.text });
  }
  return changes;
}

/** The provisions as the draft would read: what choices and checks are read in. */
export const readingOf = (provisions: readonly Composed[]) =>
  provisions.flatMap((p) => (p.removed ? [] : [{ id: p.key, heading: p.heading, text: p.text }]));

const stable = (change: Change): string =>
  JSON.stringify(Object.entries(change).sort(([a], [b]) => a.localeCompare(b)));

/** Whether two lists say the same changes in the same order, however their fields are ordered. */
export const sameChanges = (a: readonly Change[], b: readonly Change[]): boolean =>
  a.length === b.length && a.every((change, i) => stable(change) === stable(b[i]!));
