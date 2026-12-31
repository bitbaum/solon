import { describe, expect, it } from "vitest";
import { townOf } from "@/lib/config/places/towns";
import { compareSources, townsNamed } from "@/lib/assistant/compare";
import { compareTowns } from "../compare";

const zurich = townOf("zurich")!;
const vaduz = townOf("vaduz")!;

describe("two towns side by side", () => {
  it("sets the same wants beside each other, each with its own official figures", () => {
    const rows = compareTowns(zurich, vaduz, "en").flatMap((d) => d.rows);
    const passport = rows.find((r) => r.want === "passport")!;
    expect(passport.sides[0].official!.href).toContain("ch-passport");
    expect(passport.sides[1].official!.href).toContain("li-passport");
  });

  it("finds the towns a question names, the reader's own beside a single one", () => {
    expect(townsNamed("Is Vaduz or Zürich better for a company?", null)).toEqual([zurich, vaduz]);
    expect(townsNamed("How is this done in Vaduz?", zurich)).toEqual([zurich, vaduz]);
    expect(townsNamed("I need a passport", zurich)).toBeNull();
  });

  it("gives the assistant the difference and the rows the question is about", () => {
    const [summary, first] = compareSources([zurich, vaduz], "What does a passport cost?", "en", [
      { passport: { n: 2, cost: 150, days: 10 } },
      {},
    ]);
    expect(summary!.text).toContain("not found");
    expect(first!.text).toContain("CHF 150");
    expect(first!.href).toBe("/zurich/vs/vaduz");
  });
});
