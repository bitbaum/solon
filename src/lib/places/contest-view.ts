/**
 * What a page about a contested place shows (design:
 * docs/design/2026-11-contested-law.md §4.2): every place the world list says
 * another state claims, its two sides named from that list, and for every
 * question each side's own words, or the gap. A claimed place nobody has read
 * yet still has its page: every question a gap, which is the work in public.
 * Pure: the data comes in, nothing is fetched.
 */
import { CONTEST_TOPICS, CONTESTS } from "@/lib/config/places/contested";
import { placesConfig } from "@/lib/config/places";
import { WORLD, regionName, worldEntryOfPack, type WorldRegion } from "@/lib/config/world";
import { holderOfRegion } from "@/lib/budgets/holders";
import type { PlaceRef } from "@/lib/budgets/model";
import type {
  Contest,
  ContestDescription,
  ContestProvision,
  ContestQuote,
  ContestRole,
  ContestScenario,
  ContestSide,
  ContestTopic,
} from "./contested";
import { localized } from "./place-view";
import { regionHref } from "./place-href";

export interface ContestSideView {
  key: string;
  role: ContestRole;
  name: string;
  /** The side's own page in Places; null for a side the world list does not hold. */
  href: string | null;
  /** The law register's key, when Solon holds that side's law. */
  lawAuthority: string | null;
  /** The world list's slug of the side's own place; null for a side the world list does not hold. */
  slug: string | null;
  /** How Places identifies the side's place, so its records (a budget) can be found. */
  holder: PlaceRef | null;
  /** The zones the side's role is stated for, by name; empty for the whole place. */
  zones: { key: string; name: string }[];
  /** The words the side's role rests on. */
  basis: ContestQuote[];
  /** The page listing the places the side's own hierarchy holds here, when it has one. */
  listsHref: string | null;
}

export interface ContestZoneView {
  key: string;
  name: string;
  definition: ContestQuote;
}

export interface ContestCell {
  side: string;
  /** Empty when nothing has been read for this side on this question. */
  provisions: ContestProvision[];
}

export interface ContestRow {
  key: string;
  label: string;
  question: string;
  cells: ContestCell[];
}

/** A what-if no side claims in law: its name, why it is one, and its texts question by question. */
export interface ContestScenarioView {
  key: string;
  name: string;
  status: string;
  basis: ContestQuote[];
  /** One row a question, in the comparison's order; a question with nothing read has no texts. */
  rows: {
    key: string;
    label: string;
    question: string;
    provisions: ContestScenario["provisions"];
  }[];
}

export interface ContestView {
  slug: string;
  name: string;
  /** Land two packs' units each claim (no side governs), not a place of the world list. */
  area: boolean;
  /** The state the world list says regards the place as part of its territory. */
  claimant: { name: string; href: string };
  /** Whether the sources split who governs it: the page then quotes each side's basis. */
  layered: boolean;
  sides: ContestSideView[];
  /** The parts of the place a source draws, each with the words that define it. */
  zones: ContestZoneView[];
  /** How others describe the place, each in its own words. */
  described: ContestDescription[];
  rows: ContestRow[];
  /** What-ifs no side claims in law, shown after the comparison and labelled scenarios. */
  scenarios: ContestScenarioView[];
  open: string | null;
  /** Questions with words from every side. */
  compared: number;
  topics: number;
}

export interface ContestData {
  contests: readonly Contest[];
  topics: readonly ContestTopic[];
  world: readonly WorldRegion[];
}

const DATA: ContestData = { contests: CONTESTS, topics: CONTEST_TOPICS, world: WORLD };

/** Where a side's page is: its pack's root, else where the world list has it. */
const sideHref = (region: WorldRegion) =>
  regionHref(
    region,
    region.code ? placesConfig.packs.find((p) => p.region === region.code)?.key : null,
  );

/** The world entries another state claims, in the world list's order. */
export const claimedRegions = (world: readonly WorldRegion[] = WORLD) =>
  world.filter((r) => r.claimedBy);

/** The world list's slug of a place pack, when the world list says another state claims it. */
export function contestSlugForPack(
  pack: { key: string; region?: string | null },
  world: readonly WorldRegion[] = WORLD,
): string | null {
  const entry = worldEntryOfPack(pack, world);
  return entry?.claimedBy ? entry.slug : null;
}

/** The questions asked of a place: all but those asked only where a text on them has been read. */
const askedOf = (contest: Contest | undefined, topics: readonly ContestTopic[]) =>
  topics.filter((t) => !t.whereRead || contest?.provisions.some((p) => p.topic === t.key));

function rowsOf(
  contest: Contest | undefined,
  sides: readonly ContestSideView[],
  locale: string,
  topics: readonly ContestTopic[],
): ContestRow[] {
  return topics.map((topic) => ({
    key: topic.key,
    label: localized(topic.label, locale),
    question: localized(topic.question, locale),
    cells: sides.map((side) => ({
      side: side.key,
      provisions: (contest?.provisions ?? []).filter(
        (p) => p.topic === topic.key && p.side === side.key,
      ),
    })),
  }));
}

function scenariosOf(
  contest: Contest | undefined,
  locale: string,
  topics: readonly ContestTopic[],
): ContestScenarioView[] {
  return (contest?.scenarios ?? []).map((x) => ({
    key: x.key,
    name: localized(x.name, locale),
    status: localized(x.status, locale),
    basis: x.basis,
    rows: topics.map((topic) => ({
      key: topic.key,
      label: localized(topic.label, locale),
      question: localized(topic.question, locale),
      provisions: x.provisions.filter((p) => p.topic === topic.key),
    })),
  }));
}

/** Every claimant of a view, named as a list in the reader's language ("Russia and Ukraine"). */
export const claimantsOf = (view: ContestView, locale: string): string =>
  new Intl.ListFormat(locale, { type: "conjunction" }).format(
    view.sides.filter((s) => s.role === "claims").map((s) => s.name),
  );

/**
 * The comparison for land two packs' units each claim. Each side is named by its country and
 * opens its own unit's page; no side governs, so no role orders them: they are listed
 * alphabetically in the reader's language (places design §7.2).
 */
function areaContestView(contest: Contest, locale: string, data: ContestData): ContestView | null {
  if (!contest.area) return null;
  const sides: ContestSideView[] = [];
  for (const s of contest.sides) {
    const region = data.world.find((r) => r.code === s.country);
    if (!region || !s.unit) return null;
    sides.push({
      key: s.key,
      role: s.role,
      name: regionName(region, locale),
      href: `/places/by/${encodeURIComponent(s.unit.scheme)}/${encodeURIComponent(s.unit.value)}`,
      lawAuthority: s.lawAuthority,
      slug: region.slug,
      holder: holderOfRegion(region),
      zones: [],
      basis: s.basis,
      listsHref: null,
    });
  }
  sides.sort((a, b) => a.name.localeCompare(b.name, locale));
  const topics = askedOf(contest, data.topics);
  const rows = rowsOf(contest, sides, locale, topics);
  const first = sides[0]!;
  const view: ContestView = {
    slug: contest.place,
    name: localized(contest.area.names, locale),
    area: true,
    claimant: { name: first.name, href: first.href! },
    layered: false,
    sides,
    zones: [],
    described: contest.described,
    rows,
    scenarios: scenariosOf(contest, locale, topics),
    open: contest.open ? localized(contest.open, locale) : null,
    compared: rows.filter((r) => r.cells.every((c) => c.provisions.length > 0)).length,
    topics: topics.length,
  };
  return { ...view, claimant: { name: claimantsOf(view, locale), href: first.href! } };
}

/**
 * The comparison for a claimed place, by its slug: a place the world list says another state
 * claims, or land two packs' units each claim; null for any other slug.
 */
export function contestView(
  slug: string,
  locale: string,
  data: ContestData = DATA,
): ContestView | null {
  const area = data.contests.find((c) => c.place === slug && c.area);
  if (area) return areaContestView(area, locale, data);
  const place = data.world.find((r) => r.slug === slug);
  if (!place?.claimedBy) return null;
  const claimant = data.world.find((r) => r.code === place.claimedBy);
  if (!claimant) return null;
  const contest = data.contests.find((c) => c.place === slug);
  const zoneName = new Map(
    (contest?.zones ?? []).map((z) => [z.key, localized(z.name, locale)] as const),
  );
  // A side names its own place, or has names of its own, or is what the world list says.
  const regionOf = (side: ContestSide): WorldRegion | null =>
    side.place
      ? (data.world.find((r) => r.slug === side.place) ?? null)
      : side.names
        ? null
        : side.role === "claims"
          ? claimant
          : place;
  const defaults: ContestSide[] = [
    { key: "governs", role: "governs", lawAuthority: null, zones: [], basis: [] },
    { key: "claims", role: "claims", lawAuthority: null, zones: [], basis: [] },
  ];
  const sides: ContestSideView[] = (contest?.sides ?? defaults).map((s) => {
    const region = regionOf(s);
    return {
      key: s.key,
      role: s.role,
      name: region ? regionName(region, locale) : s.names ? localized(s.names, locale) : s.key,
      href: region ? sideHref(region) : null,
      lawAuthority: s.lawAuthority,
      slug: region?.slug ?? null,
      holder: region ? holderOfRegion(region) : null,
      zones: s.zones.map((key) => ({ key, name: zoneName.get(key) ?? key })),
      basis: s.basis,
      listsHref: s.lists
        ? `/places/by/${encodeURIComponent(s.lists.scheme)}/${encodeURIComponent(s.lists.value)}`
        : null,
    };
  });
  const topics = askedOf(contest, data.topics);
  const rows = rowsOf(contest, sides, locale, topics);
  return {
    slug,
    name: regionName(place, locale),
    area: false,
    claimant: { name: regionName(claimant, locale), href: sideHref(claimant) },
    layered: sides.some((s) => s.basis.length > 0),
    sides,
    zones: (contest?.zones ?? []).map((z) => ({
      key: z.key,
      name: localized(z.name, locale),
      definition: z.definition,
    })),
    described: contest?.described ?? [],
    rows,
    scenarios: scenariosOf(contest, locale, topics),
    open: contest?.open ? localized(contest.open, locale) : null,
    compared: rows.filter((r) => r.cells.every((c) => c.provisions.length > 0)).length,
    topics: topics.length,
  };
}

export interface ContestSummary {
  slug: string;
  name: string;
  claimant: string;
  compared: number;
  topics: number;
}

/**
 * Every claimed place, with how far its comparison has got, for the index: the places the world
 * list marks as claimed, then the land two packs' units each claim, in config order.
 */
export function contestSummaries(locale: string, data: ContestData = DATA): ContestSummary[] {
  const slugs = [
    ...claimedRegions(data.world).map((r) => r.slug),
    ...data.contests.filter((c) => c.area).map((c) => c.place),
  ];
  return slugs.flatMap((slug) => {
    const view = contestView(slug, locale, data);
    return view
      ? [
          {
            slug: view.slug,
            name: view.name,
            claimant: view.claimant.name,
            compared: view.compared,
            topics: view.topics,
          },
        ]
      : [];
  });
}

/** What a page of a claimed place says about it: who claims it, and where the comparison is. */
export function contestNote(
  slug: string | null,
  locale: string,
  data: ContestData = DATA,
): { claimant: { name: string; href: string }; href: string; layered: boolean } | null {
  const view = slug ? contestView(slug, locale, data) : null;
  return view
    ? { claimant: view.claimant, href: `/places/contested/${view.slug}`, layered: view.layered }
    : null;
}

/**
 * What the page of a pack's unit says when that unit is one side of an area another pack's unit
 * also claims: who else claims the land, and where the comparison is. Found by the unit's own
 * identifiers (`scheme:value`).
 */
export function contestNoteForUnit(
  refs: readonly string[],
  locale: string,
  data: ContestData = DATA,
): {
  claimant: { name: string; href: string };
  href: string;
  layered: boolean;
  unit: true;
} | null {
  const held = new Set(refs);
  const own = (c: Contest) =>
    c.sides.find((s) => s.unit && held.has(`${s.unit.scheme}:${s.unit.value}`));
  const contest = data.contests.find((c) => c.area && own(c));
  const view = contest ? contestView(contest.place, locale, data) : null;
  if (!contest || !view) return null;
  const others = view.sides.filter((s) => s.key !== own(contest)?.key);
  const first = others[0];
  return first?.href
    ? {
        claimant: {
          name: new Intl.ListFormat(locale, { type: "conjunction" }).format(
            others.map((s) => s.name),
          ),
          href: first.href,
        },
        href: `/places/contested/${view.slug}`,
        layered: false,
        unit: true,
      }
    : null;
}
