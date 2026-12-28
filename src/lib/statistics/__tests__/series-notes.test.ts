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
      // In English and in a language of the places the source covers; German where it covers many.
      const packs = placesConfig.sources.find((s) => s.key === source)!.packs;
      const own = placesConfig.packs.find((p) => packs.length === 1 && p.key === packs[0]);
      const languages = own ? own.defaultLocales.map((l) => l.split("-")[0]!) : ["de"];
      for (const text of [note!.methodology, note!.reliability]) {
        expect(text.en, `${source} ${metric}`).toBeTruthy();
        expect(
          languages.some((l) => text[l]),
          `${source} ${metric}`,
        ).toBe(true);
      }
      expect(note!.evidence.length).toBeGreaterThan(0);
      const m = placesConfig.metrics.find((x) => x.key === metric)!;
      const credit = figureSource(placesConfig, m, source, own?.region ?? null);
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

  it("keep what another publisher says under that publisher's name, with the page it was read on", () => {
    const withOthers = SERIES_NOTES.filter((n) => n.others.length > 0);
    expect(withOthers.length).toBeGreaterThan(0);
    for (const n of withOthers) {
      const own = placesConfig.sources.find((s) => s.key === n.source)!.publisher;
      for (const other of n.others) {
        expect(other.publisher, `${n.source} ${n.metric}`).not.toBe(own);
        expect(other.says.en, `${n.source} ${n.metric}`).toBeTruthy();
        expect(other.evidence.every((e) => e.expect.length > 0)).toBe(true);
      }
    }
    expect(() =>
      defineSeriesNotes(
        [
          {
            ...note({}, "x"),
            others: [
              {
                publisher: "Q",
                says: { en: "s" },
                evidence: [
                  { publisher: "Q", url: "https://example.org/q", read: "2026-12-28", expect: [] },
                ],
              },
            ],
          },
        ],
        placesConfig,
      ),
    ).toThrow(/words it relies on/);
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
