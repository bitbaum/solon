import { describe, expect, it } from "vitest";
import { citedHandles } from "../law-chat";

describe("citedHandles", () => {
  it("lists each cited handle once, in order of appearance", () => {
    expect(citedHandles("Allowed with consent [L2]. Notice [L1, L2] and a page [W1].")).toEqual([
      "L2",
      "L1",
      "W1",
    ]);
  });
  it("finds nothing in an answer without handles", () => {
    expect(citedHandles("No handles here.")).toEqual([]);
  });
});
