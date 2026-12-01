/**
 * Who a person can pay for a place: its own fund and the funds of every place
 * it lies in, and what the people there would choose.
 *
 * Owner, 2026-12-01: "we don't want people to evade taxes, we want to empower
 * them to pay them. We can create an entity for any place. And people will pay
 * there if they want" … "we really need to build a product that allows people
 * to choose who they pay, which place/entity they pay".
 *
 * A fund is a Solon group of kind `local_fund` founded for the place
 * (`organization_places`): its members decide how the money is used, on a
 * public record. Its money is held and moved on OrangeCat, by the group it is
 * bound to. What each person would choose (their civic split: locality,
 * region, nation) is kept on OrangeCat and read here only as an average, once
 * three people in a place have declared. None of it is ever instead of a tax:
 * the page says so in OrangeCat's own words.
 */
import { and, eq, inArray } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { organizations } from "@/lib/db/schema";
import { organizationPlaces } from "@/lib/db/places-schema";
import { ECOSYSTEM_PILLARS } from "@/lib/config/ecosystem";
import { loadChain } from "./chain";
import { displayName, localized } from "./place-view";
import type { CountryPack } from "@/lib/config/places/schema";

const ORANGECAT_URL =
  process.env.ORANGECAT_URL ?? ECOSYSTEM_PILLARS.find((p) => p.key === "orangecat")!.url;

/** OrangeCat's own sentence: a split and a gift are never a tax bill. */
export const SPLIT_CAVEAT =
  "This is what people would choose. It does not change what the law takes or where it goes; it says where they stand, and it decides where what they give voluntarily goes.";

export interface ChainFund {
  slug: string;
  name: string;
  /** Where it is given to, on OrangeCat; null while the fund has no wallet there. */
  giveHref: string | null;
}

export interface ChainPlace {
  id: string;
  name: string;
  /** Its level in the reader's language ("Municipality", "Canton"), so two places of one name are told apart. */
  level: string | null;
  /** The path of its page, which the founding form takes as `place`. */
  path: string | null;
  funds: ChainFund[];
}

/** The place and every place it lies in, nearest first, each with the funds founded for it. */
export async function loadChainFunds(
  db: Database,
  placeId: string,
  locale: string,
  pack: Pick<CountryPack, "defaultLocales" | "levels"> | undefined,
): Promise<ChainPlace[]> {
  const packLocales = pack?.defaultLocales ?? [];
  const chain = (await loadChain(db, placeId, new Date().toISOString().slice(0, 10)))
    .filter((p) => p.depth !== null)
    .sort((a, b) => (a.depth ?? 0) - (b.depth ?? 0));
  if (!chain.length) return [];
  const rows = await db
    .select({
      jurisdictionId: organizationPlaces.jurisdictionId,
      slug: organizations.slug,
      name: organizations.name,
      orangecatSlug: organizations.orangecatGroupSlug,
    })
    .from(organizationPlaces)
    .innerJoin(organizations, eq(organizations.id, organizationPlaces.organizationId))
    .where(
      and(
        inArray(
          organizationPlaces.jurisdictionId,
          chain.map((p) => p.id),
        ),
        eq(organizations.kind, "local_fund"),
      ),
    );
  return chain.map((p) => ({
    id: p.id,
    name: displayName(p.names, locale, packLocales),
    level: (() => {
      const level = pack?.levels.find((l) => l.key === p.levelKey);
      return level ? localized(level.names, locale) : null;
    })(),
    path: p.canonicalPath,
    funds: rows
      .filter((r) => r.jurisdictionId === p.id)
      .map((r) => ({
        slug: r.slug,
        name: r.name,
        giveHref: r.orangecatSlug
          ? `${ORANGECAT_URL}/groups/${encodeURIComponent(r.orangecatSlug)}`
          : null,
      })),
  }));
}

export interface PlaceSplit {
  /** People whose declaration is in the average. */
  count: number;
  /** Mean whole percentages, summing to 100. */
  locality: number;
  region: number;
  nation: number;
}

/** Where a person says their own split, on OrangeCat. */
export const DECLARE_HREF = `${ORANGECAT_URL}/dashboard/civic-split`;

const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * What the people of a place would choose, from OrangeCat's public aggregate,
 * or null (fewer than three have declared there, or OrangeCat could not be
 * reached: the page then shows the funds without it, never an error).
 */
export async function loadPlaceSplit(place: {
  country_code: string;
  region: string;
  locality: string;
}): Promise<PlaceSplit | null> {
  if (!/^[A-Z]{2}$/.test(place.country_code) || !place.region || !place.locality) return null;
  try {
    const res = await fetch(
      `${ORANGECAT_URL}/api/civic-split/aggregate?${new URLSearchParams({ country: place.country_code, region: place.region }).toString()}`,
      { signal: AbortSignal.timeout(2_500), next: { revalidate: 300 } },
    );
    if (!res.ok) return null;
    const body = (await res.json()) as {
      data?: {
        places?: { locality?: unknown; count?: unknown; shares?: Record<string, unknown> }[];
      };
    };
    const row = (body.data?.places ?? []).find(
      (p) => typeof p.locality === "string" && fold(p.locality) === fold(place.locality),
    );
    if (!row || typeof row.count !== "number" || !row.shares) return null;
    return {
      count: row.count,
      locality: Number(row.shares.locality ?? 0),
      region: Number(row.shares.region ?? 0),
      nation: Number(row.shares.nation ?? 0),
    };
  } catch {
    return null;
  }
}
