import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { runBenchmark, type BenchmarkSeries } from "@bitbaum/datakit";
import sample from "./fixtures/national-sample.json";

const FLOORS = {
  cleanMarked: 1,
  held: { zero: 0.68, times10: 0.51, times100: 0.83, times1000: 0.98, signFlip: 0.79 },
  caught: { times10: 0.9, tenth: 0.63, times100: 0.92, times1000: 0.99 },
};

/**
 * The gate: six real series of each national statistic, read from production on the day in
 * the fixture, scored with the benchmark. A change to a rule that catches fewer planted
 * mistakes than these floors, or doubts a true figure, fails here and cannot be released.
 * The floors sit just under the score of 2026-11-28; raise them when a rule improves it.
 */
const series: BenchmarkSeries[] = sample.series.map((s) => {
  const metric = placesConfig.metrics.find((m) => m.key === s.metric);
  return {
    id: s.id,
    observations: s.observations.map(([period, value]) => ({ period: period!, value: value! })),
    context: { band: metric?.plausible, fixedByLaw: metric?.statistic?.fixedByLaw === true },
  };
});

describe("the score the checks must keep", () => {
  const score = runBenchmark(series, { seed: 1, perSeries: 4 });
  const held = (kind: keyof typeof score.planted) =>
    score.planted[kind].held / score.planted[kind].planted;
  const caught = (kind: keyof typeof score.planted) =>
    score.planted[kind].marked / score.planted[kind].planted;

  it("wrongly holds no true figure", () => {
    expect(score.clean.held).toBe(0);
    expect(score.clean.marked).toBeLessThanOrEqual(FLOORS.cleanMarked);
  });

  it.each(Object.entries(FLOORS.held))("holds enough planted %s", (kind, floor) => {
    expect(held(kind as keyof typeof score.planted)).toBeGreaterThanOrEqual(floor);
  });

  it.each(Object.entries(FLOORS.caught))("holds or marks enough planted %s", (kind, floor) => {
    expect(caught(kind as keyof typeof score.planted)).toBeGreaterThanOrEqual(floor);
  });
});
