import { describe, expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { LI_SERIES, LI_SERIES_KEY } from "@/lib/config/places/li-series";
import { periodOf, pxwebAdapter, pxwebQuery, pxwebUrl } from "../adapters/pxweb";
import { envelopeBytes } from "../importer/envelope";
import recorded from "./fixtures/liechtenstein/etab-2026-12-27.json";

/** The shipped source, read from the office's own answers of 2026-12-27. */
const source = placesConfig.sources.find((s) => s.key === LI_SERIES_KEY)!;
const pack = placesConfig.packs.find((p) => p.key === source.packs[0])!;
const options = pxwebAdapter.options!.parse(source.options);

function read(url: string, text = recorded.answers.find((a) => a.url === url)!.text) {
  const { body } = recorded.answers.find((a) => a.url === url)!;
  const skipped: string[] = [];
  const parsed = pxwebAdapter.schema.parse(
    pxwebAdapter.decode!(envelopeBytes({ method: "POST", url, body }, text)),
  );
  const out = pxwebAdapter.map(parsed, {
    source,
    pack,
    options,
    retrieval: { url, validFrom: null },
    skip: (what: string) => skipped.push(what),
  } as never);
  return { facts: out.facts!, skipped };
}
const urlOf = (metric: string, at = 0) =>
  pxwebUrl(options.api, options.series.filter((s) => s.metric === metric)[at]!);
const values = (metric: string, at = 0) =>
  Object.fromEntries(read(urlOf(metric, at)).facts.map((f) => [f.validFrom.slice(0, 4), f.value]));

describe("a statistical office's PxWeb tables, by its own answers", () => {
  it("reads every series the source names, one retrieval each, within its plausible band", () => {
    expect(recorded.answers.map((a) => a.url).sort()).toEqual(
      options.series.map((s) => pxwebUrl(options.api, s)).sort(),
    );
    for (const s of options.series) {
      const { facts } = read(pxwebUrl(options.api, s));
      const band = placesConfig.metrics.find((m) => m.key === s.metric)!.plausible!;
      expect(facts.length, s.metric).toBeGreaterThan(0);
      for (const f of facts) {
        expect(f.metricKey).toBe(s.metric);
        expect(f.value as number, `${s.metric} ${f.validFrom}`).toBeGreaterThanOrEqual(band.min);
        expect(f.value as number, `${s.metric} ${f.validFrom}`).toBeLessThanOrEqual(band.max);
      }
    }
  });

  it("states the figures the office's page shows", () => {
    expect(values("population.on_31_december")["2025"]).toBe(41228);
    expect(values("work.median_wage_chf")["2024"]).toBe(7401);
    expect(values("transport.cars")["2026"]).toBe(32098);
    expect(values("work.registered_unemployment")["2025"]).toBeCloseTo(0.0197, 4);
  });

  it("works a share out of the office's two counts", () => {
    const commuters = values("work.commuters_from_abroad");
    expect(commuters[Object.keys(commuters).at(-1)!]).toBeCloseTo(0.572, 3);
  });

  it("keeps the years before a change of method with the table that holds them", () => {
    const years = [0, 1].map((i) => Object.keys(values("economy.gdp_chf", i)));
    expect(years.flat()).toHaveLength(new Set(years.flat()).size);
    expect(Math.max(...years.map((y) => Math.max(...y.map(Number))))).toBe(2024);
  });

  it("leaves a cell with no value out, never a zero", () => {
    const url = urlOf("population.births");
    const answer = JSON.parse(recorded.answers.find((a) => a.url === url)!.text) as {
      dataset: { value: (number | null)[] };
    };
    const before = read(url).facts.length;
    answer.dataset.value[0] = null;
    const { facts, skipped } = read(url, JSON.stringify(answer));
    expect(facts).toHaveLength(before - 1);
    expect(skipped).toHaveLength(1);
    expect(facts.every((f) => f.value !== 0)).toBe(true);
  });

  it("refuses an answer about another row than the one asked for", () => {
    const url = urlOf("population.births");
    const text = recorded.answers.find((a) => a.url === url)!.text;
    const label = Object.values(
      options.series.find((s) => s.metric === "population.births")!.where,
    )[0]!;
    expect(() => read(url, text.replaceAll(label, "Something else"))).toThrow(/was answered for/);
  });

  it("gives every series the page a person checks it on", () => {
    expect(Object.keys(LI_SERIES.pages).sort()).toEqual(
      [...new Set(options.series.map((s) => s.metric))].sort(),
    );
  });
});

describe("the question put to a PxWeb table", () => {
  const series = {
    metric: "m",
    table: ["t.px"],
    time: { dimension: "Jahr", written: "year" as const },
    where: { Art: "Total" },
    divideBy: 1,
  };
  const meta = (values: string[], texts: string[], more: object[] = []) => ({
    variables: [
      { code: "Jahr", values: ["0"], valueTexts: ["2025"] },
      { code: "Art", values, valueTexts: texts },
      ...more,
    ],
  });

  it("finds a label's code in this edition of the table, wherever the row has moved", () => {
    const code = (m: object) => pxwebQuery(m, series).query[1]!.selection.values;
    expect(code(meta(["0", "1"], ["Total", "Andere"]))).toEqual(["0"]);
    expect(code(meta(["0", "1"], ["Neu", "Total"]))).toEqual(["1"]);
  });

  it("fails when the office renamed a label, doubled it, or added a dimension it must be told about", () => {
    expect(() => pxwebQuery(meta(["0"], ["Gesamt"]), series)).toThrow(/0 values called "Total"/);
    expect(() => pxwebQuery(meta(["0", "1"], ["Total", "Total"]), series)).toThrow(/2 values/);
    const extra = { code: "Geschlecht", values: ["0"], valueTexts: ["Frauen"] };
    expect(() => pxwebQuery(meta(["0"], ["Total"], [extra]), series)).toThrow(/Geschlecht/);
    expect(
      pxwebQuery(meta(["0"], ["Total"], [{ ...extra, elimination: true }]), series).query,
    ).toHaveLength(2);
  });

  it("reads a year, a day of a year and the office's mark for a provisional figure", () => {
    expect(periodOf("2024 (p)", "year")).toEqual({ year: 2024, quality: "provisional" });
    expect(periodOf("30.06.2026", "day")).toEqual({ year: 2026, quality: "normal" });
    expect(() => periodOf("2024/25", "year")).toThrow(/does not name a year/);
  });
});
