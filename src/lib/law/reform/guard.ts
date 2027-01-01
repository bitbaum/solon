/**
 * What a model's sentence may say, held against what it was shown (design:
 * docs/design/2026-12-reform-programme.md, "Suggestions from the aim").
 *
 * A suggestion is only useful if nothing in it comes from the model's memory.
 * Asked to say nothing it was not shown, a model still does (wish.ts records a
 * law of 2016 that nothing says exists), so the instruction is not trusted:
 * every sentence is read here, and one that carries a number, a place, a short
 * form or a quotation its material does not carry is refused. Pure, and
 * deliberately blunt: a refused sentence costs one suggestion, an invented law
 * shown as a source costs the reader's trust.
 *
 * What this cannot see is said in the design: a law named in plain lowercase
 * words with no number and no place in it, and a number written as a word.
 */

/** The texts a sentence is held against, and the places a sentence could name. */
export interface Material {
  /** Everything the model was shown for this one suggestion, and the person's own sentence. */
  text: string;
  /** Names of places, in any language the sentence may be written in. */
  places: readonly string[];
}

const NUMBER = /\d+(?:[.,]\d+)*/g;
/** A word with two capitals in it: usually the short form of a law or of a body. */
const SHORT_FORM = /(?<![\p{L}\p{N}])(?=[\p{L}\p{N}]*\p{Lu}[\p{L}\p{N}]*\p{Lu})[\p{L}\p{N}]{2,}/gu;
const QUOTED = /[«“„"「『]([^«»“”„"「」『』]{3,160})[»”"」』]/g;
/** A number that points at a provision or an act, in the languages the law is held in. */
const CITED =
  /(?:\b(?:art(?:icle|ikel|icolo|ículo)?s?|sections?|sec|abs(?:atz)?|ziff(?:er)?|alinéa|nr|law|act|gesetz|loi|legge)\b\.?|§+|№|n°|стать[яеиюй]\p{L}*|ст\.|закон\p{L}*|第)\s*(\d+(?:[.,]\d+)*)/giu;
const YEAR = /(?<!\d)(1[5-9]\d\d|20\d\d)(?!\d)/g;

const squeeze = (text: string) => text.replace(/\s+/g, " ").trim();
const numbersOf = (text: string) => new Set(text.match(NUMBER) ?? []);
/** Scripts written without spaces between words: a name there has no edge to look for. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

function names(text: string, name: string): boolean {
  if (UNSPACED.test(name)) return text.includes(name);
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "u").test(text);
}

/** A name of three letters is as often an ordinary word: no evidence that a place is meant. */
const NAME_MIN = 4;

function strayPlace(said: string, material: Material): string | null {
  for (const place of material.places) {
    if (place.length < NAME_MIN && !UNSPACED.test(place)) continue;
    if (names(said, place) && !names(material.text, place)) return place;
  }
  return null;
}

function strayShortForm(said: string, material: Material): string | null {
  return (said.match(SHORT_FORM) ?? []).find((word) => !material.text.includes(word)) ?? null;
}

/**
 * What a sentence about the law says that its material does not: the first
 * number, place, short form or quotation found, or null when there is none.
 * For the sentences a model writes about a text (why it touches the aim), a
 * title and the headings of an outline.
 */
export function unsupported(said: string, material: Material): string | null {
  const shown = numbersOf(material.text);
  const number = (said.match(NUMBER) ?? []).find((n) => !shown.has(n));
  if (number) return number;
  const low = squeeze(material.text).toLowerCase();
  for (const quote of said.matchAll(QUOTED)) {
    const words = squeeze(quote[1] ?? "").toLowerCase();
    if (words && !low.includes(words)) return words;
  }
  return strayPlace(said, material) ?? strayShortForm(said, material);
}

/**
 * The same for a suggested wording of a provision. A wording may set a new
 * figure (a period, an amount): that is the proposal. It may not point at an
 * article, an act or a year its material does not carry, nor name a place or a
 * short form that is not there.
 */
export function unsupportedInWording(wording: string, material: Material): string | null {
  const shown = numbersOf(material.text);
  for (const cited of wording.matchAll(CITED)) {
    if (cited[1] && !shown.has(cited[1])) return squeeze(cited[0]);
  }
  const year = (wording.match(YEAR) ?? []).find((y) => !shown.has(y));
  return year ?? strayPlace(wording, material) ?? strayShortForm(wording, material);
}
