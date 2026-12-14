"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { geoCentroid } from "d3-geo";
import type { Geometry } from "geojson";
import {
  cameraForBounds,
  type Camera,
  type MapController,
  type MapFeature,
  type MapLabel,
} from "@bitbaum/geo-kit/map";
import { Link, useRouter } from "@/i18n/navigation";
import { REGISTER_POLICY_DEFAULTS } from "@/lib/config/places/policies";
import {
  WORLD as WORLD_REGIONS,
  regionFeature,
  regionName,
  worldRegionByCode,
  type WorldRegion,
} from "@/lib/config/world";
import type { GlobePlace } from "@/lib/law/globe";
import type { AddressHit } from "@/lib/places/address-search";
import { compareHref, formatMoney } from "@/lib/places/compare-view";
import {
  areaBounds,
  areaHolds,
  type AreaGeometry,
  MAP_DATA_SHAPE,
  readMapData,
  type MapData,
  type MapPlace,
} from "@/lib/places/map-view";
import { loadDrawn, type Drawn } from "@/components/places/drawn";
import { useMapColours } from "@/components/places/map-colours";
import MapCard from "@/components/places/map-card";
import MapLegend from "@/components/places/map-legend";
import MapList from "@/components/places/map-list";
import MapSearch from "@/components/places/map-search";
import SourceList from "@/components/places/source-list";
import TaxSituation from "@/components/places/tax-situation";
import { useTaxLayer } from "@/components/places/tax-layer";
import type { MapValue } from "./metric-value";
import { packHref, placeHref, regionHref as entryHref } from "@/lib/places/place-href";
import { COUNTRIES } from "@/lib/config/world/countries";
import {
  BEYOND_UN,
  PLACE_KINDS,
  SELF_GOVERNING_POINTS,
  kindOf,
  type PlaceKind,
} from "@/lib/config/world/kinds";
import AtlasCanvas, { ATLAS_LIMITS, type PlaceName } from "./atlas-canvas";
import {
  WORLD,
  cameraOf,
  createDrill,
  type CountryDetail,
  type CountrySource,
  type DrillNode,
} from "./drill";
import GlobeLegend from "./globe-legend";
import { lawColour, lawLegend, type LegendItem } from "./law-scale";
import { atlasPalette, loadWorld, readAtlasTokens, type AtlasTokens } from "./world";
import {
  labelStyles,
  loadAdmin1,
  loadTowns,
  loadWorldIndex,
  loadWorldLabels,
  worldLabels,
  type WorldIndex,
  type WorldLabels,
} from "./world-labels";

/** Rest on Europe, where most of what Solon holds is; the whole Earth in view. */
const HOME: Camera = { center: [8, 40], k: 1 };
/** Roughly a street's width around an address, so the map zooms to it rather than the whole place. */
const ADDRESS_SPAN = 0.004;
/** A place with this many places inside or fewer lists them all, open; a larger one keeps the list closed. */
const PLACE_LIST_OPEN = 30;
/** A place with no outline, only a dot (South Ossetia), in the "beyond the UN" view. */
const BEYOND = "beyond:";
/** A drawn place painted under the places one level up, for the tax layer's colours. */
const UNDER = "u:";
/** The place open, painted under its children, so a county among its towns reads as one place. */
const HERE = "here:";

/** The statistics' layer: the world coloured by one measure, a country the deepest level. */
export interface MetricLayer {
  values: readonly MapValue[];
  /** What the colours mean: the lowest, the highest, none, and a sentence. */
  legend: { low: string; high: string; none: string; caption: string };
  label: string;
  /** The button that opens a country's series. */
  open: string;
  /**
   * Kinds instead of a range (allowed, with a permit, forbidden): each wears
   * the scale's colour at `at` (0 the lightest, 1 the darkest), and the legend
   * lists them. A value's `category` says which.
   */
  categories?: readonly { label: string; at: number }[];
}

interface AtlasProps {
  /**
   * `preview` is the globe alone, with what it is showing and its legend (the
   * home page, a statistic); `full` adds the panel beside it with the law,
   * places and tax of the country open (/places, /places/tax).
   */
  mode: "preview" | "full";
  /** The law key of the country open at first (`?in=`). */
  initial?: string | null;
  /**
   * What the colours say. `places` (the default): how much law Solon holds
   * there. `tax`: what tax would cost the reader in each place of a country.
   * `metric`: one statistic, by country.
   */
  layer?: "places" | "tax" | "metric";
  metric?: MetricLayer;
}

/** What is known inside one country opened: the drill's part, and what the panel shows. */
interface Loaded {
  detail: CountryDetail;
  data: MapData | null;
  drawn: Drawn | null;
  failed: boolean;
}

/** A town has no outline: its place in the tree is said by where it stands. */
const outlineOf = (n: DrillNode) => n.geometry as AreaGeometry | undefined;

/**
 * The globe: one for all of Solon. The world, every place shaded by how much
 * of its law Solon holds; a tap opens a place one level deeper (a country, its
 * states or cantons, the places Solon draws inside them, then their towns), and
 * Back goes up one. What is drawn and what a tap can reach follow the place
 * chosen (`drill.ts`), never the zoom. One colour scale, read out by the
 * legend under the globe, means the same on every level and every page.
 */
export default function Atlas({ mode, initial = null, layer = "places", metric }: AtlasProps) {
  const t = useTranslations("Atlas");
  const tg = useTranslations("Law.globe");
  const tm = useTranslations("Places.map");
  const tc = useTranslations("Places.compare");
  const tp = useTranslations("Places.profile.kicker");
  const locale = useLocale();
  const router = useRouter();
  const colours = useMapColours();
  const isMetric = layer === "metric";
  // What the world view shows: every place, or only those beyond the UN's member states.
  const [show, setShow] = useState<"all" | "beyond">("all");
  const [tokens, setTokens] = useState<AtlasTokens | null>(null);
  useEffect(() => {
    const read = () => setTokens(readAtlasTokens());
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // What Solon holds where.
  const [places, setPlaces] = useState<GlobePlace[]>([]);
  useEffect(() => {
    if (isMetric) return;
    const controller = new AbortController();
    fetch("/api/v1/law/globe", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { places: [] }))
      .then((body: { places: GlobePlace[] }) => setPlaces(body.places))
      .catch(() => undefined);
    return () => controller.abort();
  }, [isMetric]);
  const regionNames = useMemo(() => new Intl.DisplayNames([locale], { type: "region" }), [locale]);
  const named = useMemo(
    () =>
      places.map((p) => ({
        ...p,
        name: p.region ? (regionNames.of(p.region) ?? p.name) : p.name,
      })),
    [places, regionNames],
  );
  const byFeature = useMemo(() => new Map(named.map((p) => [p.feature, p])), [named]);
  // Every country and territory drawn on the globe, so one Solon holds nothing for still opens its page.
  const regionByFeature = useMemo(
    () =>
      new Map(
        WORLD_REGIONS.flatMap((r) => {
          const feature = regionFeature(r);
          return feature ? [[feature, r] as const] : [];
        }),
      ),
    [],
  );
  /** The page of a country Solon holds, by its law place: its pack's root, else where the world list has it. */
  const pageOf = useCallback((place: GlobePlace | null | undefined) => {
    if (!place) return null;
    if (place.pack) return packHref(place.pack);
    const region = place.region ? worldRegionByCode(place.region) : undefined;
    return region ? entryHref(region) : null;
  }, []);
  // A world region's page: its pack's root when Solon holds the country's places, else where the world list has it.
  const regionHref = useCallback(
    (region: WorldRegion) => {
      const held = region.code
        ? places.find((p) => p.region === region.code && p.pack)?.pack
        : undefined;
      return entryHref(region, held);
    },
    [places],
  );

  // The world's outlines.
  const [world, setWorld] = useState<MapFeature[] | null>(null);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadWorld().then(
      (f) => !cancelled && setWorld(f),
      () => !cancelled && setBroken(true),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // Names for the whole world and the index of each country's files, once the globe is on screen.
  const [labelData, setLabelData] = useState<WorldLabels | null>(null);
  const [worldIndex, setWorldIndex] = useState<WorldIndex | null>(null);
  useEffect(() => {
    if (!world) return;
    loadWorldLabels().then(setLabelData, () => undefined);
    loadWorldIndex().then(setWorldIndex, () => undefined);
  }, [world]);
  const [radius, setRadius] = useState(280);
  const onCamera = useCallback(
    (_camera: Camera, r: number) => setRadius(Math.round(r / 20) * 20),
    [],
  );
  const featureOfA2 = useMemo(
    () =>
      new Map(
        COUNTRIES.flatMap((c) => (c.n3 ? [[c.a2, `countries:${c.n3}` as string] as const] : [])),
      ),
    [],
  );
  const a2OfFeature = useMemo(
    () => new Map([...featureOfA2].map(([a2, f]) => [f, a2])),
    [featureOfA2],
  );
  const regionByCode = useMemo(
    () => new Map((labelData?.regions ?? []).map((r) => [r.code, r])),
    [labelData],
  );
  const metricByFeature = useMemo(
    () => new Map((metric?.values ?? []).map((v) => [v.feature, v])),
    [metric],
  );

  // Every country on the globe, as the drill's world level.
  const countries = useMemo<CountrySource[]>(
    () =>
      (world ?? []).map((f) => {
        const place = byFeature.get(f.id);
        const region = regionByFeature.get(f.id);
        const a2 = a2OfFeature.get(f.id) ?? null;
        let name = place?.name ?? (region ? regionName(region, locale) : "");
        if (!name && a2) {
          try {
            name = regionNames.of(a2) ?? a2;
          } catch {
            name = a2;
          }
        }
        return {
          id: f.id,
          name: isMetric ? (metricByFeature.get(f.id)?.name ?? name) : name,
          a2,
          href: pageOf(place) ?? (region ? regionHref(region) : null),
          law: place?.acts ?? 0,
          geometry: f.geometry,
        };
      }),
    [
      world,
      byFeature,
      regionByFeature,
      a2OfFeature,
      locale,
      regionNames,
      pageOf,
      regionHref,
      isMetric,
      metricByFeature,
    ],
  );

  const [loaded, setLoaded] = useState<ReadonlyMap<string, Loaded>>(new Map());
  const drill = useMemo(
    () => createDrill({ countries, detail: (id) => loaded.get(id)?.detail ?? null }),
    [countries, loaded],
  );

  // The place open: the reader's last choice, or, until they make one, the country the address asks for.
  const [chosen, setChosen] = useState<string | null>(null);
  const askedFor = initial ? (named.find((p) => p.key === initial)?.feature ?? null) : null;
  // What the globe draws for the place open, worked out once per choice and per load.
  const level = useMemo(() => {
    const wanted = chosen ?? askedFor ?? WORLD;
    const node = drill.node(wanted) ?? drill.node(WORLD)!;
    const country = node.country ? drill.node(node.country) : null;
    const countryLoaded = node.country ? (loaded.get(node.country) ?? null) : null;
    // The statistics stop at a country; everything else goes on down to a town.
    const below = !isMetric || node.kind === "world" ? drill.children(node.id) : [];
    const loading = !isMetric && node.kind === "country" && !countryLoaded && below.length === 0;
    // The place whose children are drawn: the one chosen, or, for a place with nothing inside (a
    // town, a county with no towns), its parent, with the chosen one marked among its siblings.
    const display =
      node.id === WORLD || below.length > 0 || loading
        ? node
        : (drill.node(node.parent ?? WORLD) ?? node);
    return {
      node,
      parent: node.parent ? drill.node(node.parent) : null,
      country,
      countryLoaded,
      below,
      loading,
      display,
      shown: display.id === node.id ? below : drill.children(display.id),
      marked: display.id === node.id ? null : node.id,
      countries: drill.children(WORLD),
    };
  }, [drill, chosen, askedFor, isMetric, loaded]);
  const {
    node: focusNode,
    country: countryNode,
    countryLoaded,
    below: focusChildren,
    loading: loadingFocus,
    display,
    shown,
    marked,
  } = level;
  const focus = focusNode.id;
  const worldCountries = level.countries;
  const countryId = countryNode?.id ?? null;
  const country = countryId ? (byFeature.get(countryId) ?? null) : null;
  const data = countryLoaded?.data ?? null;
  const drawn = countryLoaded?.drawn ?? null;

  // Open a country's insides the first time it is chosen.
  const asked = useRef(new Set<string>());
  useEffect(() => {
    if (isMetric || !countryId || !worldIndex || asked.current.has(countryId)) return;
    asked.current.add(countryId);
    const a2 = a2OfFeature.get(countryId);
    const place = byFeature.get(countryId);
    const pack = place?.pack && place.drawn ? place.pack : null;
    const placesOf = async (): Promise<{ data: MapData; drawn: Drawn | null } | null> => {
      if (!pack) return null;
      const res = await fetch(
        `/api/v1/places/map?${new URLSearchParams({ pack, locale, shape: MAP_DATA_SHAPE })}`,
      );
      if (!res.ok) throw new Error(`map data: ${res.status}`);
      const mapData = readMapData((await res.json()) as MapData);
      // The boundary file can fail where the map data did not: the places' pages are still known.
      const drawn = await loadDrawn(mapData, new AbortController().signal).catch(() => null);
      return { data: mapData, drawn };
    };
    // A country left before it loads still loads: a reader coming back finds it ready.
    void Promise.all([
      a2 ? loadAdmin1(a2, worldIndex).catch(() => []) : Promise.resolve([]),
      a2 ? loadTowns(a2, worldIndex).catch(() => []) : Promise.resolve([]),
      placesOf().then(
        (p) => ({ p, failed: Boolean(p && !p.drawn) }),
        () => ({ p: null, failed: Boolean(pack) }),
      ),
    ]).then(([admin1, towns, { p, failed }]) => {
      const drawn = p?.drawn ?? null;
      const detail: CountryDetail = {
        admin1: admin1.map((f) => {
          const code = f.id.slice(f.id.indexOf(":") + 1);
          const label = regionByCode.get(code);
          return { code, name: label?.names[locale] ?? label?.name ?? code, geometry: f.geometry };
        }),
        places:
          p && drawn
            ? { data: p.data, areas: drawn.areas, merge: drawn.merge, href: placeHref }
            : null,
        regions: (p?.data.regions ?? []).map((r) => ({
          code: r.code,
          name: r.name,
          law: r.law,
          href: placeHref(r.canonicalPath),
        })),
        towns,
      };
      setLoaded((was) =>
        new Map(was).set(countryId, {
          detail,
          data: p && drawn ? p.data : null,
          drawn,
          failed,
        }),
      );
    });
  }, [isMetric, countryId, worldIndex, a2OfFeature, byFeature, locale, regionByCode]);

  const map = useRef<MapController | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const onMap = useCallback((controller: MapController | null) => {
    map.current = controller;
    setMapReady(Boolean(controller));
  }, []);
  // The camera follows the place drawn, once per place: what lands inside it later moves nothing.
  const nextCamera = useRef<Camera | null>(null);
  const framed = useRef<string>(WORLD);
  useEffect(() => {
    if (!mapReady || !map.current || framed.current === display.id) return;
    framed.current = display.id;
    const camera = nextCamera.current ?? cameraOf(display, ATLAS_LIMITS, HOME);
    nextCamera.current = null;
    if (camera) map.current.flyTo(camera);
  }, [mapReady, display]);

  const [notice, setNotice] = useState<string | null>(null);
  const [view, setView] = useState<"map" | "list">("map");
  const goTo = useCallback((id: string) => {
    setNotice(null);
    setChosen(id);
  }, []);
  const back = () => goTo(focusNode.parent ?? WORLD);

  // Keep the address in step, so a view can be shared: /places?in=ch.
  useEffect(() => {
    if (mode !== "full") return;
    const url = new URL(window.location.href);
    if (country) url.searchParams.set("in", country.key);
    else url.searchParams.delete("in");
    window.history.replaceState(window.history.state, "", url);
  }, [mode, country]);

  const placeByFeature = useMemo(
    () => new Map((data?.places ?? []).map((p) => [p.feature, p])),
    [data],
  );
  /** Which of the places shown holds the drawn place `feature` (a county's state, on the tax layer). */
  const shownHolding = (feature: string): string | null => {
    const place = placeByFeature.get(feature);
    if (!place) return null;
    return (
      shown.find((n) => {
        if (n.feature) return n.feature === feature;
        return n.id.startsWith("p:") && place.slugPath.startsWith(`${n.id.slice(2)}/`);
      })?.id ?? null
    );
  };

  const onSelect = (id: string | null) => {
    if (!id) return;
    if (id.startsWith(BEYOND)) {
      const region = WORLD_REGIONS.find((r) => `${BEYOND}${r.slug}` === id);
      if (region) router.push(regionHref(region));
      return;
    }
    const hit = id.startsWith(UNDER) ? shownHolding(id.slice(UNDER.length)) : id;
    const next = drill.tap(display.id, hit);
    if (next) goTo(next);
  };

  const tax = useTaxLayer(layer === "tax" ? data : null, colours);
  const beyond = mode === "full" && layer === "places" && show === "beyond" && focus === WORLD;

  /**
   * A place's colour for the layer shown. Every place that can be tapped wears
   * a colour from the legend, "none yet" included; the land round them, which
   * cannot, is the page's plain surface, so what can be chosen stands out.
   */
  const fillOf = useCallback(
    (n: DrillNode): string | undefined => {
      if (!colours) return undefined;
      if (isMetric) {
        const values = metric?.values ?? [];
        const v = metricByFeature.get(n.id);
        if (!v || values.length === 0) return colours.noData;
        const kind = v.category === undefined ? undefined : metric?.categories?.[v.category];
        if (metric?.categories)
          return kind
            ? colours.scale[Math.round(kind.at * (colours.scale.length - 1))]
            : colours.noData;
        const lo = Math.min(...values.map((x) => x.value));
        const hi = Math.max(...values.map((x) => x.value));
        const last = colours.scale.length - 1;
        return colours.scale[hi === lo ? last : Math.round(((v.value - lo) / (hi - lo)) * last)];
      }
      // On the tax layer a country's places carry the colour, painted under their outlines.
      if (layer === "tax" && n.kind !== "country") return "transparent";
      return lawColour(n.law, colours);
    },
    [colours, isMetric, metric, metricByFeature, layer],
  );

  const shapes = useMemo<MapFeature[]>(() => {
    const base = world ?? [];
    if (display.id === WORLD) return base;
    const out: MapFeature[] = [...base];
    if (display.geometry) {
      out.push({ id: HERE + display.id, geometry: display.geometry, properties: {}, layer: 1 });
    }
    if (layer === "tax" && drawn && data) {
      const prefix = display.id.startsWith("p:") ? `${display.id.slice(2)}/` : "";
      for (const p of data.places) {
        if (!p.slugPath.startsWith(prefix)) continue;
        const area = drawn.areas.get(p.feature);
        if (area) {
          out.push({
            id: UNDER + p.feature,
            geometry: area.geometry as Geometry,
            properties: {},
            layer: 2,
          });
        }
      }
    }
    for (const n of shown) {
      if (n.geometry) out.push({ id: n.id, geometry: n.geometry, properties: {}, layer: 3 });
    }
    return out;
  }, [world, display, shown, layer, drawn, data]);

  const fills = useMemo(() => {
    const out = new Map<string, string>();
    if (!colours) return out;
    if (beyond) {
      // Only the places beyond the UN's member states, in one shade: their kind is said in the list.
      for (const [feature, region] of regionByFeature) {
        if (BEYOND_UN.has(kindOf(region))) out.set(feature, colours.scale.at(-1)!);
      }
      return out;
    }
    const painted = display.id === WORLD ? worldCountries : shown;
    if (display.id !== WORLD) {
      const here = fillOf(display);
      if (here && here !== "transparent") out.set(HERE + display.id, here);
    }
    for (const n of painted) {
      const fill = fillOf(n);
      if (fill) out.set(n.id, fill);
    }
    if (layer === "tax") for (const [code, fill] of tax.fills) out.set(UNDER + code, fill);
    return out;
  }, [colours, beyond, regionByFeature, display, worldCountries, shown, fillOf, layer, tax.fills]);

  // A dot on each country Solon holds something for, so the small ones can be found; a town is a dot.
  const dots = useMemo(() => {
    if (beyond) {
      return new Map(
        WORLD_REGIONS.flatMap((r) => {
          const point = r.point ?? (regionFeature(r) ? undefined : SELF_GOVERNING_POINTS[r.slug]);
          return point && BEYOND_UN.has(kindOf(r)) ? [[`${BEYOND}${r.slug}`, point] as const] : [];
        }),
      );
    }
    if (display.id === WORLD) {
      return new Map(
        worldCountries.flatMap((n) =>
          n.geometry && (isMetric ? metricByFeature.has(n.id) : n.law > 0)
            ? [[n.id, geoCentroid(n.geometry as never) as [number, number]] as const]
            : [],
        ),
      );
    }
    return new Map(shown.flatMap((n) => (n.point ? [[n.id, n.point] as const] : [])));
  }, [beyond, display.id, worldCountries, shown, isMetric, metricByFeature]);

  // The names of the places shown, written inside each where it fits.
  const placeNames = useMemo(() => {
    const out = new Map<string, PlaceName>();
    if (display.id === WORLD) return out;
    for (const n of shown) {
      const outline = outlineOf(n);
      if (!outline) continue;
      out.set(n.id, {
        text: n.name,
        point: geoCentroid(outline as never) as [number, number],
        bounds: areaBounds(outline),
      });
    }
    return out;
  }, [display.id, shown]);

  // The world's names (countries, and its great towns until a place below a country is open), and the towns shown.
  const { labels, labelAt } = useMemo(() => {
    const at = new Map<string, [number, number]>();
    if (!labelData) return { labels: [] as MapLabel[], labelAt: at };
    const deep = display.kind !== "world" && display.kind !== "country";
    const openA2 = display.country ? a2OfFeature.get(display.country) : undefined;
    const out = worldLabels(labelData, locale, radius).filter(
      (l) =>
        !l.id.startsWith("r:") &&
        !(deep && l.id.startsWith("t:")) &&
        // The open country is named in the bar above; its places carry the names on it.
        l.id !== `c:${openA2}`,
    );
    for (const l of out) at.set(l.id, l.at);
    for (const n of shown) {
      if (!n.point) continue;
      out.push({
        id: n.id,
        text: n.name,
        at: n.point,
        rank: 30 - Math.log10(Math.max(n.population ?? 1, 1)),
        kind: "town",
      });
      at.set(n.id, n.point);
    }
    return { labels: out, labelAt: at };
  }, [labelData, locale, radius, display.kind, display.country, a2OfFeature, shown]);
  /**
   * A name tapped on the map chooses the place it names when that place is one
   * level down, else the place it stands in: "United States" written across the
   * open country chooses the state under it, as a tap beside the name would.
   */
  const onSelectLabel = (id: string) => {
    if (shown.some((n) => n.id === id)) return onSelect(id);
    const at = labelAt.get(id);
    if (!at) return;
    const holder = shown.find((n) => {
      const outline = outlineOf(n);
      return outline && areaHolds(outline, at);
    });
    if (holder) onSelect(holder.id);
  };
  const styles = useMemo(
    () =>
      tokens
        ? labelStyles({
            text: tokens.text,
            muted: tokens.muted,
            faint: tokens.faint,
            halo: tokens.land,
            font: tokens.font,
          })
        : null,
    [tokens],
  );
  const palette = useMemo(() => {
    if (!colours || !tokens) return null;
    return atlasPalette(colours, tokens);
  }, [colours, tokens]);
  // The place open, outlined round its places, so they are seen as its parts.
  const contextOutlines = useMemo(
    () => (display.id !== WORLD && display.geometry ? [display.geometry] : []),
    [display],
  );

  const describe = (id: string): string => {
    if (id.startsWith(UNDER)) {
      return layer === "tax" ? tax.describe(id.slice(UNDER.length), tm("notYet")) : "";
    }
    const n = drill.node(id);
    if (!n) return "";
    if (isMetric) {
      const v = metricByFeature.get(id);
      return v ? `${v.name}: ${v.text}` : n.name;
    }
    return n.law > 0 ? tg("held", { name: n.name, count: n.law }) : n.name;
  };

  const ready = colours && tokens && palette && world && !broken;
  const canvas = ready ? (
    <AtlasCanvas
      shapes={shapes}
      fills={fills}
      palette={palette}
      dots={dots}
      dotColour={tokens.text}
      names={placeNames}
      nameColour={tokens.text}
      nameHalo={tokens.land}
      selected={marked}
      context={contextOutlines}
      onMap={onMap}
      home={HOME}
      spin={focus === WORLD}
      onSelect={onSelect}
      labels={labels}
      labelStyles={styles}
      onSelectLabel={onSelectLabel}
      onCamera={onCamera}
      describe={describe}
      label={
        isMetric
          ? (metric?.label ?? tg("label"))
          : focus === WORLD
            ? tg("label")
            : t("mapLabelCountry", { country: focusNode.name })
      }
      zoomIn={tg("zoomIn")}
      zoomOut={tg("zoomOut")}
      home_={tg("home")}
      onError={() => setBroken(true)}
    />
  ) : (
    <div role="status" className="flex h-full items-center justify-center text-fg-secondary">
      {broken ? t("unavailable") : tm("loading")}
    </div>
  );

  // What the colours say, under the globe on every page; the tax layer's own key says it inside a country.
  const legend: { title: string; items: LegendItem[] } | null = !colours
    ? null
    : isMetric && metric
      ? {
          title: metric.legend.caption,
          items: [
            ...(metric.categories
              ? metric.categories.map((c) => ({
                  colour: colours.scale[Math.round(c.at * (colours.scale.length - 1))]!,
                  label: c.label,
                }))
              : [
                  { colour: colours.scale[0]!, label: metric.legend.low },
                  { colour: colours.scale.at(-1)!, label: metric.legend.high },
                ]),
            { colour: colours.noData, label: metric.legend.none },
          ],
        }
      : beyond
        ? {
            title: t("showLabel"),
            items: [{ colour: colours.scale.at(-1)!, label: t("showBeyond") }],
          }
        : layer === "tax" && focus !== WORLD
          ? null
          : {
              title: t("legendTitle"),
              items: lawLegend(
                colours,
                (from, to) =>
                  to === null ? t("legendFrom", { from }) : t("legendRange", { from, to }),
                t("legendNone"),
              ),
            };

  // The tax card for a drawn place chosen on the tax layer.
  const selectedRow =
    layer === "tax" && focusNode.feature ? tax.byFeature.get(focusNode.feature) : undefined;
  const selectedTotal =
    selectedRow?.estimate.kind === "estimate" ? selectedRow.estimate.estimate.total : null;
  const rank =
    selectedTotal === null
      ? null
      : {
          rank: tax.totals.filter((total) => total < selectedTotal - 0.5).length + 1,
          count: tax.totals.length,
        };
  const [tray, setTray] = useState<MapPlace[]>([]);
  const limit = REGISTER_POLICY_DEFAULTS.compareLimit;
  const toggleCompare = (place: MapPlace) =>
    setTray((current) =>
      current.some((p) => p.slugPath === place.slugPath)
        ? current.filter((p) => p.slugPath !== place.slugPath)
        : current.length < limit
          ? [...current, place]
          : current,
    );

  /** Open a drawn place found by name or address: every level above it opens on the way. */
  const reach = (place: MapPlace) => {
    if (!countryId) return null;
    const parts = place.slugPath.split("/");
    let at = countryId;
    for (let n = 2; n <= parts.length; n++) {
      const id = `p:${parts.slice(0, n).join("/")}`;
      if (drill.children(at).some((c) => c.id === id)) at = id;
    }
    return at;
  };
  const showPlace = (place: MapPlace) => {
    setView("map");
    const id = reach(place);
    if (id) goTo(id);
  };
  const showAddress = (hit: AddressHit) => {
    const [x, y] = hit.position;
    const holder = [...(drawn?.areas ?? [])].find(
      ([, area]) =>
        x >= area.bounds[0] &&
        x <= area.bounds[2] &&
        y >= area.bounds[1] &&
        y <= area.bounds[3] &&
        areaHolds(area.geometry, hit.position),
    );
    const place = holder ? placeByFeature.get(holder[0]) : undefined;
    if (!place) {
      setNotice(tm("addressOutside", { address: hit.label }));
      return;
    }
    // The address, not the whole place, is what was asked for: the one choice that frames closer.
    nextCamera.current = cameraForBounds(
      [x - ADDRESS_SPAN, y - ADDRESS_SPAN, x + ADDRESS_SPAN, y + ADDRESS_SPAN],
      ATLAS_LIMITS,
      0.6,
    );
    framed.current = "";
    showPlace(place);
  };

  // What the globe is showing, over it: where you are, the way back, and the place's page.
  const parentNode = level.parent;
  const parentName = parentNode && parentNode.id !== WORLD ? parentNode.name : t("world");
  const metricValue = isMetric ? metricByFeature.get(focus) : undefined;
  const hint =
    focus === WORLD
      ? t("tapCountry")
      : loadingFocus
        ? t("loadingInside", { place: focusNode.name })
        : focusChildren.length > 0
          ? t("tapInside", { place: focusNode.name })
          : null;
  const bar = (
    <div className="space-y-2" aria-live="polite" data-testid="globe-bar">
      <div className="flex min-h-11 items-center gap-2">
        {focus !== WORLD && (
          <button
            type="button"
            onClick={back}
            data-testid="globe-back"
            className="btn-secondary min-h-11 min-w-11 shrink-0 px-3"
            aria-label={t("back", { place: parentName })}
          >
            <span aria-hidden>←</span>
            <span aria-hidden className="ml-1 hidden max-w-40 truncate sm:inline">
              {parentName}
            </span>
          </button>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-fg-primary" data-testid="globe-place">
            {focus === WORLD ? t("world") : focusNode.name}
          </p>
          {hint && <p className="text-xs text-fg-tertiary">{hint}</p>}
        </div>
      </div>
      {focusNode.kind === "town" && (
        <p className="text-sm text-fg-secondary">
          {focusNode.population ? `${t("population", { count: focusNode.population })} · ` : ""}
          {t("notHeld", { place: focusNode.name })}
        </p>
      )}
      {metricValue ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="mb-0 text-fg-primary">
            <span className="font-semibold">{metricValue.name}</span>: {metricValue.text}
            {metricValue.year !== undefined && (
              <span className="text-fg-tertiary"> ({metricValue.year})</span>
            )}
          </p>
          <button
            type="button"
            className="btn-secondary min-h-11"
            onClick={() => router.push(metricValue.href)}
          >
            {metric?.open}
          </button>
        </div>
      ) : (
        !isMetric &&
        focusNode.href && (
          <Link
            href={focusNode.href}
            data-testid="globe-profile"
            className="btn-primary min-h-11 w-full justify-center sm:w-auto"
          >
            {tm("openPlace", { place: focusNode.name })}
          </Link>
        )
      )}
    </div>
  );
  const legendBlock = legend && <GlobeLegend title={legend.title} items={legend.items} />;

  if (mode === "preview") {
    return (
      <figure className="w-full space-y-3">
        {bar}
        <div className="relative aspect-square w-full overflow-hidden rounded-surface border border-default bg-surface-raised sm:aspect-[4/3]">
          {canvas}
        </div>
        {legendBlock}
        <figcaption className="text-xs text-fg-tertiary">{tg("credit")}</figcaption>
      </figure>
    );
  }

  const beyondPlaces = new Map<PlaceKind, WorldRegion[]>();
  for (const r of WORLD_REGIONS) {
    const kind = kindOf(r);
    if (BEYOND_UN.has(kind)) beyondPlaces.set(kind, [...(beyondPlaces.get(kind) ?? []), r]);
  }
  for (const list of beyondPlaces.values()) {
    list.sort((a, b) => regionName(a, locale).localeCompare(regionName(b, locale), locale));
  }
  const held = named
    .filter((p) => (layer === "tax" ? p.drawn : p.acts > 0 || p.pack))
    .sort((a, b) => b.own - a.own || b.acts - a.acts);
  const loading = Boolean(countryId && country?.pack && country.drawn && !countryLoaded);
  const failed = Boolean(countryLoaded?.failed);
  const caption =
    data && tax.taxPack && tax.money
      ? tax.example
        ? tm("legendExample", {
            amount: formatMoney(tax.taxPack.exampleBase!, tax.money),
            year: data.period.slice(0, 4),
          })
        : data.earlierYear
          ? tm("legendEarlier", { year: data.period.slice(0, 4) })
          : tm("legend", { year: data.period.slice(0, 4) })
      : "";
  const sourceList = data && data.sources.length > 0 && (
    <details className="rounded-surface border border-default bg-surface-base p-5 text-sm">
      <summary className="cursor-pointer font-semibold text-fg-primary">
        {t("sources", { count: data.sources.length })}
      </summary>
      <div className="mt-4">
        <SourceList sources={data.sources} t={tp} />
      </div>
    </details>
  );
  // Everything one level down, as a list too: the same choices as the map, by keyboard or by name.
  const inside = focusChildren.length > 0 && focus !== WORLD && (
    <details
      open={focusChildren.length <= PLACE_LIST_OPEN}
      className="rounded-surface border border-default bg-surface-base text-sm"
    >
      <summary className="min-h-11 cursor-pointer px-5 py-3 font-semibold text-fg-primary">
        {t("inside", { place: focusNode.name, count: focusChildren.length })}
      </summary>
      <ul className="divide-y divide-default border-t border-default">
        {[...focusChildren]
          .sort((a, b) => a.name.localeCompare(b.name, locale))
          .map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => goTo(n.id)}
                className="flex min-h-11 w-full items-center justify-between gap-3 px-5 py-3 text-left text-fg-primary hover:bg-surface-raised"
              >
                <span>{n.name}</span>
                {n.law > 0 && (
                  <span className="text-xs text-fg-tertiary">
                    {t("lawCount", { count: n.law })}
                  </span>
                )}
              </button>
            </li>
          ))}
      </ul>
    </details>
  );

  const head = countryNode ? (
    <div className="space-y-4">
      <h2 className="headline text-2xl text-fg-primary">{countryNode.name}</h2>
      {layer === "places" && country && (
        <section className="space-y-2 rounded-surface border border-default bg-surface-base p-5">
          <h3 className="font-semibold text-fg-primary">{t("lawTitle")}</h3>
          {country.acts === 0 ? (
            <p className="text-sm text-fg-secondary">{t("lawNone", { country: country.name })}</p>
          ) : country.below > 0 ? (
            // The nation's count is the one its Law page shows; what lies below it is said apart.
            <>
              <p className="text-sm text-fg-secondary">{t("lawNation", { count: country.own })}</p>
              <p className="text-sm text-fg-secondary">{t("lawBelow", { count: country.below })}</p>
            </>
          ) : (
            <p className="text-sm text-fg-secondary">{t("lawHeld", { count: country.own })}</p>
          )}
          <Link
            href={`/law/place/${country.key}`}
            className="inline-block text-sm font-semibold text-fg-primary hover:underline"
          >
            {t("lawOpen")} →
          </Link>
        </section>
      )}
    </div>
  ) : (
    <>
      <div className="space-y-2">
        <h2 className="headline text-2xl text-fg-primary">
          {layer === "tax" ? t("taxWorldTitle") : t("worldTitle")}
        </h2>
        <p className="text-sm text-fg-secondary">
          {layer === "tax" ? t("taxWorldIntro") : beyond ? t("beyondIntro") : t("worldIntro")}
        </p>
      </div>
      {layer === "places" && (
        <div
          role="group"
          aria-label={t("showLabel")}
          className="inline-flex rounded-control border border-default p-1"
        >
          {(["all", "beyond"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={show === v}
              onClick={() => setShow(v)}
              className={`min-h-11 rounded-control px-4 text-sm font-semibold ${
                show === v ? "bg-accent text-on-accent" : "text-fg-primary hover:bg-surface-raised"
              }`}
            >
              {v === "all" ? t("showAll") : t("showBeyond")}
            </button>
          ))}
        </div>
      )}
    </>
  );

  const rest = countryNode ? (
    <>
      {inside}
      {layer === "places" ? (
        country?.pack && (
          <section className="space-y-2 rounded-surface border border-default bg-surface-base p-5">
            <h3 className="font-semibold text-fg-primary">{t("placesTitle")}</h3>
            <p className="text-sm text-fg-secondary">
              {loading
                ? tm("loading")
                : drawn && data
                  ? t("placesDrawn", { level: data.levelName })
                  : failed
                    ? tm("loadError")
                    : t("placesNotDrawn")}
            </p>
            {drawn && data?.taxPack && (
              <Link
                href={`/places/tax?in=${country.key}`}
                className="inline-block text-sm font-semibold text-fg-primary hover:underline"
              >
                {t("taxOpen", { country: country.name })} →
              </Link>
            )}
          </section>
        )
      ) : (
        <>
          {loading && <p className="text-sm text-fg-secondary">{tm("loading")}</p>}
          {!loading && !(drawn && tax.taxPack) && (
            <p className="text-sm text-fg-secondary">
              {t("taxNone", { country: countryNode.name })}
            </p>
          )}
          {drawn && tax.taxPack && tax.input && (
            <TaxSituation
              pack={tax.taxPack}
              input={tax.input}
              onChange={(patch) => tax.updateInput(tax.taxPack!.key, patch)}
              title={tc("yourSituation")}
              idPrefix="atlas"
              layout="narrow"
            />
          )}
          {drawn && tax.money && tax.totals.length > 0 && tax.totals[0] === tax.totals.at(-1) ? (
            <p className="text-sm text-fg-secondary">
              {t("taxSameEverywhere", { amount: formatMoney(tax.totals[0]!, tax.money) })}
            </p>
          ) : null}
          {drawn && tax.taxPack && (
            <p className="text-xs text-fg-tertiary">
              {tax.taxPack.excludes} {tc("disclaimer")} {tc("privacy")}
            </p>
          )}
        </>
      )}
      {sourceList}
    </>
  ) : beyond ? (
    <>
      {PLACE_KINDS.filter((k) => BEYOND_UN.has(k)).map((kind) => {
        const list = beyondPlaces.get(kind) ?? [];
        return list.length === 0 ? null : (
          <section key={kind} className="space-y-2">
            <h3 className="text-sm font-semibold text-fg-secondary">
              {tp(kind)} · {list.length}
            </h3>
            <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
              {list.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={regionHref(r)}
                    className="flex min-h-11 items-center justify-between gap-3 px-5 py-2 text-fg-primary hover:bg-surface-raised"
                  >
                    <span>{regionName(r, locale)}</span>
                    <span aria-hidden className="text-fg-tertiary">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  ) : (
    <>
      <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
        {held.map((p) => (
          <li key={p.key}>
            <button
              type="button"
              onClick={() => goTo(p.feature)}
              className="flex min-h-11 w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-surface-raised"
            >
              <span className="font-medium text-fg-primary">{p.name}</span>
              <span className="text-sm text-fg-tertiary">
                {p.own === 0 && p.below > 0
                  ? t("lawBelow", { count: p.below })
                  : t("lawCount", { count: p.own })}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {layer === "places" && (
        <Link
          href="/places/world"
          className="inline-block text-sm font-semibold text-fg-primary hover:underline"
        >
          {t("everyCountry")} →
        </Link>
      )}
    </>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        {/* First in the page, so a phone shows an open country's name and Law card
            before the map (#481); the grid places it beside the map on a wide screen. */}
        <div className="space-y-6 lg:col-start-2 lg:row-start-1" aria-live="polite">
          {head}
        </div>
        <div className="space-y-3 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {drawn && data && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <MapSearch data={data} onPlace={showPlace} onAddress={showAddress} />
              </div>
              {layer === "tax" && (
                <div
                  role="group"
                  aria-label={tm("viewLabel")}
                  className="inline-flex shrink-0 rounded-control border border-default p-1"
                >
                  {(["map", "list"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={view === v}
                      onClick={() => setView(v)}
                      className={`min-h-11 rounded-control px-4 text-sm font-semibold ${
                        view === v
                          ? "bg-accent text-on-accent"
                          : "text-fg-primary hover:bg-surface-raised"
                      }`}
                    >
                      {v === "map" ? tm("viewMap") : tm("viewList")}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {notice && (
            <p role="status" className="text-sm text-fg-secondary">
              {notice}
            </p>
          )}
          {bar}
          {layer === "tax" && view === "list" && drawn && data ? (
            <MapList rows={tax.rows} levelName={data.levelName} onShow={showPlace} />
          ) : (
            <div className="relative h-[60vh] min-h-80 overflow-hidden rounded-surface border border-default bg-surface-raised">
              {canvas}
            </div>
          )}
          {selectedRow && (
            <MapCard
              place={selectedRow.place}
              estimate={selectedRow.estimate}
              taxPack={tax.taxPack}
              rank={rank}
              aboveCheapest={
                selectedTotal === null || tax.totals.length === 0
                  ? null
                  : selectedTotal - tax.totals[0]!
              }
              example={tax.example}
              compare={{
                holds: tray.some((p) => p.slugPath === selectedRow.place.slugPath),
                full: tray.length >= limit,
                toggle: () => toggleCompare(selectedRow.place),
              }}
              onClose={back}
            />
          )}
          {legendBlock}
          {layer === "tax" &&
            drawn &&
            tax.taxPack &&
            colours &&
            tax.money &&
            tax.totals.length > 0 &&
            tax.totals[0] !== tax.totals.at(-1) && (
              <MapLegend
                breaks={tax.breaks}
                range={[tax.totals[0]!, tax.totals.at(-1)!]}
                colours={colours}
                money={tax.money}
                caption={caption}
              />
            )}
          <p className="text-xs text-fg-tertiary">{tg("credit")}</p>
        </div>

        <div className="space-y-6 lg:col-start-2 lg:row-start-2" aria-live="polite">
          {rest}
        </div>
      </div>

      {tray.length > 0 && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-surface border border-default bg-surface-overlay p-3">
          <p className="min-w-0 flex-1 text-sm text-fg-primary">
            {tm("trayLabel", { places: tray.map((p) => p.name).join(" · ") })}
          </p>
          <button type="button" onClick={() => setTray([])} className="btn-secondary min-h-11">
            {tm("trayClear")}
          </button>
          <Link href={compareHref(tray.map((p) => p.slugPath))} className="btn-primary min-h-11">
            {tm("trayCompare", { count: tray.length })}
          </Link>
        </div>
      )}
    </div>
  );
}
