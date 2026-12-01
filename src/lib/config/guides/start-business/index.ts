/**
 * Every country's guide to starting a business, in one shape (./types.ts).
 * A country is added by adding its file here; the page and the comparison
 * need nothing else.
 */
import { SWITZERLAND } from "./ch";
import { GERMANY, HELP as GERMAN_HELP } from "./de";
import type { CountryGuide } from "./types";

export * from "./types";

export const GUIDES: readonly CountryGuide[] = [SWITZERLAND, GERMANY];

/** Free official help per region, where one exists. */
export const OFFICIAL_HELP = { ...GERMAN_HELP };

/** The guide and region for a place code (`CH`, `CH-ZH`, `DE-BE`), or null when none covers it. */
export function guideFor(
  code: string | null | undefined,
): { guide: CountryGuide; region: string | null } | null {
  if (!code || !/^[A-Z]{2}(-[A-Z0-9]{1,3})?$/.test(code)) return null;
  const guide = GUIDES.find((g) => g.country === code.slice(0, 2));
  if (!guide) return null;
  return { guide, region: code.length > 2 ? code : null };
}

export function guideCovers(code: string | null | undefined): code is string {
  return guideFor(code) !== null;
}
