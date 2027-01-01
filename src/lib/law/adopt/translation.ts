/**
 * A draft's changes in the reader's language (design:
 * docs/design/2026-12-law-as-model.md, "The reader's language").
 *
 * Nothing new: the words go through the law's own translation path
 * (src/lib/law/translate.ts) and its cache, keyed by the hash of the words. A
 * provision the draft leaves as the model has it is translated wherever the
 * model act's page was; a provision the draft rewrites has new words, so it
 * is translated once when a reader asks and held for every reader after.
 * What people support is the text in the draft's own language, always.
 */
import type { Database } from "@/lib/db/client";
import type { AmendedProvision } from "@/lib/law/amend/changes";
import { cachedTranslations, textHash } from "@/lib/law/translate";

/** Passages translated on one request: two of the translation path's batches. */
export const PASSAGES_PER_REQUEST = 24;

/** The words a draft proposes that the model does not have: each new or reworded provision's text. */
export const proposedPassages = (amended: readonly AmendedProvision[]): string[] => [
  ...new Set(
    amended
      .filter((p) => p.status === "replaced" || p.status === "inserted")
      .map((p) => p.text)
      .filter((text) => text.trim() !== ""),
  ),
];

export interface DraftTranslation {
  /** The proposed words in the reader's language, by the words themselves. */
  of: Map<string, string>;
  /** Every proposed passage is held. */
  complete: boolean;
}

/** The translations held of a draft's proposed words into `lang`. */
export async function draftTranslation(
  db: Database,
  amended: readonly AmendedProvision[],
  lang: string,
): Promise<DraftTranslation> {
  const passages = proposedPassages(amended);
  const held = await cachedTranslations(db, passages, lang);
  const of = new Map(
    passages.flatMap((text) => {
      const translated = held.get(textHash(text));
      return translated ? [[text, translated] as const] : [];
    }),
  );
  return { of, complete: of.size === passages.length };
}
