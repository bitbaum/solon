/**
 * The levels of the globe, and the one rule for moving between them: each tap
 * goes exactly one level deeper, and Back one level up. The world's children
 * are its countries; a country's are its first-level places (a US state, a
 * Swiss canton); then the places Solon draws, one level at a time (Wyoming's
 * counties; a canton's districts, then their communes); a place nothing is
 * drawn inside holds its towns, villages and cities (GeoNames), the last level.
 *
 * Which level is drawn and which places a tap can reach follow from the place
 * chosen, never from how far the camera is zoomed: the globe shows the
 * children of the place in focus, and only they answer a tap.
 *
 * Pure (no React, no canvas), so the whole walk from the world to a town is
 * tested without a browser. The tree is built lazily: a country's places are
 * asked for only when that country is opened.
 */
import { geoCentroid } from "d3-geo";
import type { Geometry } from "geojson";
import { cameraFor, type Camera } from "@bitbaum/geo-kit/map";
import { areaBounds, areaHolds, type AreaGeometry, type MapData } from "@/lib/places/map-view";
import type { Town } from "./world-labels";

/** The root: the whole Earth. */
export const WORLD = "world";
const PLACE = "p:";
const ADMIN1 = "a1:";
const TOWN = "g:";

/** A place with nothing drawn inside lists at most this many towns, the largest first. */
export const MOST_TOWNS = 60;

export type DrillKind = "world" | "country" | "region" | "place" | "town";
export type Bounds = [number, number, number, number];

export interface DrillNode {
  id: string;
  kind: DrillKind;
  name: string;
  parent: string | null;
  /** The country it lies in (its own id for a country); null for the world. */
  country: string | null;
  /** Its page on Solon; null where Solon has none (a town, a German Land). */
  href: string | null;
  /** Acts of law Solon holds there and within (`counts.ts`); what its colour says. */
  law: number;
  /** Its outline; a town has none. */
  geometry?: Geometry;
  /** A town's position. */
  point?: [number, number];
  population?: number;
  /** A drawn place's feature in its boundary file (the tax layer keys its colours by it). */
  feature?: string;
}

export interface CountrySource {
  /** Its outline's id on the world map: `countries:840`. */
  id: string;
  name: string;
  /** ISO 3166-1 alpha-2, where it has one, to load its subdivisions and towns. */
  a2: string | null;
  href: string | null;
  law: number;
  geometry: Geometry;
}

/** What is known inside one country, once loaded. */
export interface CountryDetail {
  /** Its first-level subdivisions (Natural Earth), by ISO 3166-2 code. */
  admin1: readonly { code: string; name: string; geometry: Geometry }[];
  /** The places Solon draws there, when it draws any, and their outlines. */
  places: {
    data: MapData;
    areas: ReadonlyMap<string, { geometry: AreaGeometry }>;
    /** The outline of several drawn places as one: a state from its counties. */
    merge: (features: readonly string[]) => Geometry;
    href: (canonicalPath: string) => string;
  } | null;
  /**
   * The pack's places with an ISO 3166-2 code, each with its page: from the
   * map data, so known even when the boundary file fails to load and nothing
   * inside can be drawn (Wyoming still opens its page).
   */
  regions: readonly { code: string; name: string; law: number; href: string }[];
  towns: readonly Town[];
}

export interface DrillSources {
  countries: readonly CountrySource[];
  /** Null while the country's places are loading (or for one never opened). */
  detail: (country: string) => CountryDetail | null;
}

export interface Drill {
  node(id: string): DrillNode | null;
  /** The places one level below; empty for a town, or while a country is loading. */
  children(id: string): readonly DrillNode[];
  /** The ids from the world down to this place, both included. */
  path(id: string): string[];
  /**
   * What a tap on the map at `hit` chooses while `focus` is open: the child of
   * the focus it is, or null. Nothing deeper, nothing outside.
   */
  tap(focus: string, hit: string | null): string | null;
}

const parentPath = (slugPath: string) => slugPath.slice(0, slugPath.lastIndexOf("/"));

export function createDrill(sources: DrillSources): Drill {
  const nodes = new Map<string, DrillNode>();
  const kids = new Map<string, DrillNode[]>();
  const add = (n: DrillNode) => {
    nodes.set(n.id, n);
    return n;
  };
  const world = add({
    id: WORLD,
    kind: "world",
    name: "",
    parent: null,
    country: null,
    href: null,
    law: 0,
  });
  for (const c of sources.countries) {
    add({
      id: c.id,
      kind: "country",
      name: c.name,
      parent: WORLD,
      country: c.id,
      href: c.href,
      law: c.law,
      geometry: c.geometry,
    });
  }
  kids.set(
    world.id,
    sources.countries.map((c) => nodes.get(c.id)!),
  );
  const a2Of = new Map(sources.countries.map((c) => [c.id, c.a2]));

  /** The towns inside an outline, largest first, not the place itself under its own name. */
  const townsIn = (parent: DrillNode, detail: CountryDetail): DrillNode[] => {
    const geometry = parent.geometry as AreaGeometry | undefined;
    const a2 = parent.country ? a2Of.get(parent.country) : null;
    if (!geometry || !a2) return [];
    const [w, s, e, n] = areaBounds(geometry);
    const name = parent.name.toLocaleLowerCase();
    return detail.towns
      .map((t, i) => ({ t, i }))
      .filter(
        ({ t: [x, y, townName] }) =>
          x >= w &&
          x <= e &&
          y >= s &&
          y <= n &&
          townName.toLocaleLowerCase() !== name &&
          areaHolds(geometry, [x, y]),
      )
      .sort((a, b) => b.t[3] - a.t[3])
      .slice(0, MOST_TOWNS)
      .map(({ t: [x, y, townName, population], i }) =>
        add({
          id: `${TOWN}${a2}:${i}`,
          kind: "town",
          name: townName,
          parent: parent.id,
          country: parent.country,
          href: null,
          law: 0,
          point: [x, y],
          population,
        }),
      );
  };

  /** A country's first level: the places Solon draws there, then the subdivisions it does not. */
  const countryChildren = (country: DrillNode, detail: CountryDetail): DrillNode[] => {
    const places = detail.places;
    const regions = new Map(detail.regions.map((r) => [r.code, r]));
    const regionNode = (a: CountryDetail["admin1"][number]) => {
      const region = regions.get(a.code);
      return add({
        id: `${ADMIN1}${a.code}`,
        kind: "region",
        name: region?.name ?? a.name,
        parent: country.id,
        country: country.id,
        href: region?.href ?? null,
        law: region?.law ?? 0,
        geometry: a.geometry,
      });
    };
    if (!places) {
      const regions = detail.admin1.map(regionNode);
      return regions.length > 0 ? regions : townsIn(country, detail);
    }
    const root = places.data.places[0]?.slugPath.split("/")[0] ?? "";
    const drawn = placeChildren(country.id, root, detail);
    // A subdivision none of whose places is drawn is still there to tap (Texas beside Wyoming).
    const points = places.data.places.flatMap((p) => {
      const area = places.areas.get(p.feature);
      return area ? [geoCentroid(area.geometry as never) as [number, number]] : [];
    });
    const rest = detail.admin1.filter(
      (a) => !points.some((pt) => areaHolds(a.geometry as AreaGeometry, pt)),
    );
    return [...drawn, ...rest.map(regionNode)];
  };

  /** The drawn places, and the places between, one level below `path`. */
  const placeChildren = (parent: string, path: string, detail: CountryDetail): DrillNode[] => {
    const places = detail.places!;
    const country = nodes.get(parent)?.country ?? parent;
    const leaves = places.data.places.filter((p) => parentPath(p.slugPath) === path);
    const between = places.data.above.filter((a) => parentPath(a.slugPath) === path);
    const under = (prefix: string) =>
      places.data.places.filter((p) => p.slugPath.startsWith(`${prefix}/`)).map((p) => p.feature);
    return [
      ...between.flatMap((a) => {
        const features = under(a.slugPath);
        if (features.length === 0) return [];
        return [
          add({
            id: `${PLACE}${a.slugPath}`,
            kind: "place",
            name: a.name,
            parent,
            country,
            href: places.href(a.canonicalPath),
            law: a.law,
            geometry: places.merge(features),
          }),
        ];
      }),
      ...leaves.flatMap((p) => {
        const area = places.areas.get(p.feature);
        return area
          ? [
              add({
                id: `${PLACE}${p.slugPath}`,
                kind: "place",
                name: p.name,
                parent,
                country,
                href: places.href(p.canonicalPath),
                law: p.law,
                geometry: area.geometry as Geometry,
                feature: p.feature,
              }),
            ]
          : [];
      }),
    ].sort((a, b) => a.name.localeCompare(b.name));
  };

  const children = (id: string): readonly DrillNode[] => {
    const known = kids.get(id);
    if (known) return known;
    const n = nodes.get(id);
    if (!n || n.kind === "town" || !n.country) return [];
    const detail = sources.detail(n.country);
    if (!detail) return [];
    let out: DrillNode[];
    if (n.kind === "country") out = countryChildren(n, detail);
    else if (n.kind === "place" && !n.feature)
      out = placeChildren(n.id, n.id.slice(PLACE.length), detail);
    else out = townsIn(n, detail);
    kids.set(id, out);
    return out;
  };

  return {
    node: (id) => nodes.get(id) ?? null,
    children,
    path(id) {
      const out: string[] = [];
      for (let n = nodes.get(id); n; n = n.parent ? nodes.get(n.parent) : undefined)
        out.unshift(n.id);
      return out;
    },
    tap(focus, hit) {
      if (!hit) return null;
      return children(focus).some((c) => c.id === hit) ? hit : null;
    },
  };
}

/** A country fills most of the map, however small (Liechtenstein stops short of one valley). */
export const COUNTRY_ZOOM = { fill: 0.85, most: 120 };
/** A place below a country fills most of it too, as close as a commune of a few streets needs. */
export const PLACE_ZOOM = { fill: 0.92, most: 3000 };

/**
 * The camera that faces a place: its own outline (its mainland, so the United
 * States is framed without Alaska), never a child's. The world rests at
 * `home`; a town is shown where its parent left the map, so it stays null.
 */
export function cameraOf(
  node: DrillNode,
  limits: Parameters<typeof cameraFor>[1],
  home: Camera,
): Camera | null {
  if (node.kind === "world") return home;
  if (!node.geometry) return null;
  return cameraFor(node.geometry, limits, node.kind === "country" ? COUNTRY_ZOOM : PLACE_ZOOM);
}
