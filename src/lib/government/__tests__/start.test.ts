import { expect, it } from "vitest";
import { needIn } from "../help";
import { governmentOf } from "../governments";
import { startPlaces } from "../start";

it("offers in each city only what is there, the same things where both have them", () => {
  const [zurich, vaduz] = startPlaces("en");
  expect([zurich!.id, vaduz!.id]).toEqual(["zurich", "vaduz"]);
  expect(zurich!.tiles.map((t) => t.key)).toEqual([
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
  const hrefs = Object.fromEntries(vaduz!.tiles.map((t) => [t.key, t.href]));
  expect(hrefs.landlord).toBe("/government/vaduz/life/landlord-letter");
  expect(hrefs.travel).toBe("/government/liechtenstein/do/li-passport");
  expect(hrefs.safety).toBe("/government/vaduz/help/safety");
});

it("names who helps for nothing before who charges, and says which are ours", () => {
  const { helpers } = needIn(governmentOf("zurich")!, "safety")!;
  const paid = helpers.map((h) => Boolean(h.business));
  expect(paid).toEqual([...paid].sort((a, b) => Number(a) - Number(b)));
  expect(helpers.filter((h) => h.name.startsWith("Skif")).every((h) => h.ours)).toBe(true);
  expect(helpers.some((h) => h.business && !h.ours)).toBe(true);
});
