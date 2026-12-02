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

/**
 * Every word the guide page shows from these files, for every country and
 * region, as a text written in English (`{ en }`). Their other languages are
 * in `data/i18n/config.json`, keyed by the English, so the facts stay written
 * once; `pnpm run i18n:config` finds them here, and the configuration test
 * holds each to every language.
 */
export function guideTexts(): { en: string }[] {
  const out = new Set<string>();
  const add = (s: string | undefined) => {
    if (s) out.add(s);
  };
  for (const g of GUIDES) {
    add(g.name);
    Object.values(g.regions).forEach(add);
    for (const f of g.forms) [f.name, f.capital, f.liability, f.register].forEach(add);
    for (const region of [null, ...Object.keys(g.regions)])
      for (const s of g.steps(region)) {
        [s.title, s.body, s.office, s.feeNote, s.time].forEach(add);
        s.links.forEach((l) => add(l.label));
      }
  }
  for (const h of Object.values(OFFICIAL_HELP)) [h.name, h.note].forEach(add);
  return [...out].map((en) => ({ en }));
}
