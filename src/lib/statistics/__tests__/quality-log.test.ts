import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { IDENTITIES, KNOWN_ERRORS, SOURCE_PAIRS } from "@/lib/config/statistics/quality";
import { buildQualityLog } from "../quality-log";
import type { PlaceSeries } from "../read";

const place = (code: string, name: string, values: number[], from = 2015): PlaceSeries =>
  ({
    jurisdictionId: code,
    code,
    name,
    slugPath: null,
    points: values.map((value, i) => ({ year: from + i, value, quality: "normal" })),
    source: {
      key: "s",
      url: null,
      retrievedAt: "2026-11-28",
      publisher: "OECD",
      page: "https://x",
    },
  }) as unknown as PlaceSeries;

const TOP_RATE = "tax.income.top_rate";

describe("the quality log", () => {
  it("names only statistics that exist", () => {
    const keys = new Set(placesConfig.metrics.filter((m) => m.statistic).map((m) => m.key));
    for (const identity of IDENTITIES) {
      for (const key of [identity.total, ...identity.parts]) expect(keys.has(key), key).toBe(true);
    }
    for (const pair of SOURCE_PAIRS) {
      expect(keys.has(pair.a) && keys.has(pair.b), pair.key).toBe(true);
    }
    for (const error of KNOWN_ERRORS) expect(keys.has(error.metric), error.metric).toBe(true);
  });

  it("holds Latvia's zero, lists it with the publisher's value, and shows 2024 instead", () => {
    const loaded = new Map([
      [
        TOP_RATE,
        [
          place("LV", "Latvia", [0.31, 0.31, 0.314, 0.314, 0.314, 0.31, 0.3116, 0.3116, 0.3116, 0]),
          place("EE", "Estonia", [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.22]),
        ],
      ],
    ]);
    const log = buildQualityLog(placesConfig, loaded, "2026-11-28");
    expect(log.held).toEqual([expect.objectContaining({ place: "Latvia", year: 2024, value: 0 })]);
    const latvia = log.screened.get(TOP_RATE)!.find((s) => s.code === "LV")!;
    expect(latvia.points.at(-1)!.value).toBe(0.3116);
    expect(log.known.find((k) => k.place === "LV")).toMatchObject({
      caught: true,
      placeName: "Latvia",
    });
    expect(log.figures).toBe(21);
  });

  it("finds the table that does not add up", () => {
    const expenditure = IDENTITIES.find((i) => i.key === "expenditure")!;
    const loaded = new Map<string, PlaceSeries[]>([
      [expenditure.total, [place("AT", "Austria", [0.5, 0.5, 0.5])]],
      ...expenditure.parts.map((key, i): [string, PlaceSeries[]] => [
        key,
        // The first division is a tenth of its size in the last year.
        [place("AT", "Austria", i === 0 ? [0.05, 0.05, 0.005] : [0.05, 0.05, 0.05])],
      ]),
    ]);
    const row = buildQualityLog(placesConfig, loaded, "2026-11-28").identities.find(
      (r) => r.identity.key === "expenditure",
    )!;
    expect(row.compared).toBe(3);
    expect(row.gaps).toEqual([expect.objectContaining({ place: "Austria", year: 2017 })]);
  });
});
