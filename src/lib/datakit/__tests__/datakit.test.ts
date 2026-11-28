import { describe, expect, it } from "vitest";
import { assessSeries, checkIdentity, compareSources, stateOf, type Observation } from "../index";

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

  it("needs telling where nothing is an ordinary value", () => {
    // Dwellings built a year per 1,000 residents, five-year average, FSO commune 535 (86
    // residents): four dwellings in 2019 and none since, so the average falls to 0 in 2024.
    const commune = series(2019, [10.99, 11.63, 9.2, 9.09, 9.3, 0]);
    expect(assessSeries(commune, { canBeZero: true })).toEqual([]);
    // Without being told, the same shape is held: it is Latvia's.
    expect(assessSeries(commune)).toHaveLength(1);
  });

  it("marks a spike that returns, without holding it", () => {
    // Capital transfers received, share of GDP: Iceland 2016 is real (stability contributions).
    const iceland = series(2011, [0.004, 0.005, 0.004, 0.005, 0.003, 0.155, 0.006, 0.004]);
    const found = assessSeries(iceland);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ period: 2016, check: "isolated_spike" });
    expect(stateOf(found[0]!.likelihood)).toBe("flagged");
  });

  it("does not compare a figure with neighbours years away", () => {
    // Spot price of uranium enrichment, USD per SWU (Substrata, from Centrus's filings): read
    // for 2009, for the 2018 low, then every quarter from 2024. The low is real.
    const swu: Observation[] = [
      { period: 2009.25, value: 163 },
      { period: 2018.58, value: 34 },
      { period: 2024.17, value: 166 },
      { period: 2024.42, value: 176 },
      { period: 2024.67, value: 180 },
      { period: 2024.92, value: 195 },
      { period: 2025.17, value: 190 },
      { period: 2025.42, value: 190 },
      { period: 2025.67, value: 220 },
      { period: 2025.92, value: 200 },
    ];
    expect(assessSeries(swu)).toEqual([]);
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

  it("holds a lone figure of the opposite sign", () => {
    const found = assessSeries(series(2015, [41, 42, 41.5, 42, -41.8, 42.2, 42, 41.9]));
    expect(found).toEqual([expect.objectContaining({ period: 2019, check: "sign_break" })]);
    expect(stateOf(found[0]!.likelihood)).toBe("held");
    // A balance that goes into surplus once is no sign lost.
    expect(assessSeries(series(2015, [-3.1, -2.2, -0.8, 0.3, -0.9, -6.5, -4.1, -2.8]))).toEqual([]);
  });
});

describe("parts that must add up to their whole", () => {
  const part = (values: number[]) => series(2020, values);

  it("passes a table that adds up within rounding", () => {
    const result = checkIdentity(
      part([0.48, 0.5]),
      [part([0.2, 0.21]), part([0.181, 0.19]), part([0.1, 0.1])],
      { grain: 0.001 },
    );
    expect(result).toEqual({ compared: 2, gaps: [] });
  });

  it("finds the year a part is a tenth of its size", () => {
    const result = checkIdentity(
      part([0.48, 0.5]),
      [part([0.2, 0.021]), part([0.18, 0.19]), part([0.1, 0.1])],
      { grain: 0.001 },
    );
    expect(result.gaps.map((g) => g.period)).toEqual([2021]);
  });

  it("compares only the years every part is published", () => {
    expect(checkIdentity(part([0.5, 0.5]), [part([0.5])], { grain: 0.001 }).compared).toBe(1);
  });
});

describe("two publishers' figures for the same thing", () => {
  it("counts the years they agree, and lists the ones they do not", () => {
    const result = compareSources(
      series(2020, [0.33, 0.34, 0.5]),
      series(2020, [0.332, 0.341, 0.35]),
    );
    expect(result.compared).toBe(3);
    expect(result.agreed).toBe(2);
    expect(result.disagreements.map((d) => d.period)).toEqual([2022]);
  });
});
