/**
 * Finding a place (design §9.2, `/places`): by postcode, by name, or by
 * browsing a pack's levels. The config is a parameter, so a test can hand in a
 * made-up country. Names, levels and parents are read for all hits at once.
 *
 * A name is found the way the map's box finds one: one slipped letter still
 * finds it. The names are held in memory and matched there (folding every name
 * in SQL once per spelling took seven seconds); searchkit decides which names a
 * mistyped word could mean (from the names' own words) and ranks what came back.
 */
import { ALSO_CALLED } from "@/lib/config/places/also-called";
import {
  candidates,
  createVocabulary,
  rerank,
  tokenize,
  umlautSpelling,
  words,
  type Vocabulary,
} from "@bitbaum/searchkit";
import { and, count, eq, gt, inArray, isNull, like, lte, or } from "drizzle-orm";
import type { PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import { jurisdictionNames, jurisdictionRelations, jurisdictions } from "@/lib/db/places-schema";
import type { ChainName } from "./chain";
import { foldName, foldedSql } from "./fold";
import { canonicalPathSql } from "./paths";
import { displayName, localized } from "./place-view";
import { resolvePostcode, type PostcodeLocality } from "./postcodes";

export interface PlaceHit {
  slugPath: string;
  /** The path its page has; what its link is built from. */
  canonicalPath: string;
  name: string;
  levelName: string;
  packName: string;
  /** The place's current parent, when it has one. */
  parentName: string | null;
  /** For a postcode search: the postcode's localities inside this place. */
  localities?: PostcodeLocality[];
}

export interface PlaceSearch {
  kind: "postcode" | "name";
  hits: PlaceHit[];
}

export interface LevelCount {
  key: string;
  name: string;
  count: number;
}

export interface PackIndex {
  key: string;
  name: string;
  levels: LevelCount[];
}

/** Name matches are capped: a search is for finding one place, not listing a country. */
export const NAME_SEARCH_LIMIT = 25;

/** Spellings tried per typed word besides the word itself. */
const CORRECTIONS_PER_WORD = 5;
/** How long the names' words are reused before they are read again; imports land at most daily. */
const VOCABULARY_TTL_MS = 10 * 60 * 1000;
/** Names looked up in the database for one query, the nearest to it first. */
const NAMES_MATCHED = NAME_SEARCH_LIMIT * 4;

interface KnownNames {
  vocab: Vocabulary;
  names: { name: string; folded: string }[];
}
const known = new WeakMap<Database, { key: string; at: number; held: KnownNames }>();

const current = (on: string) =>
  and(
    or(isNull(jurisdictions.validFrom), lte(jurisdictions.validFrom, on)),
    or(isNull(jurisdictions.validTo), gt(jurisdictions.validTo, on)),
  );

/** `text` anywhere in a name, both folded alike; `%` and `_` typed are matched literally. */
const nameHolds = (text: string) =>
  like(
    foldedSql(jurisdictionNames.name),
    `%${foldName(text).replace(/[\\%_]/g, (c) => `\\${c}`)}%`,
  );

/** Every current name of the configured packs, folded, and their words as searchkit compares them. */
async function knownNames(db: Database, config: PlacesConfig, on: string): Promise<KnownNames> {
  const packs = config.packs.map((p) => p.key);
  const key = `${on}|${packs.join(",")}`;
  const cached = known.get(db);
  if (cached && cached.key === key && Date.now() - cached.at < VOCABULARY_TTL_MS) {
    return cached.held;
  }
  const rows = await db
    .selectDistinct({ name: jurisdictionNames.name })
    .from(jurisdictionNames)
    .innerJoin(jurisdictions, eq(jurisdictions.id, jurisdictionNames.jurisdictionId))
    .where(
      and(
        isNull(jurisdictionNames.supersededAt),
        eq(jurisdictions.origin, "state"),
        inArray(jurisdictions.countryPack, packs),
        current(on),
      ),
    );
  // Each word also as typed without its umlaut ("zuerich"), as searchkit indexes it.
  const vocab = createVocabulary(
    rows.flatMap((r) =>
      tokenize(r.name).flatMap((t) => {
        const spelt = umlautSpelling(r.name.slice(t.start, t.end));
        return spelt ? [t.term, spelt] : [t.term];
      }),
    ),
  );
  const held = { vocab, names: rows.map(({ name }) => ({ name, folded: foldName(name) })) };
  known.set(db, { key, at: Date.now(), held });
  return held;
}

/**
 * Which names a query reaches: the text as typed anywhere in a name, or every
 * typed word the names know — as typed, or as a word of theirs it is one slip
 * from. A word no name comes near is set aside rather than failing the search.
 */
export function namesFor(query: string, { vocab, names }: KnownNames): string[] {
  const whole = foldName(query);
  const perWord = [...new Set(words(query))].flatMap((typed) => {
    const found = candidates(vocab, typed, { limit: 100 });
    if (found.length === 0) {
      return [];
    }
    const typos = found.filter((c) => c.typos > 0).slice(0, CORRECTIONS_PER_WORD);
    return [[typed, ...typos.map((c) => c.term)].map(foldName)];
  });
  const matched = names.flatMap(({ name, folded }) => {
    const at = folded.indexOf(whole);
    const near =
      at >= 0 ||
      (perWord.length > 0 && perWord.every((spelt) => spelt.some((s) => folded.includes(s))));
    // The name itself, then those that begin with it, that hold it, that a slip away hold it.
    return near ? [{ name, rank: folded === whole ? 0 : at === 0 ? 1 : at > 0 ? 2 : 3 }] : [];
  });
  return matched
    .sort((a, b) => a.rank - b.rank || a.name.length - b.name.length)
    .slice(0, NAMES_MATCHED)
    .map((m) => m.name);
}

/** Names of the places meant by a name no register has, once enough of it is typed to tell. */
export function alsoCalled(query: string): string[] {
  const typed = foldName(query);
  if (typed.length < 4) return [];
  return ALSO_CALLED.flatMap((a) =>
    a.typed.some((name) => foldName(name).startsWith(typed)) ? a.places : [],
  );
}

/** Hits for these places, in the order given; places of packs the config lacks are left out. */
async function placeHits(
  db: Database,
  config: PlacesConfig,
  ids: readonly string[],
  on: string,
  locale: string,
): Promise<Map<string, PlaceHit>> {
  const hits = new Map<string, PlaceHit>();
  if (ids.length === 0) {
    return hits;
  }
  const places = await db
    .select({
      id: jurisdictions.id,
      countryPack: jurisdictions.countryPack,
      levelKey: jurisdictions.levelKey,
      slugPath: jurisdictions.slugPath,
      canonicalPath: canonicalPathSql,
    })
    .from(jurisdictions)
    .where(and(inArray(jurisdictions.id, [...ids]), eq(jurisdictions.origin, "state")));
  const parents = await db
    .select({ childId: jurisdictionRelations.fromId, parentId: jurisdictionRelations.toId })
    .from(jurisdictionRelations)
    .where(
      and(
        inArray(jurisdictionRelations.fromId, [...ids]),
        eq(jurisdictionRelations.relation, "part_of"),
        isNull(jurisdictionRelations.supersededAt),
        or(isNull(jurisdictionRelations.validFrom), lte(jurisdictionRelations.validFrom, on)),
        or(isNull(jurisdictionRelations.validTo), gt(jurisdictionRelations.validTo, on)),
      ),
    );
  const parentOf = new Map(parents.map((r) => [r.childId, r.parentId]));
  const names = await db
    .select({
      jurisdictionId: jurisdictionNames.jurisdictionId,
      locale: jurisdictionNames.locale,
      script: jurisdictionNames.script,
      name: jurisdictionNames.name,
      nameType: jurisdictionNames.nameType,
    })
    .from(jurisdictionNames)
    .where(
      and(
        inArray(jurisdictionNames.jurisdictionId, [...ids, ...parentOf.values()]),
        isNull(jurisdictionNames.supersededAt),
        or(isNull(jurisdictionNames.validFrom), lte(jurisdictionNames.validFrom, on)),
        or(isNull(jurisdictionNames.validTo), gt(jurisdictionNames.validTo, on)),
      ),
    );
  const namesOf = (id: string): ChainName[] =>
    names.filter((n) => n.jurisdictionId === id).map(({ jurisdictionId: _, ...name }) => name);

  for (const place of places) {
    const pack = config.packs.find((p) => p.key === place.countryPack);
    if (!pack || !place.slugPath || !place.canonicalPath) {
      continue;
    }
    const level = pack.levels.find((l) => l.key === place.levelKey);
    const parentId = parentOf.get(place.id);
    hits.set(place.id, {
      slugPath: place.slugPath,
      canonicalPath: place.canonicalPath,
      name: displayName(namesOf(place.id), locale, pack.defaultLocales),
      levelName: level ? localized(level.names, locale) : (place.levelKey ?? ""),
      packName: localized(pack.names, locale),
      parentName: parentId
        ? displayName(namesOf(parentId), locale, pack.defaultLocales) || null
        : null,
    });
  }
  return new Map(ids.flatMap((id) => (hits.has(id) ? [[id, hits.get(id)!] as const] : [])));
}

/**
 * A place inside another one the postcode also leads to, holding most of its
 * addresses, comes before that place: 8053 is Witikon (98.6 % of its
 * addresses) before it is the City of Zürich. Otherwise the order stands. Pure.
 */
export function specificFirst<
  T extends { slugPath: string; localities?: readonly { share: number | null }[] },
>(hits: readonly T[]): T[] {
  const most = (h: T) => Math.max(-1, ...(h.localities ?? []).map((l) => l.share ?? -1));
  const out = [...hits];
  // Most specific first: a deeper place is moved before every place it lies in.
  for (const hit of [...hits].sort((a, b) => b.slugPath.length - a.slugPath.length)) {
    if (most(hit) < 0.5) continue;
    const at = out.indexOf(hit);
    const ancestor = out.findIndex((o) => hit.slugPath.startsWith(`${o.slugPath}/`));
    if (ancestor >= 0 && ancestor < at) {
      out.splice(at, 1);
      out.splice(ancestor, 0, hit);
    }
  }
  return out;
}

/** A postcode of any pack that has postcodes, else a name. Empty for a blank query. */
export async function searchPlaces(
  db: Database,
  config: PlacesConfig,
  query: string,
  on: string,
  locale: string,
): Promise<PlaceSearch> {
  const q = query.trim();
  const postcodePacks = config.packs.filter(
    (p) => p.postcodePattern && new RegExp(`^(?:${p.postcodePattern})$`).test(q),
  );
  if (postcodePacks.length > 0) {
    const matches = (
      await Promise.all(postcodePacks.map((p) => resolvePostcode(db, p.key, q, on)))
    ).flat();
    const hits = await placeHits(
      db,
      config,
      matches.map((m) => m.jurisdictionId),
      on,
      locale,
    );
    return {
      kind: "postcode",
      hits: specificFirst(
        matches.flatMap((m) => {
          const hit = hits.get(m.jurisdictionId);
          return hit ? [{ ...hit, localities: m.localities }] : [];
        }),
      ),
    };
  }
  if (q.length < 2) {
    return { kind: "name", hits: [] };
  }
  const called = alsoCalled(q);
  const names = [...called, ...namesFor(q, await knownNames(db, config, on))];
  const rows = await db
    .selectDistinct({ id: jurisdictionNames.jurisdictionId, name: jurisdictionNames.name })
    .from(jurisdictionNames)
    .innerJoin(jurisdictions, eq(jurisdictions.id, jurisdictionNames.jurisdictionId))
    .where(
      and(
        // A name written since the names were last read is found by its text alone.
        names.length > 0 ? inArray(jurisdictionNames.name, names) : nameHolds(q),
        isNull(jurisdictionNames.supersededAt),
        eq(jurisdictions.origin, "state"),
        inArray(
          jurisdictions.countryPack,
          config.packs.map((p) => p.key),
        ),
        current(on),
      ),
    )
    .limit(NAMES_MATCHED * 2);
  const matched = new Map<string, string[]>();
  for (const row of rows) {
    // Found by what people call it: it matches what was typed, whatever its own name is.
    const found = called.includes(row.name) ? [row.name, q] : [row.name];
    matched.set(row.id, [...(matched.get(row.id) ?? []), ...found]);
  }
  const hits = await placeHits(db, config, [...matched.keys()], on, locale);
  // Ranked by the name the reader sees before the one that matched (a
  // district's short name may be its town's); equals stay alphabetical.
  const found = [...hits]
    .map(([id, hit]) => ({ hit, names: matched.get(id) ?? [] }))
    .sort((a, b) => a.hit.name.localeCompare(b.hit.name, locale, { numeric: true }));
  const ranked = rerank(
    found,
    {
      fields: [
        { name: "name", get: (f) => f.hit.name },
        { name: "matched", get: (f) => f.names },
      ],
    },
    q,
  );
  return {
    kind: "name",
    hits: ranked.slice(0, NAME_SEARCH_LIMIT).map(({ item }) => item.hit),
  };
}

/** Every current place of one level of a pack, by name. */
export async function placesAtLevel(
  db: Database,
  config: PlacesConfig,
  packKey: string,
  levelKey: string,
  on: string,
  locale: string,
): Promise<PlaceHit[]> {
  const rows = await db
    .select({ id: jurisdictions.id })
    .from(jurisdictions)
    .where(
      and(
        eq(jurisdictions.countryPack, packKey),
        eq(jurisdictions.levelKey, levelKey),
        eq(jurisdictions.origin, "state"),
        current(on),
      ),
    );
  const hits = await placeHits(
    db,
    config,
    rows.map((r) => r.id),
    on,
    locale,
  );
  return [...hits.values()].sort((a, b) => a.name.localeCompare(b.name, locale, { numeric: true }));
}

/** Each pack with how many current places it holds at each of its levels. */
export async function loadPackIndex(
  db: Database,
  config: PlacesConfig,
  on: string,
  locale: string,
): Promise<PackIndex[]> {
  const counts = await db
    .select({
      pack: jurisdictions.countryPack,
      level: jurisdictions.levelKey,
      places: count(),
    })
    .from(jurisdictions)
    .where(and(eq(jurisdictions.origin, "state"), current(on)))
    .groupBy(jurisdictions.countryPack, jurisdictions.levelKey);
  return config.packs.map((pack) => ({
    key: pack.key,
    name: localized(pack.names, locale),
    levels: pack.levels.map((level) => ({
      key: level.key,
      name: localized(level.names, locale),
      count: Number(counts.find((c) => c.pack === pack.key && c.level === level.key)?.places ?? 0),
    })),
  }));
}
