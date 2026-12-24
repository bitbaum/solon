import { describe, expect, it } from "vitest";
import { otherSide } from "../claimed-twice";

describe("a place two states hold to be theirs", () => {
  it("knows the other state's side from either one, and from inside it", () => {
    expect(otherSide("russia/respublika-krym")?.other.state).toBe("UA");
    expect(otherSide("russia/respublika-krym/yalta")?.other.state).toBe("UA");
    expect(otherSide("ukraine/sevastopol")?.other.state).toBe("RU");
    expect(otherSide("ukraine/sevastopol")?.controls.state).toBe("RU");
  });
  it("leaves every other place alone", () => {
    expect(otherSide("switzerland/zurich")).toBeNull();
    expect(otherSide("russia/respublika-krymskaya")).toBeNull();
  });
});
