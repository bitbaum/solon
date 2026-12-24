/**
 * The skeleton of an act: which articles it has, which are repealed, and the paragraphs and
 * letters inside each. Read from the open copy of Liechtenstein's law
 * (github.com/lexifina/liechtenstein-law): one Markdown file per article, paragraphs as `2) …`,
 * letters as `- a) …`. No model reads anything here; the text goes in, the structure comes out.
 */

/** One paragraph (Absatz) of an article: whether it is repealed, and its letters (Bst.). */
export interface ParagraphShape {
  repealed: boolean;
  /** Letter → repealed. */
  letters: Map<string, boolean>;
}

export interface ArticleShape {
  /** "5", "3a", "13bis": as cited, without spaces, in lower case. */
  number: string;
  /** "Aufhebung bisherigen Rechts": the words after its number. */
  heading: string;
  repealed: boolean;
  /** Paragraph number → its shape. Empty when the article is one unnumbered text. */
  paragraphs: Map<string, ParagraphShape>;
  /** Letters that stand outside any numbered paragraph. */
  letters: Map<string, boolean>;
  text: string;
}

const LATIN =
  "bis|ter|quater|quinquies|sexies|septies|octies|novies|decies|undecies|duodecies|terdecies|quaterdecies";
/** An article or paragraph number: 5, 3a, 13bis, "13 bis" is not used by this copy. */
export const NUMBER = `\\d+(?:${LATIN}|[a-z])?(?![a-z])`;

const REPEALED = /^(?:\[?aufgehoben\]?)[.;,]?$/i;
const isRepealed = (text: string) => REPEALED.test(text.trim());

/** Every number from `from` to `to` when both are plain; else the two ends. */
export function between(from: string, to: string): string[] {
  const a = /^(\d+)([a-z]?)$/.exec(from);
  const b = /^(\d+)([a-z]?)$/.exec(to);
  if (!a || !b) return [from, to];
  const [x, y] = [Number(a[1]), Number(b[1])];
  if (x === y && a[2] !== b[2]) {
    const start = a[2] ? a[2].charCodeAt(0) : 96;
    const out: string[] = [];
    for (let c = start; c <= b[2]!.charCodeAt(0); c++)
      out.push(c === 96 ? `${x}` : `${x}${String.fromCharCode(c)}`);
    return out;
  }
  if (y < x || y - x > 400) return [from, to];
  const out = [from];
  for (let n = x + 1; n < y; n++) out.push(String(n));
  if (y > x) out.push(to);
  return out;
}

/** "art-050-bis-52.md" holds the articles 50 to 52; "art-013bis.md" the article 13bis. */
export function articlesOfFile(name: string): string[] {
  const m = /^art-(.+)\.md$/.exec(name);
  if (!m) return [];
  const plain = (s: string) => s.replace(/^art-/, "").replace(/^0+(?=\d)/, "");
  const range = /^(.+?)-bis-(.+)$/.exec(m[1]!);
  if (range) return between(plain(range[1]!), plain(range[2]!));
  const pair = /^(.+?)-(?:und-)?(\d.*)$/.exec(m[1]!);
  if (pair) return [plain(pair[1]!), plain(pair[2]!)];
  return [plain(m[1]!)];
}

export function readArticle(number: string, markdown: string): ArticleShape {
  const lines = markdown.split("\n").filter((l) => l.trim() && !/^#{1,6}\s/.test(l));
  const paragraphs = new Map<string, ParagraphShape>();
  const letters = new Map<string, boolean>();
  let current: ParagraphShape | null = null;
  const start = new RegExp(`^(${NUMBER})\\)(?:\\s*(bis|und)\\s*(${NUMBER})\\))?\\s*(.*)$`);
  for (const line of lines) {
    const p = start.exec(line);
    if (p) {
      const repealed = isRepealed(p[4]!);
      const numbers = p[3] ? (p[2] === "bis" ? between(p[1]!, p[3]) : [p[1]!, p[3]]) : [p[1]!];
      for (const n of numbers) {
        current = { repealed, letters: new Map() };
        paragraphs.set(n, current);
      }
      continue;
    }
    // Top-level letters only, with or without the list mark: a deeper list ("    - 1. …") numbers something else.
    const l = /^(?:- )?([a-z]+(?:bis|ter)?)\)(?:\s*(bis|und)\s*([a-z])\))?\s*(.*)$/.exec(line);
    if (l) {
      const to = l[3];
      const names =
        to && l[1]!.length === 1
          ? Array.from({ length: to.charCodeAt(0) - l[1]!.charCodeAt(0) + 1 }, (_, i) =>
              String.fromCharCode(l[1]!.charCodeAt(0) + i),
            )
          : [l[1]!];
      for (const name of names) (current?.letters ?? letters).set(name, isRepealed(l[4]!));
    }
  }
  return {
    number,
    heading: /^# (.*)$/m.exec(markdown)?.[1] ?? "",
    repealed: lines.length > 0 && lines.every((l) => isRepealed(l)),
    paragraphs,
    letters,
    text: lines.join("\n"),
  };
}
