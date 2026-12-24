import { describe, expect, it } from "vitest";
import { MY_PLACES_MAX, readPlaces, toggled, type MyPlace } from "../my-places";

const home: MyPlace = {
  path: "switzerland/zurich/bezirk-zurich/zurich",
  name: "Zürich",
  kind: "live",
};
const away: MyPlace = { path: "estonia/harju-maakond/tallinn", name: "Tallinn", kind: "follow" };

describe("the places a person marks", () => {
  it("marks, changes the mark, and unmarks", () => {
    expect(toggled([], home)).toEqual([home]);
    expect(toggled([home], { ...home, kind: "follow" })).toEqual([{ ...home, kind: "follow" }]);
    expect(toggled([home], home)).toEqual([]);
  });

  it("puts homes before followed places, and keeps a bounded list", () => {
    expect(toggled([home], away)).toEqual([home, away]);
    const many = Array.from({ length: 20 }, (_, i): MyPlace => ({ ...away, path: `p/${i}` }));
    expect(toggled(many, home)).toHaveLength(MY_PLACES_MAX);
    expect(toggled(many, home)[0]).toEqual(home);
  });

  it("reads back what it stored and nothing else", () => {
    expect(readPlaces(JSON.stringify([home, away]))).toEqual([home, away]);
    expect(readPlaces(JSON.stringify([home, home]))).toEqual([home]);
    expect(readPlaces(null)).toEqual([]);
    expect(readPlaces("not json")).toEqual([]);
    expect(
      readPlaces(JSON.stringify([{ ...home, path: "../admin" }, { ...home, path: "//x.test" }, 7])),
    ).toEqual([]);
  });
});
