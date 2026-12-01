/**
 * Readable paths for state places: the pack key, then one segment per place
 * down the `part_of` chain, each from the place's own name (design §4.1). No
 * ISO codes, since not every place has one.
 */

/** Latin letters that Unicode decomposition leaves whole. */
const LATIN_LIGATURES: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  đ: "d",
  ł: "l",
  þ: "th",
  ð: "d",
};

/**
 * Cyrillic letters in Latin ones, for a path segment only (a place's names stay as written).
 * Russian's reading is the base; a language that reads a letter otherwise says so below
 * (Ukrainian г is h and и is y; Belarusian г is h). Diacritics are stripped afterwards.
 */
const CYRILLIC: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  ґ: "g",
  д: "d",
  е: "e",
  ё: "e",
  є: "ie",
  ж: "zh",
  з: "z",
  и: "i",
  і: "i",
  ї: "i",
  й: "i",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ў: "w",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "iu",
  я: "ia",
};
const CYRILLIC_BY_LANGUAGE: Record<string, Record<string, string>> = {
  uk: { г: "h", и: "y" },
  be: { г: "h", е: "ie", ё: "io" },
};

/** Hangul syllables in the letters of the Revised Romanization, jamo by jamo (no sound rules). */
const HANGUL_INITIAL = "g kk n d tt r m b pp s ss  j jj ch k t p h".split(" ");
const HANGUL_VOWEL = "a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i".split(" ");
const HANGUL_FINAL = " k k k n n n t l k m l l l p l m p p t t ng t t k t p t".split(" ");

function romanizeHangul(text: string): string {
  return text.replace(/[가-힣]/g, (syllable) => {
    const index = syllable.charCodeAt(0) - 0xac00;
    const initial = Math.floor(index / 588);
    const vowel = Math.floor((index % 588) / 28);
    const final = index % 28;
    return `${HANGUL_INITIAL[initial]}${HANGUL_VOWEL[vowel]}${HANGUL_FINAL[final]}`;
  });
}

function romanizeCyrillic(text: string, language: string | undefined): string {
  const own = (language && CYRILLIC_BY_LANGUAGE[language.split("-")[0]!]) || {};
  return text
    .replace(/(?<=[\u0400-\u04ff])['’ʼ](?=[\u0400-\u04ff])/g, "")
    .replace(/[\u0400-\u04ff]/g, (letter) => own[letter] ?? CYRILLIC[letter] ?? letter);
}

/**
 * One path segment from a name, or null when nothing of it survives (a name
 * in a script this does not transliterate); the caller then falls back to the
 * place's identifier. `language` is the name's own language, for a script
 * whose letters it reads its own way (Cyrillic).
 */
export function slugSegment(
  name: string,
  transliterate: boolean,
  language?: string,
): string | null {
  let text = name.toLowerCase();
  if (transliterate) {
    text = romanizeCyrillic(romanizeHangul(text), language)
      .normalize("NFKD")
      .replace(/\p{M}+/gu, "")
      .replace(/[ßæœøđłþð]/g, (letter) => LATIN_LIGATURES[letter] ?? letter);
  }
  const segment = text.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  if (!segment) {
    return null;
  }
  return !transliterate || /^[a-z0-9-]+$/.test(segment) ? segment : null;
}
