/**
 * The groups that belong to a place, and a place as a group is founded for it.
 *
 * A place's page should say who is organising there, not only what the state
 * says about it: Witikon's page leads to the groups founded for Witikon, and
 * Zürich's to those founded for Zürich or any place inside it. The link is
 * `organization_places`, written when a group is founded from the place's page
 * (design 2026-09-places-and-jurisdictions §4.8), never inferred from a name.
 */
import { and, count, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { members, organizations, proposals } from "@/lib/db/schema";
import { jurisdictions, organizationPlaces } from "@/lib/db/places-schema";
import { publicProposals } from "@/lib/domain/law-visibility";
import type { PlacesConfig } from "@/lib/config/places";
import { loadChain } from "./chain";
import { findPlace } from "./paths";
import { displayName } from "./place-view";
import type { CollectiveKindId } from "@/lib/db/enums";

export interface PlaceGroup {
  slug: string;
  name: string;
  kind: CollectiveKindId;
  description: string | null;
  /** Active members. */
  members: number;
  /** Proposals open for a vote now. */
  open: number;
  /** The place it was founded for, when that is a place inside this one; null when it is this place. */
  within: string | null;
}

/** How many groups a page lists before "all"; the rest are counted. */
export const GROUPS_SHOWN = 6;

/**
 * The groups founded for this place or any place inside it, most active first
 * (open proposals, then members), at most `limit`, with how many there are in all.
 */
export async function loadPlaceGroups(
  db: Database,
  place: { id: string; slugPath: string },
  locale: string,
  packLocales: readonly string[],
  limit = GROUPS_SHOWN,
): Promise<{ groups: PlaceGroup[]; total: number }> {
  const here = or(
    eq(jurisdictions.id, place.id),
    like(jurisdictions.slugPath, `${place.slugPath.replace(/[%_\\]/g, "\\$&")}/%`),
  );
  const linked = await db
    .select({
      organizationId: organizationPlaces.organizationId,
      jurisdictionId: organizationPlaces.jurisdictionId,
    })
    .from(organizationPlaces)
    .innerJoin(jurisdictions, eq(jurisdictions.id, organizationPlaces.jurisdictionId))
    .where(and(eq(organizationPlaces.role, "home"), here));
  if (!linked.length) return { groups: [], total: 0 };

  const orgIds = [...new Set(linked.map((l) => l.organizationId))];
  const memberCount = db
    .select({ org: members.organizationId, memberN: count().as("member_n") })
    .from(members)
    .where(and(inArray(members.organizationId, orgIds), eq(members.status, "ACTIVE")))
    .groupBy(members.organizationId)
    .as("m");
  const openCount = db
    .select({ org: proposals.organizationId, openN: count().as("open_n") })
    .from(proposals)
    .where(
      and(inArray(proposals.organizationId, orgIds), eq(proposals.status, "OPEN"), publicProposals),
    )
    .groupBy(proposals.organizationId)
    .as("p");
  const rows = await db
    .select({
      id: organizations.id,
      slug: organizations.slug,
      name: organizations.name,
      kind: organizations.kind,
      description: organizations.description,
      members: sql<number>`coalesce(${memberCount.memberN}, 0)::int`,
      open: sql<number>`coalesce(${openCount.openN}, 0)::int`,
    })
    .from(organizations)
    .leftJoin(memberCount, eq(memberCount.org, organizations.id))
    .leftJoin(openCount, eq(openCount.org, organizations.id))
    .where(inArray(organizations.id, orgIds))
    .orderBy(
      desc(sql`coalesce(${openCount.openN}, 0)`),
      desc(sql`coalesce(${memberCount.memberN}, 0)`),
    )
    .limit(limit);

  // The name of the place inside this one that a group was founded for.
  const elsewhere = [
    ...new Set(
      linked
        .filter((l) => l.jurisdictionId !== place.id && rows.some((r) => r.id === l.organizationId))
        .map((l) => l.jurisdictionId),
    ),
  ];
  const names = new Map<string, string>();
  for (const id of elsewhere) {
    const [self] = await loadChain(db, id, new Date().toISOString().slice(0, 10));
    if (self) names.set(id, displayName(self.names, locale, packLocales));
  }
  return {
    total: orgIds.length,
    groups: rows.map((r) => {
      const at = linked.find((l) => l.organizationId === r.id)!.jurisdictionId;
      return {
        slug: r.slug,
        name: r.name,
        kind: r.kind,
        description: r.description,
        members: Number(r.members),
        open: Number(r.open),
        within: at === place.id ? null : (names.get(at) ?? null),
      };
    }),
  };
}

/** A place as the founding form needs it: its path, its name and the three words a place-bound group stores. */
export interface PlaceForGroup {
  path: string;
  name: string;
  /** Where it lies, from its parent up: "Kreis 7, Zürich, Switzerland". */
  where: string;
  country_code: string;
  region: string;
  locality: string;
}

/**
 * The place a group is about to be founded for, from the path its page has;
 * null for a path Solon does not hold. The free-text place every group has
 * stored so far is filled from it, so a place-bound kind (a town, a local
 * fund) needs nothing typed.
 */
export async function placeForGroup(
  db: Database,
  config: PlacesConfig,
  path: string,
  locale: string,
): Promise<PlaceForGroup | null> {
  const found = await findPlace(db, config, path);
  if (!found) return null;
  const pack = config.packs.find((p) => p.key === found.countryPack);
  if (!pack) return null;
  const chain = (await loadChain(db, found.id, new Date().toISOString().slice(0, 10)))
    .filter((p) => p.depth !== null)
    .sort((a, b) => (a.depth ?? 0) - (b.depth ?? 0));
  const name = (i: number) => displayName(chain[i]?.names ?? [], locale, pack.defaultLocales);
  const self = name(0);
  // The level just below the country (a canton, a state, a county): the
  // second-last place in the chain, or the place itself near the top.
  const regionIndex = Math.max(0, chain.length - 2);
  return {
    path: found.canonicalPath,
    name: self,
    where: chain
      .slice(1)
      .map((_, i) => name(i + 1))
      .filter(Boolean)
      .join(", "),
    country_code: (pack.region ?? "").slice(0, 2),
    region: name(regionIndex).slice(0, 80),
    locality: self.slice(0, 80),
  };
}
