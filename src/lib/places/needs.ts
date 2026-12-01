/**
 * What a person can get done from a place's page, beyond reading about it.
 *
 * Most people do not come to a place's page to read; they come with something
 * to sort out (a letter, a dispute, starting to work) or to change. Solon is
 * the map of the place and its law; working a case belongs to Causius, the
 * fleet's legal agent (docs/design/2026-10-direction-notes.md: "Solon is not
 * a lawyer. Causius is the lawyer, and it reads the law from Solon"). So the
 * page leads into Causius with the problem and the place already chosen.
 *
 * The problems are Causius's own workflows (`bitbaum/causius` lib/workflows.ts),
 * named by their ids; the words for them are Solon's (messages, Places.needs).
 */
import { and, inArray } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { jurisdictionIdentifiers } from "@/lib/db/places-schema";
import { IDENTIFIER_CROSSWALKS, crosswalked } from "@/lib/config/places/crosswalks";
import { COUNTRY_SCHEME, SUBDIVISION_SCHEME } from "@/lib/config/places/identifier-schemes";

/** A region's and a country's own codes, and every scheme the crosswalks read as a region's code. */
const SCHEMES = [
  SUBDIVISION_SCHEME,
  COUNTRY_SCHEME,
  ...IDENTIFIER_CROSSWALKS.filter((c) => c.to === SUBDIVISION_SCHEME).map((c) => c.from),
];
import { loadChain } from "./chain";

/** Causius, where a case is worked. */
export const CAUSIUS_URL = process.env.NEXT_PUBLIC_CAUSIUS_URL || "https://causius.orangecat.ch";

/** Causius's workflows a place's page offers, in the order a person meets them. */
export const NEEDS = [
  "own-account",
  "rent-increase",
  "debt-collection",
  "dismissal",
  "tax-assessment",
  "insurance-refusal",
  "association",
] as const;
export type Need = (typeof NEEDS)[number];

/** Causius's languages; a reader in another one gets English there. */
const CAUSIUS_LOCALES = ["en", "de", "fr", "it"];

/**
 * The places Causius knows, as it writes them: a country (`CH`, `LI`) or a
 * region of one (`CH-ZH`). A code outside this list is not sent; Causius then
 * asks where.
 */
const CAUSIUS_PLACE = /^(CH|LI)(-[A-Z0-9]{1,3})?$|^(DE|AT|FR|IT|GB|US|ES|PT|NL|BE|TR|IN)$/;

/** A matter in Causius for one problem, in this place, in the reader's language. */
export function needHref(need: Need, locale: string, place: string | null): string {
  const lang = CAUSIUS_LOCALES.includes(locale) ? locale : "en";
  const query = new URLSearchParams({ workflow: need, ...(place ? { in: place } : {}) });
  return `${CAUSIUS_URL}/${lang}/matters?${query.toString()}`;
}

/**
 * The place as Causius names it: the nearest region code up the chain (a
 * canton's ISO 3166-2 code, read directly or through the canton number's
 * crosswalk), else the country's ISO 3166-1 code; null when Causius does not
 * know it.
 */
export async function causiusPlace(db: Database, placeId: string): Promise<string | null> {
  const chain = (await loadChain(db, placeId, new Date().toISOString().slice(0, 10)))
    .filter((p) => p.depth !== null)
    .sort((a, b) => (a.depth ?? 0) - (b.depth ?? 0));
  if (!chain.length) return null;
  const rows = await db
    .select({
      id: jurisdictionIdentifiers.jurisdictionId,
      scheme: jurisdictionIdentifiers.scheme,
      value: jurisdictionIdentifiers.value,
    })
    .from(jurisdictionIdentifiers)
    .where(
      and(
        inArray(
          jurisdictionIdentifiers.jurisdictionId,
          chain.map((p) => p.id),
        ),
        inArray(jurisdictionIdentifiers.scheme, SCHEMES),
      ),
    );
  const codesOf = (id: string) =>
    rows
      .filter((r) => r.id === id)
      .flatMap((r) => [`${r.scheme}:${r.value}`, ...crosswalked(`${r.scheme}:${r.value}`)]);
  for (const place of chain) {
    const region = codesOf(place.id).find((k) => k.startsWith(`${SUBDIVISION_SCHEME}:`));
    if (region) {
      const code = region.slice(SUBDIVISION_SCHEME.length + 1);
      if (CAUSIUS_PLACE.test(code)) return code;
    }
  }
  for (const place of chain) {
    const country = codesOf(place.id).find((k) => k.startsWith(`${COUNTRY_SCHEME}:`));
    if (country) {
      const code = country.slice(COUNTRY_SCHEME.length + 1);
      return CAUSIUS_PLACE.test(code) ? code : null;
    }
  }
  return null;
}
