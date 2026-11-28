import { describe, expect, it } from "vitest";
import { assessSeries, stateOf, type Observation } from "../index";

const series = (from: number, values: number[]): Observation[] =>
  values.map((value, i) => ({ period: from + i, value }));

describe("how likely a published figure is a mistake", () => {
  it("holds the OECD's zero for Latvia's top income tax rate in 2025", () => {
    // OECD Tax Database, LVA.A..TS_PIT, read 2026-11-28: the rate in per cent.
    const latvia = series(2018, [31.4, 31.4, 31.4, 31.0, 31.155779, 31.155779, 31.155779, 0]);
    const found = assessSeries(latvia, { fixedByLaw: true });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ period: 2025, check: "zero_in_nonzero_series" });
    expect(stateOf(found[0]!.likelihood)).toBe("held");
  });

  it("holds the World Bank's zeros for Venezuela's government consumption", () => {
    const venezuela = series(1986, [0.11, 0.1, 0.09, 0.085, 0.0814, 0, 0, 0, 0.12, 0.13]);
    const found = assessSeries(venezuela);
    expect(found.map((f) => f.period)).toEqual([1991, 1992, 1993]);
    expect(found.every((f) => stateOf(f.likelihood) === "held")).toBe(true);
  });

  it("leaves a real zero alone", () => {
    // A budget balance crosses zero (Lithuania 2016).
    expect(assessSeries(series(2012, [-0.031, -0.026, -0.006, -0.003, 0, 0.004, 0.005]))).toEqual(
      [],
    );
    // A small country has years without a homicide (Iceland 2006, per 100,000).
    expect(assessSeries(series(2002, [1.4, 0, 1.0, 1.0, 0, 0.6, 0, 0.3, 0.6]))).toEqual([]);
    // A small share of GDP rounds to nothing (Estonia, housing, 2006).
    expect(assessSeries(series(2002, [0.006, 0.005, 0.004, 0.004, 0, 0.004, 0.006]))).toEqual([]);
    // One homicide in a principality of 36,000 is 2.8 per 100,000; other years have none.
    expect(assessSeries(series(2001, [2.9, 2.9, 0, 2.9, 2.8, 2.8, 0, 2.8, 0, 2.8, 2.7]))).toEqual(
      [],
    );
    // Colombia's average tax wedge is zero in every year the OECD publishes.
    expect(assessSeries(series(2000, [0, 0, 0, 0, 0, 0, 0, 0]))).toEqual([]);
  });

  it("marks a spike that returns, without holding it", () => {
    // Capital transfers received, share of GDP: Iceland 2016 is real (stability contributions).
    const iceland = series(2011, [0.004, 0.005, 0.004, 0.005, 0.003, 0.155, 0.006, 0.004]);
    const found = assessSeries(iceland);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ period: 2016, check: "isolated_spike" });
    expect(stateOf(found[0]!.likelihood)).toBe("flagged");
  });

  it("does not doubt a rate set by law for moving in a step", () => {
    expect(
      assessSeries(series(2015, [20, 20, 20, 20, 20, 20, 20, 22, 22]), { fixedByLaw: true }),
    ).toEqual([]);
  });

  it("holds what cannot be, and what is no number", () => {
    const found = assessSeries(
      [
        { period: 2020, value: 0.4 },
        { period: 2021, value: 1.7 },
        { period: 2022, value: Number.NaN },
      ],
      { band: { min: 0, max: 1 } },
    );
    expect(found.map((f) => f.check)).toEqual(["outside_band", "not_a_number"]);
    expect(found.every((f) => stateOf(f.likelihood) === "held")).toBe(true);
  });
});
