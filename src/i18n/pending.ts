/**
 * Namespaces written in English first and not yet translated, per language.
 * Their pages stay out of TRANSLATED_ROUTES, so a reader in another language
 * sees the English text with a notice saying so. The essays wait for a native
 * review of their terms of art (AGENTS.md, "Language"). Removing a name here
 * is how a translation becomes required: the parity test and
 * `pnpm run check:messages` both read this list.
 */
import { AMEND_LOCALES } from "../lib/site-config";
import type { Locale } from "./routing";

export const PENDING_TRANSLATION = ["Capabilities", "UseCases", "Ideas", "NewEra", "Platform"];

/**
 * `Amend` (proposing a change to the law) is translated per language: it is
 * pending in every language not listed in AMEND_LOCALES (src/lib/site-config.ts),
 * which is also what takes its pages off the translation notice.
 */
export const pendingFor = (locale: Locale): string[] =>
  AMEND_LOCALES.includes(locale) ? PENDING_TRANSLATION : [...PENDING_TRANSLATION, "Amend"];
