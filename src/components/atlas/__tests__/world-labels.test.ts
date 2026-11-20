import { describe, expect, it } from "vitest";
import { worldLabels, zoomOfLevel, type WorldLabels } from "../world-labels";

describe("zoom levels", () => {
  it("turns a web-map level into the globe's zoom: double per level, the whole world at about 1", () => {
    expect(zoomOfLevel(1, 280) / zoomOfLevel(0, 280)).toBeCloseTo(2);
    expect(zoomOfLevel(2.8, 280)).toBeGreaterThan(0.8);
    expect(zoomOfLevel(2.8, 280)).toBeLessThan(1.2);
  });
});

describe("labels", () => {
  const ch = {
    a2: "CH",
    a3: "CHE",
    n3: "756",
    name: "Switzerland",
    at: [8.2, 46.8] as [number, number],
    rank: 4,
    z: 3,
  };
  const data: WorldLabels = {
    regions: [
      {
        a2: "CH",
        code: "CH-BE",
        at: [7.6, 46.8],
        rank: 2,
        z: 6,
        name: "Bern",
        names: { fr: "Berne" },
        type: "Canton",
      },
    ],
    towns: [{ at: [7.45, 46.95], name: "Bern", a2: "CH", rank: 1, z: 4, pop: 120_000, capital: 2 }],
  };

  it("names countries in the reader's language and regions where Natural Earth has it", () => {
    const fr = worldLabels(data, "fr", 280, new Set(), new Set(), [ch]);
    expect(fr.find((l) => l.id === "c:CH")?.text).toBe("Suisse");
    expect(fr.find((l) => l.id === "r:CH-BE")?.text).toBe("Berne");
    expect(
      worldLabels(data, "en", 280, new Set(), new Set(), [ch]).find((l) => l.id === "r:CH-BE")
        ?.text,
    ).toBe("Bern");
  });

  it("drops a country's regions when its own places are drawn, and the world's towns when its own are loaded", () => {
    const labels = worldLabels(data, "en", 280, new Set(["CH"]), new Set(["CH"]), [ch]);
    expect(labels.map((l) => l.id)).toEqual(["c:CH"]);
  });
});
