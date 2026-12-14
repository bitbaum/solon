import { describe, expect, it } from "vitest";
import type { Geometry } from "geojson";
import type { MapData, MapPlace } from "@/lib/places/map-view";
import { createDrill, MOST_TOWNS, WORLD, type CountryDetail, type DrillSources } from "../drill";
import type { Town } from "../world-labels";

/** A box as an outline, wound as d3-geo wants a small polygon (clockwise on the sphere). */
const box = ([w, s, e, n]: [number, number, number, number]): Geometry => ({
  type: "Polygon",
  coordinates: [
    [
      [w, s],
      [w, n],
      [e, n],
      [e, s],
      [w, s],
    ],
  ],
});

const place = (feature: string, slugPath: string, name: string, law = 0): MapPlace => ({
  feature,
  slugPath,
  canonicalPath: slugPath.replace(/_/g, "-"),
  name,
  parentName: null,
  groups: [],
  law,
});

/**
 * Testland-shaped United States: Wyoming drawn as two counties, Texas only a
 * first-level subdivision; and a country Solon draws nothing in.
 */
const US_PLACES = [
  place("56001", "united_states/wyoming/albany-county", "Albany County", 3),
  place("56003", "united_states/wyoming/big-horn-county", "Big Horn County"),
];
const COUNTY_BOXES: Record<string, [number, number, number, number]> = {
  "56001": [-106, 41, -105, 42],
  "56003": [-108, 44, -107, 45],
};
const usData = {
  places: US_PLACES,
  above: [
    {
      slugPath: "united_states/wyoming",
      canonicalPath: "united-states/wyoming",
      name: "Wyoming",
      law: 745,
    },
  ],
  regions: [
    {
      code: "US-WY",
      slugPath: "united_states/wyoming",
      canonicalPath: "united-states/wyoming",
      name: "Wyoming",
      law: 745,
    },
    {
      code: "US-TX",
      slugPath: "united_states/texas",
      canonicalPath: "united-states/texas",
      name: "Texas",
      law: 0,
    },
  ],
} as unknown as MapData;

const towns: Town[] = [
  [-105.59, 41.31, "Laramie", 32_000, 1],
  [-105.9, 41.9, "Rock River", 1_200, 0],
  [-107.5, 44.5, "Greybull", 1_800, 0],
  [-97.74, 30.27, "Austin", 960_000, 1],
  [-99, 31, "Albany County", 5_000, 0],
];

const merged: string[][] = [];
const usDetail: CountryDetail = {
  admin1: [
    { code: "US-WY", name: "Wyoming", geometry: box([-111, 41, -104, 45]) },
    { code: "US-TX", name: "Texas", geometry: box([-106, 26, -94, 36]) },
  ],
  places: {
    data: usData,
    areas: new Map(
      Object.entries(COUNTY_BOXES).map(([k, b]) => [k, { geometry: box(b) as never }]),
    ),
    merge: (features) => {
      merged.push([...features]);
      return box([-111, 41, -104, 45]);
    },
    href: (path) => `/places/${path}`,
  },
  regions: usData.regions.map((r) => ({
    code: r.code,
    name: r.name,
    law: r.law,
    href: `/places/${r.canonicalPath}`,
  })),
  towns,
};

const elsewhereDetail: CountryDetail = {
  admin1: [{ code: "XL-01", name: "Upland", geometry: box([10, 50, 11, 51]) }],
  places: null,
  regions: [],
  towns: [[10.5, 50.5, "Hilltown", 4_000, 0]],
};

const sources = (loaded: Record<string, CountryDetail | null>): DrillSources => ({
  countries: [
    {
      id: "countries:840",
      name: "United States",
      a2: "US",
      href: "/places/united-states",
      law: 745,
      geometry: box([-125, 25, -66, 49]),
    },
    {
      id: "countries:999",
      name: "Elsewhere",
      a2: "XL",
      href: null,
      law: 0,
      geometry: box([9, 49, 12, 52]),
    },
  ],
  detail: (id) => loaded[id] ?? null,
});

const ids = (nodes: readonly { id: string }[]) => nodes.map((n) => n.id);

describe("the globe's levels", () => {
  const drill = createDrill(
    sources({ "countries:840": usDetail, "countries:999": elsewhereDetail }),
  );

  it("opens on the world, whose children are its countries", () => {
    expect(ids(drill.children(WORLD))).toEqual(["countries:840", "countries:999"]);
  });

  it("shows a country's first level, never its counties: Wyoming whole, Texas beside it", () => {
    const us = drill.children("countries:840");
    expect(ids(us)).toEqual(["p:united_states/wyoming", "a1:US-TX"]);
    const wyoming = us[0]!;
    expect(wyoming).toMatchObject({
      kind: "place",
      name: "Wyoming",
      law: 745,
      href: "/places/united-states/wyoming",
    });
    // Wyoming's outline is its counties as one, not the world file's second copy of it.
    expect(merged).toContainEqual(["56001", "56003"]);
    expect(us[1]).toMatchObject({
      kind: "region",
      name: "Texas",
      href: "/places/united-states/texas",
    });
  });

  it("answers a tap only with a child of the place open: one level at a time", () => {
    // In the United States, a tap that lands on a county is not a choice: Wyoming comes first.
    expect(drill.tap("countries:840", "p:united_states/wyoming/albany-county")).toBeNull();
    expect(drill.tap("countries:840", "p:united_states/wyoming")).toBe("p:united_states/wyoming");
    // Nor does a tap outside the place open reach anything.
    expect(drill.tap("p:united_states/wyoming", "countries:999")).toBeNull();
    expect(drill.tap("p:united_states/wyoming", null)).toBeNull();
  });

  it("walks world → United States → Wyoming → a county → a town, and back up the same way", () => {
    let focus = WORLD;
    for (const hit of [
      "countries:840",
      "p:united_states/wyoming",
      "p:united_states/wyoming/albany-county",
    ]) {
      const next = drill.tap(focus, hit);
      expect(next).toBe(hit);
      focus = next!;
    }
    const county = drill.children(focus);
    expect(county.map((t) => t.name)).toEqual(["Laramie", "Rock River"]);
    expect(county[0]).toMatchObject({ kind: "town", href: null, population: 32_000 });
    const town = drill.tap(focus, county[0]!.id)!;
    expect(drill.children(town)).toEqual([]);
    expect(drill.path(town)).toEqual([
      WORLD,
      "countries:840",
      "p:united_states/wyoming",
      "p:united_states/wyoming/albany-county",
      town,
    ]);
    // Back is the parent, one level each.
    expect(drill.node(town)!.parent).toBe("p:united_states/wyoming/albany-county");
    expect(drill.node("p:united_states/wyoming/albany-county")!.parent).toBe(
      "p:united_states/wyoming",
    );
    expect(drill.node("p:united_states/wyoming")!.parent).toBe("countries:840");
    expect(drill.node("countries:840")!.parent).toBe(WORLD);
  });

  it("keeps a drawn county's feature, which the tax layer colours by", () => {
    const counties = drill.children("p:united_states/wyoming");
    expect(counties.map((c) => c.feature)).toEqual(["56001", "56003"]);
    expect(counties[0]!.law).toBe(3);
  });

  it("opens a subdivision Solon draws nothing inside onto its towns", () => {
    expect(drill.children("a1:US-TX").map((t) => t.name)).toEqual(["Austin", "Albany County"]);
  });

  it("does the same in a country Solon draws nothing in", () => {
    expect(ids(drill.children("countries:999"))).toEqual(["a1:XL-01"]);
    expect(drill.children("a1:XL-01").map((t) => t.name)).toEqual(["Hilltown"]);
  });
});

describe("a country still loading", () => {
  it("has no children yet, and a tap inside it reaches nothing", () => {
    const drill = createDrill(sources({}));
    expect(drill.children("countries:840")).toEqual([]);
    expect(drill.tap("countries:840", "a1:US-TX")).toBeNull();
  });
});

describe("a country whose boundary file did not load", () => {
  // The map data answered, the outlines did not: nothing inside can be drawn,
  // but every first-level place still opens its page (Wyoming, 2026-12-14).
  const drill = createDrill(sources({ "countries:840": { ...usDetail, places: null } }));

  it("still gives each subdivision its page", () => {
    const us = drill.children("countries:840");
    expect(us.find((n) => n.name === "Wyoming")).toMatchObject({
      kind: "region",
      href: "/places/united-states/wyoming",
    });
    expect(us.find((n) => n.name === "Texas")).toMatchObject({
      href: "/places/united-states/texas",
    });
  });
});

describe("a pack with levels between (canton, district, commune)", () => {
  const ch = {
    places: [
      place("1", "ch/thurgau/munchwilen/aadorf", "Aadorf"),
      place("2", "ch/thurgau/munchwilen/wil", "Wil"),
      place("3", "ch/basel-stadt/basel", "Basel"),
    ],
    above: [
      { slugPath: "ch/thurgau", canonicalPath: "ch/thurgau", name: "Thurgau", law: 900 },
      {
        slugPath: "ch/thurgau/munchwilen",
        canonicalPath: "ch/thurgau/munchwilen",
        name: "Münchwilen",
        law: 0,
      },
      {
        slugPath: "ch/basel-stadt",
        canonicalPath: "ch/basel-stadt",
        name: "Basel-Stadt",
        law: 400,
      },
    ],
    regions: [],
  } as unknown as MapData;
  const drill = createDrill({
    countries: [
      {
        id: "countries:756",
        name: "Switzerland",
        a2: "CH",
        href: null,
        law: 1,
        geometry: box([6, 45, 11, 48]),
      },
    ],
    detail: () => ({
      admin1: [{ code: "CH-TG", name: "Thurgau", geometry: box([8.5, 47.3, 9.5, 47.7]) }],
      places: {
        data: ch,
        areas: new Map([
          ["1", { geometry: box([8.9, 47.4, 9.0, 47.5]) as never }],
          ["2", { geometry: box([9.0, 47.4, 9.1, 47.5]) as never }],
          ["3", { geometry: box([7.5, 47.5, 7.7, 47.6]) as never }],
        ]),
        merge: () => box([0, 0, 1, 1]),
        href: (p) => `/places/${p}`,
      },
      regions: [],
      towns: [],
    }),
  });

  it("goes canton, then district, then commune; a world subdivision already drawn is not repeated", () => {
    expect(drill.children("countries:756").map((n) => n.name)).toEqual(["Basel-Stadt", "Thurgau"]);
    expect(drill.children("p:ch/thurgau").map((n) => n.name)).toEqual(["Münchwilen"]);
    expect(drill.children("p:ch/thurgau/munchwilen").map((n) => n.name)).toEqual(["Aadorf", "Wil"]);
    expect(drill.children("p:ch/basel-stadt").map((n) => n.name)).toEqual(["Basel"]);
  });
});

describe("towns", () => {
  it("lists at most MOST_TOWNS, the largest first", () => {
    const many: Town[] = Array.from({ length: MOST_TOWNS + 20 }, (_, i) => [
      10.5,
      50.5,
      `T${i}`,
      i + 1000,
      0,
    ]);
    const drill = createDrill({
      ...sources({}),
      detail: () => ({ ...elsewhereDetail, towns: many }),
    });
    drill.children("countries:999");
    const list = drill.children("a1:XL-01");
    expect(list).toHaveLength(MOST_TOWNS);
    expect(list[0]!.population).toBe(MOST_TOWNS + 20 - 1 + 1000);
  });
});
