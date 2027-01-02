/**
 * Whether a line that reads like a heading opens an article or a chapter of the act it stands in,
 * or names one of another act. "Статья 259 Уголовно-процессуального кодекса … не применяется." on
 * a line of its own in a law of 15 articles is a sentence about a code, not its article 259. One
 * judgement for every cutter that reads headings off lines of text (so-text.ts, plan-copy.ts),
 * whatever the language: each cutter brings its own words for "article" and "chapter".
 *
 * What tells them apart is punctuation and the count. A number alone on its line, or one that ends
 * with a full stop ("Статья 228. Налоговые ставки"), is a heading. Where words follow the number
 * with nothing between, it is one only if it follows the heading before it in the count (by up to
 * 3, since an act skips repealed numbers) and reads like a title: it does not begin with a small
 * letter ("Часть 2 статьи 5 …") and does not end like an item of a list, with a semicolon.
 */
export interface HeadingLine {
  /** The number it gives; null for one that is not counted here. */
  number: number | null;
  /** Whether a full stop, or nothing at all, follows the number. */
  stopped: boolean;
  /** The words after the number. */
  words: string;
}

/** How many numbers an act may skip between two headings. */
const SKIPPED = 3;

export function opensProvision(
  line: HeadingLine,
  /** The number of the heading of the same kind before it; 0 at the start of the act. */
  previous: number,
  /** Chapters begin again at 1 in each part of a code; articles do not. */
  { restarts = false }: { restarts?: boolean } = {},
): boolean {
  const words = line.words.trim();
  if (line.stopped || !words) return true;
  if (words.endsWith(";") || /^\p{Ll}/u.test(words)) return false;
  if (line.number === null) return true;
  if (restarts && line.number === 1) return true;
  return line.number >= previous && line.number <= previous + SKIPPED;
}

const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };

/** A Roman number's value (up to C); null for anything else. */
export function romanValue(text: string): number | null {
  if (!/^[IVXLC]+$/i.test(text)) return null;
  const digits = [...text.toUpperCase()].map((c) => ROMAN[c]!);
  return digits.reduce((total, d, i) => total + (d < (digits[i + 1] ?? 0) ? -d : d), 0);
}

/** A heading's number, Roman or Arabic, without what follows a point: "VI" → 6, "47.1" → 47. */
export const headingNumber = (text: string): number | null =>
  romanValue(text) ?? (/^\d/.test(text) ? parseInt(text, 10) : null);

/** The words of provisions in order, without the spaces: what a better division must not change. */
const wordsOf = (provisions: readonly { text: string }[]) =>
  provisions
    .map((p) => p.text)
    .join("\n")
    .replace(/\s+/g, "");

/**
 * Whether a new cut of the same text only takes false headings out of the one held: not a word
 * added, lost or moved, and every heading it has was there before, in the same order.
 */
export function onlyDropsHeadings(
  held: readonly { heading: string | null; text: string }[],
  cut: readonly { heading: string | null; text: string }[],
): boolean {
  if (cut.length >= held.length || wordsOf(held) !== wordsOf(cut)) return false;
  let at = 0;
  for (const { heading } of cut) {
    while (at < held.length && held[at]!.heading !== heading) at++;
    if (at++ >= held.length) return false;
  }
  return true;
}
