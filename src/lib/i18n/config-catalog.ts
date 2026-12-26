/**
 * Translations of the configuration's texts, kept apart from the
 * configuration so a rubric or a budget line is written once, in English,
 * beside its source, and its other languages are filled here
 * (`pnpm run i18n:config` reports what is missing). Keyed by the English
 * words: a changed English text has no translation until one is written for
 * it, so a stale translation is never shown.
 */
import config from "../../../data/i18n/config.json";
import services from "../../../data/i18n/services.json";

/** `services.json` holds what dealing with an authority is told in; `config.json` everything else. */
const CATALOG: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  ...config,
  ...services,
};

export function configTranslation(english: string, locale: string): string | undefined {
  return CATALOG[english]?.[locale];
}

/** A text in every language it has here, for a search that takes the reader's own words. */
export const everyTranslation = (english: string): string[] =>
  Object.values(CATALOG[english] ?? {});

/** A citation written once in English (who published, who translated) in the reader's language. */
export const cite = (text: string, locale: string): string =>
  configTranslation(text, locale) ?? text;
