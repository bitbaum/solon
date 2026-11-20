/**
 * "Where I am", in the browser: the reader's position becomes the place that
 * holds it, using the world outlines the globe uses and the places Solon draws
 * in that country. The position never leaves the device; Solon is asked only
 * which of its places carries the country's code (src/lib/places/locate.ts).
 */
import { pickIndex, rewound, type Pickable } from "@bitbaum/geo-kit/map";
import { loadWorld } from "@/components/atlas/world";
import { loadDrawn } from "@/components/places/drawn";
import { countryAt, drawnPlaceAt, nearestPlaces, type Position } from "@/lib/places/locate";
import { MAP_DATA_SHAPE, readMapData, type MapData } from "@/lib/places/map-view";

export interface Here {
  slugPath: string;
  /** Places Solon draws near the reader, closest first; empty where it draws none. */
  nearby: { slugPath: string; name: string }[];
}

let world: Promise<Pickable[]> | null = null;
const worldIndex = () =>
  (world ??= loadWorld().then((features) =>
    pickIndex(features.map((f) => ({ ...f, geometry: rewound(f.geometry) }))),
  ));

const NEARBY = 6;

export async function placeHere(position: Position, locale: string): Promise<Here | null> {
  const a2 = countryAt(await worldIndex(), position);
  if (!a2) return null;
  const res = await fetch(`/api/v1/places/by/iso_3166_1/${a2}`);
  if (!res.ok) return null;
  const country = (await res.json()) as { slugPath: string; pack: string | null };
  if (!country.pack) return { slugPath: country.slugPath, nearby: [] };
  try {
    const map = await fetch(
      `/api/v1/places/map?${new URLSearchParams({ pack: country.pack, locale, shape: MAP_DATA_SHAPE })}`,
    );
    if (!map.ok) return { slugPath: country.slugPath, nearby: [] };
    const data = readMapData((await map.json()) as MapData);
    const drawn = await loadDrawn(data, new AbortController().signal);
    const place = drawnPlaceAt(data.places, drawn.areas, position);
    const nearby = nearestPlaces(
      data.places,
      drawn.areas,
      position,
      NEARBY,
      new Set(place ? [place.slugPath] : []),
    ).map((p) => ({ slugPath: p.slugPath, name: p.name }));
    return { slugPath: place?.slugPath ?? country.slugPath, nearby };
  } catch {
    // The country's places could not be drawn: the country itself is still where the reader is.
    return { slugPath: country.slugPath, nearby: [] };
  }
}

/** The browser's position, or null when the reader says no or it cannot be read. */
export function readPosition(): Promise<Position | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve([p.coords.longitude, p.coords.latitude]),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

/** Whether the reader has already allowed location for this site, so it can be read without asking. */
export async function locationAllowed(): Promise<boolean> {
  try {
    const status = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
    return status?.state === "granted";
  } catch {
    return false;
  }
}
