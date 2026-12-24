import { describe, expect, it } from "vitest";
import { lawLayers } from "../law-layers";

const law = (key: string, registered: number) => ({ key, name: key, registered, acts: 0 });

describe("the layers of law over a place", () => {
  it("keeps the nearest first, and says what a person can do in each", () => {
    const [li, ch] = lawLayers([law("li", 3412), law("ch", 5343)], "en");
    expect([li!.key, li!.acts, ch!.key]).toEqual(["li", 3412, "ch"]);
    expect(li!.ways.length).toBeGreaterThan(0);
    expect(ch!.ways.length).toBeGreaterThan(0);
  });

  it("does not pass off a deputy's bill as a way of one's own, nor an unknown way as none", () => {
    const [deputies, unknown] = lawLayers([law("rso", 0), law("nowhere", 0)], "en");
    expect(deputies!.ways).not.toContain("A bill introduced by a deputy");
    expect(unknown).toMatchObject({ ways: [], known: false });
  });
});
