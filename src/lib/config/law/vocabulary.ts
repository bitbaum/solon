/**
 * The names an authority's law uses for what is its own: its offices and
 * institutions, its places, its money, its other acts
 * (design: docs/design/2026-12-law-as-model.md, "Misfits").
 *
 * When an act of one place is used as a model for another, these are the
 * words that cannot simply be carried over: the other place has no Landtag.
 * The engine (src/lib/law/adopt/misfits.ts) only reads this list; it names no
 * authority, office or place itself. A new model or a new place is a row here.
 *
 * Every row is read from the authority's own text, named in `source` with the
 * day it was read. A name the source does not use is not listed. The names of
 * the authority's place and of the places within it are not typed here: they
 * are read from Places (src/lib/law/adopt/vocabulary.ts).
 *
 * `forms` are the words as the text writes them, per language of the text. A
 * form ending in `*` also matches the word's endings and compounds
 * (`Landtag*`: Landtages, Landtagsbeschluss). The first form of a language is
 * the name a reader is shown.
 *
 * `concept` says what the thing is across places, so the place a draft is for
 * can be asked what it calls its own. The concepts are an open list; two rows
 * meet when they carry the same word.
 */

export const VOCABULARY_KINDS = ["office", "institution", "place", "currency", "act"] as const;
export type VocabularyKind = (typeof VOCABULARY_KINDS)[number];

export interface VocabularyTerm {
  /** Unique within the authority. */
  key: string;
  kind: VocabularyKind;
  concept?: string;
  forms: Readonly<Record<string, readonly string[]>>;
}

export interface AuthorityVocabulary {
  /** Key in LAW_AUTHORITIES. */
  authority: string;
  /** The text the names were read from. */
  source: { title: string; url: string; readOn: string };
  terms: readonly VocabularyTerm[];
}

export const LAW_VOCABULARY: readonly AuthorityVocabulary[] = [
  {
    authority: "li",
    source: {
      title: "Verfassung des Fürstentums Liechtenstein vom 5. Oktober 1921 (LR 101)",
      url: "https://www.gesetze.li/konso/html/1921015000",
      readOn: "2026-12-31",
    },
    terms: [
      {
        key: "prince",
        kind: "office",
        concept: "head_of_state",
        forms: {
          de: ["Landesfürst*", "Fürst", "Fürsten", "Landesherr*", "fürstlich*", "landesfürstlich*"],
        },
      },
      {
        key: "princely-house",
        kind: "institution",
        forms: { de: ["Fürstenhaus*", "Erbprinz*", "Thronfolge*", "Regentschaft", "Regenten"] },
      },
      { key: "house-law", kind: "act", forms: { de: ["Hausgesetz*"] } },
      {
        key: "landtag",
        kind: "institution",
        concept: "parliament",
        forms: { de: ["Landtag*"] },
      },
      {
        key: "standing-committee",
        kind: "institution",
        forms: { de: ["Landesausschuss*"] },
      },
      {
        key: "head-of-government",
        kind: "office",
        concept: "head_of_government",
        forms: { de: ["Regierungschef*"] },
      },
      {
        key: "collegial-government",
        kind: "institution",
        concept: "government",
        forms: {
          de: ["Kollegialregierung*", "Regierungsrat", "Regierungsräte*", "Landesregierung"],
        },
      },
      {
        key: "constitutional-court",
        kind: "institution",
        concept: "constitutional_court",
        forms: { de: ["Staatsgerichtshof*"] },
      },
      {
        key: "administrative-court",
        kind: "institution",
        forms: { de: ["Verwaltungsgerichtshof*"] },
      },
      {
        key: "supreme-court",
        kind: "institution",
        concept: "supreme_court",
        forms: {
          de: [
            "Oberster Gerichtshof",
            "Oberste Gerichtshof",
            "Obersten Gerichtshof",
            "Obersten Gerichtshofes",
          ],
        },
      },
      {
        key: "lower-courts",
        kind: "institution",
        forms: { de: ["Landgericht*", "Obergericht*"] },
      },
      {
        key: "principality",
        kind: "place",
        concept: "self",
        forms: {
          de: ["Fürstentum*", "Liechtensteiner*", "liechtensteinisch*", "Oberland", "Unterland"],
        },
      },
      {
        key: "official-gazette",
        kind: "act",
        concept: "official_gazette",
        forms: { de: ["Landesgesetzblatt*"] },
      },
      { key: "franc", kind: "currency", concept: "currency", forms: { de: ["Franken"] } },
    ],
  },
  {
    authority: "rso",
    source: {
      title: "Конституция (Основной Закон) Республики Южная Осетия",
      url: "https://presidentruo.org/konstitucziya-osnovnoj-zakon-respubliki-yuzhnaya-osetiya/",
      readOn: "2026-12-31",
    },
    // The German and English forms are the words Solon's route texts already use for these bodies.
    terms: [
      {
        key: "president",
        kind: "office",
        concept: "head_of_state",
        forms: { ru: ["Президент*"], de: ["Präsident*"], en: ["President"] },
      },
      {
        key: "parliament",
        kind: "institution",
        concept: "parliament",
        forms: { ru: ["Парламент*"], de: ["Parlament*"], en: ["Parliament"] },
      },
      {
        key: "government",
        kind: "institution",
        concept: "government",
        forms: { ru: ["Правительств*"], de: ["Regierung"], en: ["Government"] },
      },
      {
        key: "head-of-government",
        kind: "office",
        concept: "head_of_government",
        forms: { ru: ["Председатель Правительства", "Председателя Правительства"] },
      },
      {
        key: "constitutional-court",
        kind: "institution",
        concept: "constitutional_court",
        forms: {
          ru: ["Конституционный Суд", "Конституционного Суда"],
          de: ["Verfassungsgericht"],
          en: ["Constitutional Court"],
        },
      },
      {
        key: "supreme-court",
        kind: "institution",
        concept: "supreme_court",
        forms: {
          ru: ["Верховный Суд", "Верховного Суда"],
          de: ["Oberstes Gericht"],
          en: ["Supreme Court"],
        },
      },
    ],
  },
];

/** What is recorded for an authority; null when nothing is yet. */
export const vocabularyOf = (authority: string): AuthorityVocabulary | null =>
  LAW_VOCABULARY.find((v) => v.authority === authority) ?? null;
