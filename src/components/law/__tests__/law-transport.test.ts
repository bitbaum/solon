import { describe, expect, it } from "vitest";
import { plainHandles } from "../law-transport";

describe("citations every model writes its own way", () => {
  it("become [L1] links", () => {
    expect(plainHandles("14 weeks【L1】 and 98 days 【L2】.")).toBe(
      "14 weeks[L1] and 98 days [L2].",
    );
    expect(plainHandles("See [ L3 , L5 ] and [W1].")).toBe("See [L3,L5] and [W1].");
    expect(plainHandles("A list [a] and [1] stay.")).toBe("A list [a] and [1] stay.");
  });
});
