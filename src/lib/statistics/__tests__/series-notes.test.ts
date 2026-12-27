import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { SERIES_NOTES } from "@/lib/config/statistics/series-notes";
import { figureSource } from "../source";
import { statisticMetrics } from "../present";
import { defineSeriesNotes, noteFor } from "../series-notes";

const statistics = new Set(statisticMetrics(placesConfig).map((m) => m.key));
/** Every measure each source's options or pages name, for the sources that state a statistic. */
const stated = placesConfig.sources.flatMap((s) => {
  const named = new Set([
    ...[...JSON.stringify(s.options).matchAll(/"([a-z0-9_]+(?:\.[a-z0-9_]+)+)"/g)].map(
      (m) => m[1]!,
    ),
    ...Object.keys(s.pages ?? {}),
  ]);
  return [...named].filter((k) => statistics.has(k)).map((metric) => ({ source: s.key, metric }));
});

describe("the notes on held series", () => {
  it("say for every statistic a source states how it is counted, what limits it and where that was read", () => {
    expect(stated.length).toBeGreaterThan(statistics.size - 1);
    expect([...statistics].filter((m) => !stated.some((s) => s.metric === m))).toEqual([]);
    for (const { source, metric } of stated) {
      const note = noteFor(SERIES_NOTES, placesConfig, { source, metric });
      expect(note, `${source} ${metric}`).toBeDefined();
      expect(note!.methodology.de && note!.reliability.de, `${source} ${metric}`).toBeTruthy();
      expect(note!.evidence.length).toBeGreaterThan(0);
      const m = placesConfig.metrics.find((x) => x.key === metric)!;
      const credit = figureSource(placesConfig, m, source, "LI");
      expect(credit.publisher, `${source} ${metric}`).toBeTruthy();
      expect(credit.page, `${source} ${metric}`).toMatch(/^https:\/\//);
    }
  });

  it("write German the Swiss way", () => {
    expect(JSON.stringify(SERIES_NOTES)).not.toContain("ß");
  });

  const note = (more: object, says: string) => ({
    source: "worldbank-wdi-world",
    methodology: { en: says },
    reliability: { en: "r" },
    evidence: [{ publisher: "P", url: "https://example.org", read: "2026-12-27", expect: ["w"] }],
    ...more,
  });

  it("answer with the most specific line: the place's, the measure's, then the source's", () => {
    const place = { scheme: "iso_3166_1", value: "LI" };
    const notes = defineSeriesNotes(
      [
        note({}, "source"),
        note({ place }, "place"),
        note({ metric: "economy.gdp_usd" }, "measure"),
        note({ metric: "economy.gdp_usd", place }, "both"),
      ],
      placesConfig,
    );
    const says = (metric: string, at: string) =>
      noteFor(notes, placesConfig, { source: "worldbank-wdi-world", metric, place: at })
        ?.methodology.en;
    expect(says("economy.gdp_usd", "LI")).toBe("both");
    expect(says("economy.gdp_usd", "CH")).toBe("measure");
    expect(says("population.mid_year", "LI")).toBe("place");
    expect(says("population.mid_year", "CH")).toBe("source");
  });

  it("refuse a source or a measure the registry does not hold, and a line written twice", () => {
    expect(() => defineSeriesNotes([note({ source: "nobody" }, "x")], placesConfig)).toThrow(
      /no source/,
    );
    expect(() => defineSeriesNotes([note({ metric: "no.such" }, "x")], placesConfig)).toThrow(
      /no measure/,
    );
    expect(() => defineSeriesNotes([note({}, "x"), note({}, "y")], placesConfig)).toThrow(/twice/);
  });
});
