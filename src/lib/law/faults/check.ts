/** Which references point at an article, paragraph or letter that is missing or repealed. */
import type { ArticleShape } from "./read";
import type { Target } from "./cite";

export type FaultKind = "missing" | "repealed";
export interface Fault {
  kind: FaultKind;
  /** What is missing or repealed: the article itself, a paragraph, or a letter. */
  part: "article" | "paragraph" | "letter";
}

/**
 * What the act's structure says about one target. An article without numbered paragraphs, cited
 * with a paragraph, is reported only for "Abs. 2" and above: "Abs. 1" of an unnumbered text is
 * that text. Letters are checked where the paragraph (or the article) has letters at all.
 */
export function faultOf(act: ReadonlyMap<string, ArticleShape>, target: Target): Fault | null {
  const fault = structuralFault(act, target);
  return target.range && fault?.kind === "repealed" ? null : fault;
}

/** "Art. 13 Abs. 1, 17 bis 19": after a paragraph, a number the article does not have is an article again. */
export function asArticle(act: ReadonlyMap<string, ArticleShape>, target: Target): Target {
  const { later, paragraph, ...rest } = target;
  if (!later || !paragraph || act.get(target.article)?.paragraphs.has(paragraph))
    return paragraph ? { ...rest, paragraph } : rest;
  return parseInt(paragraph, 10) > parseInt(target.article, 10)
    ? { ...rest, article: paragraph }
    : { ...rest, paragraph };
}

function structuralFault(act: ReadonlyMap<string, ArticleShape>, target: Target): Fault | null {
  const article = act.get(target.article);
  if (!article) return { kind: "missing", part: "article" };
  if (article.repealed) return { kind: "repealed", part: "article" };
  let letters = article.letters;
  if (target.paragraph) {
    const paragraph = article.paragraphs.get(target.paragraph);
    if (!paragraph) {
      if (article.paragraphs.size === 0 && target.paragraph === "1") return null;
      return { kind: "missing", part: "paragraph" };
    }
    if (paragraph.repealed) return { kind: "repealed", part: "paragraph" };
    letters = paragraph.letters;
  }
  if (target.letter && letters.size > 0) {
    if (!letters.has(target.letter)) return { kind: "missing", part: "letter" };
    if (letters.get(target.letter)) return { kind: "repealed", part: "letter" };
  }
  return null;
}
