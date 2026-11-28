import { describe, expect, it } from "vitest";
import { PLANTED, runBenchmark, type BenchmarkSeries } from "../benchmark";

const steady: BenchmarkSeries[] = Array.from({ length: 20 }, (_, n) => ({
  id: `s${n}`,
  observations: Array.from({ length: 15 }, (_, i) => ({
    period: 2010 + i,
    value: 30 + n + Math.sin(i + n) * 0.4,
  })),
}));

describe("the benchmark of the checks", () => {
  it("gives the same score for the same series and seed", () => {
    expect(runBenchmark(steady, { seed: 7 })).toEqual(runBenchmark(steady, { seed: 7 }));
  });

  it("doubts no true figure of a steady series, and holds every planted zero", () => {
    const score = runBenchmark(steady);
    expect(score.clean).toEqual({ figures: 300, held: 0, marked: 0 });
    expect(score.planted.zero.planted).toBe(40);
    expect(score.planted.zero.held).toBe(40);
  });

  it("plants the mistakes it names", () => {
    expect(PLANTED.digitSwap(31.2)).toBeCloseTo(13.2);
    expect(PLANTED.tenth(31.2)).toBeCloseTo(3.12);
    expect(PLANTED.signFlip(-4)).toBe(4);
  });
});
