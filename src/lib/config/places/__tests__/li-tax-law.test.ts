import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LI_TAX_LAW, type TariffPiece } from "../li-tax-law";

const data = (file: string) =>
  readFileSync(join(process.cwd(), "data/places/liechtenstein", file), "utf8");

interface Step {
  from: number;
  base: number;
  rate: number;
}
const { facts } = JSON.parse(data("income-tax.json")) as {
  facts: { metricKey: string; variant: string | null; value: { steps: Step[] } | number }[];
};
const model = (variant: string) =>
  (
    facts.find((f) => f.metricKey === "tax.income.tariff" && f.variant === variant)!.value as {
      steps: Step[];
    }
  ).steps;

const lastFrom = <T extends { from: number }>(rows: readonly T[], x: number): T | undefined =>
  [...rows].reverse().find((r) => x >= r.from);
/** The act's own formula: `rate · x − less`, and never below nothing. */
const byLaw = (pieces: readonly TariffPiece[], x: number) => {
  const p = lastFrom(pieces, x);
  return p ? Math.max(0, p.rate * x - p.less) : 0;
};
const byModel = (steps: readonly Step[], x: number) => {
  const s = lastFrom(steps, x);
  return s ? s.base + s.rate * (x - s.from) : 0;
};

describe("the tax model against the Tax Act (SteG, LR 640.0)", () => {
  it.each(["single", "married"] as const)("charges the %s tariff of art. 19", (variant) => {
    // Income is rounded down to 10 francs (art. 18), so every tenth franc is every case there is.
    for (let x = 0; x <= 600_000; x += 10) {
      expect(byModel(model(variant), x), `${variant} at ${x}`).toBeCloseTo(
        byLaw(LI_TAX_LAW[variant], x),
        1,
      );
    }
  });

  it("assumes the yield on wealth that art. 5 states", () => {
    expect(facts.find((f) => f.metricKey === "tax.wealth.yield")!.value).toBe(
      LI_TAX_LAW.wealthYield,
    );
  });

  it("holds no communal surcharge outside the range art. 75 allows", () => {
    const [header, ...rows] = data("communal-surcharges.csv").trim().split("\n");
    const at = header!.split(",").indexOf("surcharge_percent");
    expect(at).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
    const { min, max } = LI_TAX_LAW.communalSurcharge;
    for (const row of rows) {
      const share = Number(row.split(",")[at]) / 100;
      expect(share, row).toBeGreaterThanOrEqual(min);
      expect(share, row).toBeLessThanOrEqual(max);
    }
  });
});
