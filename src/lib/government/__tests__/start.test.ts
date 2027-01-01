import { expect, it } from "vitest";
import { needIn } from "../help";
import { governmentOf } from "../governments";
import { startPlaces, tilesFor } from "../start";

it("offers in each city only what is there, the same things where both have them", () => {
  expect(startPlaces("en").map((p) => p.href)).toEqual(["/zurich", "/vaduz", "/san-francisco"]);
  expect(tilesFor(governmentOf("zurich")).map((t) => t.key)).toEqual([
    "landlord",
    "tax",
    "moving",
    "travel",
    "job",
    "business",
    "food",
    "safety",
    "sleep",
  ]);
  const hrefs = Object.fromEntries(tilesFor(governmentOf("vaduz")).map((t) => [t.key, t.href]));
  expect(hrefs.landlord).toBe("/government/vaduz/life/landlord-letter");
  expect(hrefs.travel).toBe("/government/liechtenstein/do/li-passport");
  expect(hrefs.safety).toBe("/government/vaduz/help/safety");
});

it("asks for a place not written out, but sends nobody in need to an answer that may not come", () => {
  const tiles = tilesFor(null);
  expect(tiles.every((t) => t.href === null)).toBe(true);
  expect(tiles.map((t) => t.key)).not.toContain("safety");
  expect(tiles.length).toBeGreaterThan(3);
});

it("names who helps for nothing before who charges, and says which are ours", () => {
  const { helpers } = needIn(governmentOf("zurich")!, "safety")!;
  const paid = helpers.map((h) => Boolean(h.business));
  expect(paid).toEqual([...paid].sort((a, b) => Number(a) - Number(b)));
  expect(helpers.filter((h) => h.name.startsWith("Skif")).every((h) => h.ours)).toBe(true);
  expect(helpers.some((h) => h.business && !h.ours)).toBe(true);
});
