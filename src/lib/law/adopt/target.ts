/**
 * The place a draft is proposed for: from a place picked in the atlas to the
 * authority whose law applies there, and from an authority back to its page
 * in the atlas and to what taking part there may cost a person
 * (design: docs/design/2026-12-law-as-model.md, "The target").
 */
import { and, eq, isNull } from "drizzle-orm";
import type { PlacesConfig } from "@/lib/config/places/schema";
import { servingFor, type Serving } from "@/lib/config/places/serving";
import type { Database } from "@/lib/db/client";
import { jurisdictionIdentifiers, placePaths } from "@/lib/db/places-schema";
import { authorityOf, chainOf } from "@/lib/law/places";
import { loadPlacePage } from "@/lib/places/place-page";

export interface DraftTarget {
  /** Key in LAW_AUTHORITIES. */
  authority: string;
  /** The place that was picked, in the reader's language. */
  picked: string;
  /**
   * False when the picked place makes no law of its own that Solon knows, so
   * the draft is for the nearest authority around it.
   */
  exact: boolean;
}

/** The authority a draft for this place would be proposed to: its own, else the nearest around it. */
export async function targetForPlace(
  db: Database,
  config: PlacesConfig,
  path: string,
  today: string,
  locale: string,
): Promise<DraftTarget | null> {
  const view = await loadPlacePage(db, config, path, today, locale);
  const keys = view?.lawAuthorities ?? [];
  if (!view || keys.length === 0) return null;
  // The nearest authority is the one with the longest chain above it.
  const nearest = keys.map((key) => chainOf(key)).sort((a, b) => b.length - a.length)[0]?.[0];
  if (!nearest) return null;
  const own = nearest.place ? `${nearest.place.scheme}:${nearest.place.value}` : null;
  return {
    authority: nearest.key,
    picked: view.name,
    exact: Boolean(own && view.refs.includes(own)),
  };
}

/** The authority's page in the atlas, as its path; null when Places holds no such place. */
export async function placePathOf(db: Database, authority: string): Promise<string | null> {
  const place = authorityOf(authority)?.place;
  if (!place) return null;
  const [row] = await db
    .select({ path: placePaths.path })
    .from(jurisdictionIdentifiers)
    .innerJoin(
      placePaths,
      and(
        eq(placePaths.jurisdictionId, jurisdictionIdentifiers.jurisdictionId),
        placePaths.canonical,
      ),
    )
    .where(
      and(
        eq(jurisdictionIdentifiers.scheme, place.scheme),
        eq(jurisdictionIdentifiers.value, place.value),
        isNull(jurisdictionIdentifiers.supersededAt),
      ),
    )
    .limit(1);
  return row?.path ?? null;
}

/**
 * Where more than one authority holds the place to be its own and Solon has
 * read what each one's law punishes: that record, to be shown before the
 * official route. Null everywhere else.
 */
export async function careFor(db: Database, authority: string): Promise<Serving | null> {
  const path = await placePathOf(db, authority);
  return path ? servingFor(path) : null;
}
