import { describe, expect, it } from "vitest";
import { anchorsFor, refsOf, withinBudget } from "../refs";

describe("provisions a model points at", () => {
  it("knows how each publisher anchors an article", () => {
    expect(anchorsFor("266c")).toEqual(
      expect.arrayContaining(["art_266_c", "art_266c", "par_266_c"]),
    );
    expect(anchorsFor("Art. 19")).toEqual(
      expect.arrayContaining(["art_19", "par_19", "sec_19", "§ 19"]),
    );
    expect(anchorsFor("§ 3a")).toEqual(expect.arrayContaining(["par_3_a", "§ 3a"]));
    expect(anchorsFor("chapter two")).toEqual([]);
  });

  it("keeps only references to places Solon reads", () => {
    const keys = new Set(["ch", "de"]);
    expect(
      refsOf(
        [
          { authority: "ch", act: "220", article: "266c" },
          { authority: "fr", act: "Code civil", article: "1" },
          { authority: "de", act: "ArbZG", article: 3 },
          "nonsense",
        ],
        keys,
      ),
    ).toEqual([
      { authority: "ch", act: "220", article: "266c" },
      { authority: "de", act: "ArbZG", article: "3" },
    ]);
  });

  it("fits what the answer reads into a free model's minute", () => {
    const hits = Array.from({ length: 20 }, (_, i) => ({ id: i, text: "x".repeat(1800) }));
    const kept = withinBudget(hits);
    expect(kept.length).toBeLessThan(20);
    expect(kept.reduce((n, h) => n + h.text.length, 0)).toBeLessThanOrEqual(12_000);
    expect(kept[0]!.text.endsWith(" …")).toBe(true);
    // One long provision is never dropped to nothing.
    expect(withinBudget([{ text: "y".repeat(50_000) }])).toHaveLength(1);
  });
});
