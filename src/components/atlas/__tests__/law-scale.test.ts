import { describe, expect, it } from "vitest";
import { LAW_CLASSES, lawClass, lawColour, lawLegend } from "../law-scale";

const colours = { scale: ["s1", "s2", "s3", "s4", "s5", "s6", "s7"], noData: "none" };

describe("the law scale", () => {
  it("puts acts in classes by order of magnitude, and none apart", () => {
    expect([0, 1, 9, 10, 99, 100, 999, 1_000, 9_999, 10_000, 26_232].map(lawClass)).toEqual([
      -1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4,
    ]);
  });

  it("spreads the classes over the whole token scale, lowest to highest", () => {
    expect(LAW_CLASSES.map((from) => lawColour(from, colours))).toEqual([
      "s1",
      "s3",
      "s4",
      "s6",
      "s7",
    ]);
    expect(lawColour(0, colours)).toBe("none");
  });

  it("reads every class out in the legend, with the colour each place wears", () => {
    const legend = lawLegend(
      colours,
      (from, to) => (to === null ? `${from}+` : `${from}–${to}`),
      "none yet",
    );
    expect(legend).toEqual([
      { colour: "s1", label: "1–9" },
      { colour: "s3", label: "10–99" },
      { colour: "s4", label: "100–999" },
      { colour: "s6", label: "1000–9999" },
      { colour: "s7", label: "10000+" },
      { colour: "none", label: "none yet" },
    ]);
    for (const { colour } of legend.slice(0, -1)) {
      expect(LAW_CLASSES.some((from) => lawColour(from, colours) === colour)).toBe(true);
    }
  });
});
