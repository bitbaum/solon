/**
 * An authority's names as the misfit check reads them: what is recorded for
 * it (src/lib/config/law/vocabulary.ts) and, from Places, its own name and the
 * names of the authorities within it, in the language of the draft
 * (design: docs/design/2026-12-law-as-model.md, "Misfits").
 *
 * Place names are never typed in the vocabulary: Places already holds them in
 * every language it has, so a new place needs no row for its name.
 */
import { vocabularyOf, type VocabularyTerm } from "@/lib/config/law/vocabulary";
import { loadAuthorityNames } from "@/lib/law/authority-names";
import { authorityOf, partsOf } from "@/lib/law/places";
import type { Vocabulary } from "./misfits";

/** A name without the level Solon adds to tell two places of one name apart ("Zürich (canton)"). */
const bare = (name: string) => name.replace(/\s*\([^)]*\)\s*$/, "").trim();

/** Null for a key that is no authority. */
export async function loadVocabulary(authority: string, lang: string): Promise<Vocabulary | null> {
  if (!authorityOf(authority)) return null;
  const names = await loadAuthorityNames(lang);
  const recorded = vocabularyOf(authority)?.terms ?? [];
  const own = bare(names.get(authority) ?? "");
  const places: VocabularyTerm[] = [
    ...(own
      ? [{ key: "place:self", kind: "place" as const, concept: "self", forms: { [lang]: [own] } }]
      : []),
    ...partsOf(authority).flatMap((part) => {
      const name = bare(names.get(part.key) ?? "");
      return name && name !== own
        ? [{ key: `place:${part.key}`, kind: "place" as const, forms: { [lang]: [name] } }]
        : [];
    }),
  ];
  // The recorded terms first: a recorded form wins where both would match the same words.
  return { authority, terms: [...recorded, ...places] };
}

/** Whether anything beyond place names is recorded for the authority. */
export const hasRecordedVocabulary = (authority: string): boolean =>
  (vocabularyOf(authority)?.terms.length ?? 0) > 0;
