import { defaultLocale } from "@/i18n/routing";

/** The act's plain address in a language: no prefix for the default one (localePrefix as-needed). */
export function lawCanonical(locale: string, id: string): string {
  return locale === defaultLocale ? `/law/${id}` : `/${locale}/law/${id}`;
}
