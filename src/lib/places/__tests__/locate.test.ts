import type { Geometry } from "geojson";
import { describe, expect, it } from "vitest";
import { pickIndex, rewound, type MapFeature } from "@bitbaum/geo-kit/map";
import type { AreaGeometry, MapPlace } from "../map-view";
import {
  countryAt,
  drawnPlaceAt,
  kilometres,
  nearestPlaces,
  outlinesAt,
  regionFromLanguages,
} from "../locate";

const square = (w: number, s: number, size: number): AreaGeometry => ({
  type: "Polygon",
  coordinates: [
    [
      [w, s],
      [w + size, s],
      [w + size, s + size],
      [w, s + size],
      [w, s],
    ],
  ],
});
const feature = (id: string, w: number, s: number, size: number): MapFeature => ({
  id,
  properties: {},
  geometry: rewound(square(w, s, size) as Geometry),
});
const place = (slugPath: string, featureCode: string): MapPlace => ({
  feature: featureCode,
  slugPath,
  canonicalPath: slugPath,
  name: slugPath.split("/").at(-1)!,
  parentName: null,
  groups: [],
  law: 0,
});

describe("where the reader is, on their device", () => {
  // Switzerland is 756 and Liechtenstein 438 in ISO 3166-1 numeric, as Natural Earth keys them.
  const world = pickIndex([
    feature("countries:756", 6, 45.8, 4),
    feature("countries:438", 9.47, 47.05, 0.2),
  ]);

  it("finds the country whose outline holds the position, the smaller one over a larger it touches", () => {
    expect(countryAt(world, [8.54, 47.37])).toBe("CH");
    expect(countryAt(world, [9.52, 47.14])).toBe("LI");
    expect(countryAt(world, [-30, 40])).toBeNull();
  });

  it("returns every outline holding a position, the smaller first, on either side of the antimeridian", () => {
    const index = pickIndex([
      feature("big", 0, 0, 10),
      feature("small", 4, 4, 2),
      feature("strait", 178, -20, 4),
    ]);
    expect(outlinesAt(index, [5, 5]).map((f) => f.id)).toEqual(["small", "big"]);
    expect(outlinesAt(index, [1, 1]).map((f) => f.id)).toEqual(["big"]);
    expect(outlinesAt(index, [179, -18]).map((f) => f.id)).toEqual(["strait"]);
    expect(outlinesAt(index, [-120, 30])).toEqual([]);
    expect(outlinesAt(index, [5, 95])).toEqual([]);
  });

  it("takes the nearest country for a position its coarse outline leaves in the sea", () => {
    // Monaco is 492; a point 3 km off its edge, as 1:50m outlines put Monte Carlo's harbour.
    const coast = pickIndex([feature("countries:492", 7.4, 43.72, 0.03)]);
    expect(countryAt(coast, [7.45, 43.735])).toBe("MC");
    // Far out at sea it is nobody's.
    expect(countryAt(coast, [8.5, 43.0])).toBeNull();
  });

  it("finds the drawn place that holds it, and the nearest others", () => {
    const places = [
      place("ch/zh/zurich", "261"),
      place("ch/zh/kilchberg", "135"),
      place("ch/be/bern", "351"),
    ];
    const areas = new Map([
      ["261", { geometry: square(8.45, 47.32, 0.15), bounds: [8.45, 47.32, 8.6, 47.47] as const }],
      ["135", { geometry: square(8.52, 47.3, 0.02), bounds: [8.52, 47.3, 8.54, 47.32] as const }],
      ["351", { geometry: square(7.35, 46.9, 0.1), bounds: [7.35, 46.9, 7.45, 47.0] as const }],
    ]);
    expect(drawnPlaceAt(places, areas, [8.54, 47.37])?.slugPath).toBe("ch/zh/zurich");
    expect(drawnPlaceAt(places, areas, [6.1, 46.2])).toBeNull();
    expect(
      nearestPlaces(places, areas, [8.54, 47.37], 2, new Set(["ch/zh/zurich"])).map(
        (p) => p.slugPath,
      ),
    ).toEqual(["ch/zh/kilchberg", "ch/be/bern"]);
  });

  it("measures distance on the sphere", () => {
    // Zürich to Bern is about 95 km as the crow flies.
    expect(kilometres([8.5417, 47.3769], [7.4474, 46.948])).toBeGreaterThan(90);
    expect(kilometres([8.5417, 47.3769], [7.4474, 46.948])).toBeLessThan(100);
  });
});

describe("a first guess from the reader's languages", () => {
  it("takes the region of the most wanted language that names one", () => {
    expect(regionFromLanguages("de-CH,de;q=0.9,en;q=0.8")).toBe("CH");
    expect(regionFromLanguages("de,en-US;q=0.5,fr-CH;q=0.7")).toBe("CH");
    expect(regionFromLanguages("zh-Hant-TW")).toBe("TW");
    expect(regionFromLanguages("en-US;q=0, fr-MC")).toBe("MC");
  });

  it("guesses nothing from a language without a region, or a region that is not a country", () => {
    expect(regionFromLanguages("de")).toBeNull();
    expect(regionFromLanguages("es-419")).toBeNull();
    expect(regionFromLanguages("")).toBeNull();
    expect(regionFromLanguages(null)).toBeNull();
  });
});
