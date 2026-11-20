/**
 * Where the reader is, as a place in Solon's register, worked out on their own
 * device: the position finds the country among the world's outlines
 * (`@bitbaum/geo-kit`), then the place Solon draws there that holds it. Only
 * the country's code is ever asked of the server; the position is not sent.
 * Pure (no fetch, no DOM), so every step is tested without a browser.
 */
import { geoOrthographic } from "d3-geo";
import { pickAllAt, type MapFeature, type Pickable } from "@bitbaum/geo-kit/map";
import { COUNTRIES } from "@/lib/config/world/countries";
import { areaHolds, type AreaGeometry, type MapPlace } from "./map-view";

/** Longitude, latitude (WGS84). */
export type Position = readonly [number, number];
type Bounds = readonly [number, number, number, number];
export type Areas = ReadonlyMap<string, { geometry: AreaGeometry; bounds: Bounds }>;

const PREFIX = "countries:";
const byNumeric = new Map(COUNTRIES.flatMap((c) => (c.n3 ? [[c.n3, c.a2] as const] : [])));

/**
 * Every outline holding a position, topmost first. geo-kit 0.8 picks under a
 * pixel: a globe turned to face the position puts it at the centre pixel, so
 * the same picking answers. geo-kit's `pickAllAtPosition` (bitbaum/kits#3) does
 * this without a projection; use it once that version is on npm.
 */
export function outlinesAt<P>(
  index: readonly Pickable<P>[],
  [lon, lat]: Position,
): MapFeature<P>[] {
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90) return [];
  const facing = geoOrthographic().rotate([-lon, -lat]).translate([0, 0]).scale(100);
  return pickAllAt(index, facing, 0, 0);
}

function countryHolding(world: readonly Pickable[], position: Position): string | null {
  for (const feature of outlinesAt(world, position)) {
    const id = String(feature.id);
    if (!id.startsWith(PREFIX)) continue;
    const a2 = byNumeric.get(id.slice(PREFIX.length));
    if (a2) return a2;
  }
  return null;
}

/** How far to look for land when the outlines put a position at sea, in kilometres. */
const SHORE_KM = [2, 5, 10, 20] as const;
const BEARINGS = 12;

/**
 * The ISO 3166-1 alpha-2 code of the country whose outline holds the position.
 * The world's outlines are coarse at the coast (1:50m puts Monte Carlo in the
 * sea), so a position no outline holds takes the nearest country within 20 km,
 * looking outward ring by ring; beyond that it is at sea and the answer is null.
 */
export function countryAt(world: readonly Pickable[], position: Position): string | null {
  const held = countryHolding(world, position);
  if (held) return held;
  const [lon, lat] = position;
  for (const km of SHORE_KM) {
    const dLat = km / 111.32;
    const dLon = km / (111.32 * Math.max(0.01, Math.cos((lat * Math.PI) / 180)));
    for (let i = 0; i < BEARINGS; i++) {
      const a = (2 * Math.PI * i) / BEARINGS;
      const found = countryHolding(world, [lon + dLon * Math.sin(a), lat + dLat * Math.cos(a)]);
      if (found) return found;
    }
  }
  return null;
}

const inBounds = ([w, s, e, n]: Bounds, [x, y]: Position) => x >= w && x <= e && y >= s && y <= n;

/** The drawn place whose outline holds the position, or null outside them all. */
export function drawnPlaceAt(
  places: readonly MapPlace[],
  areas: Areas,
  position: Position,
): MapPlace | null {
  for (const place of places) {
    const area = areas.get(place.feature);
    if (area && inBounds(area.bounds, position) && areaHolds(area.geometry, position)) return place;
  }
  return null;
}

/** Great-circle distance in kilometres. */
export function kilometres([x1, y1]: Position, [x2, y2]: Position): number {
  const rad = Math.PI / 180;
  const dLat = (y2 - y1) * rad;
  const dLon = (x2 - x1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(y1 * rad) * Math.cos(y2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * The drawn places nearest the position, by the centre of their outline's box,
 * closest first, leaving out the ones already chosen.
 */
export function nearestPlaces(
  places: readonly MapPlace[],
  areas: Areas,
  position: Position,
  count: number,
  leaveOut: ReadonlySet<string> = new Set(),
): MapPlace[] {
  return places
    .flatMap((place) => {
      const area = areas.get(place.feature);
      if (!area || leaveOut.has(place.slugPath)) return [];
      const [w, s, e, n] = area.bounds;
      return [{ place, km: kilometres(position, [(w + e) / 2, (s + n) / 2]) }];
    })
    .sort((a, b) => a.km - b.km)
    .slice(0, count)
    .map((p) => p.place);
}

/**
 * The country the reader's languages name, as a guess before any location is
 * asked: `de-CH,de;q=0.9` names Switzerland. Languages are tried in the order
 * of their weight; a language with no region (`de`) names no country.
 */
export function regionFromLanguages(header: string | null | undefined): string | null {
  if (!header) return null;
  const tags = header
    .split(",")
    .map((part, i) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find(Boolean);
      return { tag: tag.trim(), q: q === undefined ? 1 : Number(q), i };
    })
    .filter((t) => t.tag && Number.isFinite(t.q) && t.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const { tag } of tags) {
    const region = tag
      .split("-")
      .slice(1)
      .find((sub) => /^[A-Za-z]{2}$/.test(sub));
    if (region && COUNTRIES.some((c) => c.a2 === region.toUpperCase())) return region.toUpperCase();
  }
  return null;
}
