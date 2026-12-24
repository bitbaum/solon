import { describe, expect, it } from "vitest";
import { alsoCalled } from "../search";

describe("a name no register has", () => {
  it("finds every side's places, as it is typed", () => {
    expect(alsoCalled("west ban")).toEqual(["Palestinian Territories", "Judea and Samaria Area"]);
    expect(alsoCalled("neom")).toEqual(["Tabuk Province"]);
  });
  it("adds nothing to other searches", () => {
    expect(alsoCalled("wes")).toEqual([]);
    expect(alsoCalled("zurich")).toEqual([]);
  });
});
