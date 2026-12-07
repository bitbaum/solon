/**
 * A citation as a lawyer writes it, read into its parts. Pure: no database.
 *
 *   "OR 31", "Art. 31 OR", "OR Art. 31", "Art. 31a Abs. 2 OR", "Art. 6bis BV",
 *   "§ 1 ABGB", "SR 220 Art. 31", "LR 216.0 Art. 1", "Art. 31 SR 220"
 *
 * The act is named either by an abbreviation (resolved through the reviewed
 * alias table, `aliases.ts`) or by its systematic number: `SR` is the Swiss
 * federal collection, `LR` Liechtenstein's. Letters (lit.), numbers (Ziff.) and
 * sentences after the paragraph are accepted and dropped: the cite answers with
 * the whole article.
 */

export type ActRef =
  { kind: "abbreviation"; value: string } | { kind: "number"; system: "SR" | "LR"; value: string };

export interface ParsedRef {
  act: ActRef;
  /** "31", "31a", "6bis": the number and its suffix, lower case, no space. */
  article: string;
  /** "2" for "Abs. 2"; null when the citation names the whole article. */
  paragraph: string | null;
  /** How the article was marked: "Art." or "§" (Liechtenstein's ABGB, ZPO, StGB count in §). */
  marker: "art" | "par";
  /** The citation written one way: "Art. 31a Abs. 2 OR", "§ 1 ABGB", "Art. 31 SR 220". */
  normalized: string;
}

export type ParseResult = { ok: true; ref: ParsedRef } | { ok: false; error: string };

const LATIN = "bis|ter|quater|quinquies|sexies|septies|octies|novies|decies";
const ARTICLE = new RegExp(
  `(?:\\b(?:art(?:ikel|icle|icolo)?|artt?)\\.?|(§))\\s*(\\d{1,4})(?:\\s?(${LATIN})\\b|([a-z]{1,2})\\b)?`,
  "iu",
);
const PARAGRAPH = new RegExp(
  `\\b(?:abs(?:atz)?|al|cpv|para|paragraph)\\.?\\s*(\\d{1,3})(?:\\s?(${LATIN})\\b)?`,
  "iu",
);
/** Parts below the paragraph: dropped. */
const SUBPARTS = /\b(?:lit|let|bst|buchst|ziff|n|satz|phrase|frase|sent)\.?\s*[\p{L}\d]{1,6}\b/giu;
const NUMBERED_ACT = /\b(SR|LR|RS)\s*(\d{1,4}(?:\.\d{1,4})*)/iu;

/** Read a citation. Pure. */
export function parseRef(input: string): ParseResult {
  const text = input.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!text) return { ok: false, error: "ref is empty" };
  if (text.length > 120) return { ok: false, error: "ref is longer than 120 characters" };
  let rest = ` ${text} `;
  const cut = (match: RegExpMatchArray) => {
    rest = rest.slice(0, match.index!) + " " + rest.slice(match.index! + match[0].length);
  };

  let act: ActRef | null = null;
  const numbered = rest.match(NUMBERED_ACT);
  if (numbered) {
    // "RS" is the French and Italian name of the federal collection.
    const system = numbered[1]!.toUpperCase() === "LR" ? "LR" : "SR";
    act = { kind: "number", system, value: numbered[2]! };
    cut(numbered);
  }

  let article: string | null = null;
  let marker: "art" | "par" = "art";
  const art = rest.match(ARTICLE);
  if (art) {
    marker = art[1] ? "par" : "art";
    article = `${art[2]}${(art[3] ?? art[4] ?? "").toLowerCase()}`;
    cut(art);
  }

  let paragraph: string | null = null;
  const para = rest.match(PARAGRAPH);
  if (para) {
    paragraph = `${para[1]}${(para[2] ?? "").toLowerCase()}`;
    cut(para);
  }
  rest = rest.replace(SUBPARTS, " ");

  const tokens = rest
    .replace(/[,;:()]/g, " ")
    .split(" ")
    .map((t) => t.trim())
    .filter(Boolean);
  const words = tokens.filter((t) => /^\p{L}[\p{L}\d-]*\.?$/u.test(t));
  const numbers = tokens.filter((t) => /^\d{1,4}[a-z]{0,2}$/i.test(t));
  if (words.length + numbers.length !== tokens.length) {
    return { ok: false, error: `cannot read "${input}" as a citation like "Art. 31 OR"` };
  }
  // "OR 31": the article with no marker.
  if (!article && numbers.length === 1) {
    article = numbers.pop()!.toLowerCase();
  }
  if (numbers.length > 0) {
    return { ok: false, error: `cannot read "${input}" as a citation like "Art. 31 OR"` };
  }
  if (!act) {
    if (words.length !== 1) {
      return {
        ok: false,
        error: words.length
          ? `"${input}" names more than one act`
          : `"${input}" names no act: give its abbreviation (OR) or number (SR 220)`,
      };
    }
    act = { kind: "abbreviation", value: words[0]!.replace(/\.$/, "") };
  } else if (words.length > 0) {
    return { ok: false, error: `"${input}" names an act twice` };
  }
  if (!article) return { ok: false, error: `"${input}" names no article` };

  const head = marker === "par" ? `§ ${article}` : `Art. ${article}`;
  const abs = paragraph ? ` Abs. ${paragraph}` : "";
  const normalized =
    act.kind === "number"
      ? `${act.system} ${act.value} ${head}${abs}`
      : `${head}${abs} ${act.value}`;
  return { ok: true, ref: { act, article, paragraph, marker, normalized } };
}

/**
 * The anchors an article is stored under, the way the citation marked it first:
 * "Art. 31a" → art_31_a, art_31a, then par_…; "§ 1" → par_1 first. Pure.
 */
export function anchorsOf(article: string, marker: "art" | "par"): string[] {
  const m = article.toLowerCase().match(/^(\d+)([a-z]*)$/);
  if (!m) return [];
  const [, num, letters] = m;
  const forms = letters ? [`${num}_${letters}`, `${num}${letters}`] : [num!];
  const art = forms.map((f) => `art_${f}`);
  const par = forms.map((f) => `par_${f}`);
  return marker === "par" ? [...par, ...art] : [...art, ...par];
}

/** Whether a string is a publisher's anchor such as art_31 or par_1. Pure. */
export const isAnchor = (path: string): boolean => /^[A-Za-z0-9_.-]{1,80}$/.test(path);
