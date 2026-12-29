import { describe, expect, it } from "vitest";
import { above, TRAIL_MAX, walked } from "../trail";

describe("the way back", () => {
  it("grows with a new page and shrinks when the reader goes back", () => {
    let trail = walked([], "/zurich");
    trail = walked(trail, "/government/zurich/do/passport");
    expect(trail).toHaveLength(2);
    expect(walked(trail, "/zurich")).toEqual(["/zurich"]);
  });

  it("does not count the same page twice and never grows without end", () => {
    expect(walked(["/zurich"], "/zurich")).toEqual(["/zurich"]);
    const long = Array.from({ length: 200 }, (_, i) => `/p/${i}`).reduce<string[]>(walked, []);
    expect(long).toHaveLength(TRAIL_MAX);
  });

  it("leads up from a page that was opened first", () => {
    expect(above("/government/zurich/do/passport")).toBe("/government/zurich");
    expect(above("/government/zurich")).toBe("/government");
    expect(above("/law/ask")).toBe("/law");
    expect(above("/law")).toBe("/");
  });
});
