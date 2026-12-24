import { describe, expect, it } from "vitest";
import { CONTESTS } from "../contested";
import { sharedPlace } from "../claimed-twice";

const others = (path: string) => sharedPlace(path)?.others.map((s) => s.state);

describe("a place more than one state holds to be theirs", () => {
  it("knows the other state's side from either one, and from inside it", () => {
    expect(others("russia/respublika-krym")).toEqual(["UA"]);
    expect(others("russia/respublika-krym/yalta")).toEqual(["UA"]);
    expect(others("ukraine/sevastopol")).toEqual(["RU"]);
    expect(others("israel/judea-and-samaria-area/ariel")).toEqual(["PS"]);
    expect(others("world/palestinian-territories/hebron-governorate")).toEqual(["IL"]);
    expect(others("world/palestinian-territories/quds-governorate")).toEqual(["IL"]);
  });
  it("says who controls and who claims only where that is the whole of it", () => {
    expect(sharedPlace("ukraine/sevastopol")).toMatchObject({ controls: "RU", claims: "UA" });
    for (const path of ["israel/judea-and-samaria-area", "israel/jerusalem-district/jerusalem"])
      expect(sharedPlace(path)?.controls).toBeUndefined();
  });
  it("sends Gaza to its own page, with no other state's law to ask under", () => {
    expect(sharedPlace("world/palestinian-territories/rafah-governorate")).toMatchObject({
      contest: "gaza-strip",
      others: [],
    });
  });
  it("links only to pages there are", () => {
    const pages = new Set(CONTESTS.map((c) => c.place));
    for (const path of [
      "russia/sevastopol",
      "israel/judea-and-samaria-area",
      "israel/jerusalem-district/jerusalem",
      "world/palestinian-territories/gaza-governorate",
    ])
      expect(pages).toContain(sharedPlace(path)!.contest);
  });
  it("leaves every other place alone", () => {
    expect(sharedPlace("switzerland/zurich")).toBeNull();
    expect(sharedPlace("russia/respublika-krymskaya")).toBeNull();
    expect(sharedPlace("israel/tel-aviv-district")).toBeNull();
  });
});
