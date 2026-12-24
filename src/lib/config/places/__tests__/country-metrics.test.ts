import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { COUNTRY_METRICS } from "../country-metrics";
import { WORLD_BANK_KEY } from "../world";

describe("every country's basic figures", () => {
  const source = placesConfig.sources.find((s) => s.key === WORLD_BANK_KEY)!;
  const indicators = (
    source.options as { indicators: { code: string; metric: string; divideBy: number }[] }
  ).indicators;

  it("are each read by the World Bank's source, in the unit their label names", () => {
    const read = new Map(indicators.map((i) => [i.metric, i]));
    for (const metric of COUNTRY_METRICS) {
      expect(read.get(metric.key)?.code, metric.key).toBe(metric.statistic!.series.code);
    }
    expect(read.get("economy.gdp_usd")!.divideBy).toBe(1_000_000);
    expect(read.get("economy.unemployment")!.divideBy).toBe(100);
    expect(read.get("population.mid_year")!.divideBy).toBe(1);
  });

  it("names total spending as spending, not as a bare total", () => {
    const total = placesConfig.metrics.find((m) => m.key === "budget.gg.expenditure.total")!;
    expect(total.label.en).toBe("Total government expenditure (share of GDP)");
  });
});
