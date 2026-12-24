/**
 * Does this chart make sense? Checks on what is about to be drawn, run on the
 * page's own figures: a value that cannot be real is withheld and said so; a
 * comparison that would mislead (places read at different years, a trend from
 * two points, a pattern from three dots) carries a warning above the chart.
 * Nothing here is a verdict on the data's subject, only on whether the picture
 * can bear the weight a reader would put on it. Pure, so pages, scripts and
 * tests read one answer.
 */
import { assessSeries, stateOf, type SeriesContext } from "@bitbaum/datakit";
import type { Metric } from "@/lib/config/places/schema";
import type { ScatterPoint } from "./compare";
import { chartValue, keepPoints } from "./present";
import type { PlaceSeries } from "./read";

export type SanityKind =
  | "non_finite"
  | "implausible"
  /** Possible, but so unlike the rest of its series that it is almost surely a publisher's slip. */
  | "likely_error"
  /** Unusual enough beside its series to check at the source; shown all the same. */
  | "doubted"
  | "year_spread"
  | "short_series"
  | "constant_series"
  | "few_places"
  | "thin_scatter"
  | "scatter_years";

export interface SanityFinding {
  kind: SanityKind;
  /** A value that cannot be real is withheld from the chart; the rest only warn. */
  severity: "withheld" | "warn";
  /** The places concerned, by name. */
  places: string[];
  years: number[];
  detail: Record<string, number | string>;
}

/** Places whose latest figures are more than this many years apart are not read at one date. */
export const MAX_YEAR_SPREAD = 2;
/** Fewer figures than this is not a trend. */
export const MIN_POINTS_FOR_TREND = 3;
/**
 * This many equal figures in a row, running up to the latest year, look like a
 * value carried forward rather than measured. A rate fixed by law can stay put
 * for years, so a run that ends earlier is not flagged.
 */
export const CONSTANT_RUN = 10;
/** Fewer points than this shows no pattern worth a line through it. */
export const MIN_SCATTER_POINTS = 5;
/** A ranking or a map of fewer places than this says little. */
export const MIN_PLACES_FOR_RANKING = 3;

export interface Band {
  min: number;
  max: number;
}

/**
 * Takes out of each series any figure that is not a finite number or lies
 * outside the metric's plausible band (the band the importer already holds
 * figures to, applied again at the point of drawing), and reports each place
 * it touched. Everything else is left exactly as it is.
 */
export function screenSeries(
  plausible: Band | undefined,
  series: readonly PlaceSeries[],
  context: Pick<SeriesContext, "fixedByLaw"> = {},
): { series: PlaceSeries[]; findings: SanityFinding[] } {
  const findings: SanityFinding[] = [];
  const inBand = screenBand(plausible, series, findings);
  // Then each figure beside the rest of its own series (@bitbaum/datakit): one that is almost
  // surely a slip is held back and listed, one that is only unusual is shown and listed.
  const kept = inBand.map((s) => {
    const doubts = assessSeries(
      s.points.map((p) => ({ period: p.year, value: p.value })),
      context,
    );
    if (doubts.length === 0) return s;
    const held = new Set<number>();
    for (const d of doubts) {
      const state = stateOf(d.likelihood);
      if (state === "published") continue;
      if (state === "held") held.add(d.period);
      findings.push({
        kind: state === "held" ? "likely_error" : "doubted",
        severity: state === "held" ? "withheld" : "warn",
        places: [s.name],
        years: [d.period],
        detail: {
          check: d.check,
          likelihood: Math.round(d.likelihood * 100),
        },
      });
    }
    return keepPoints(s, (p) => !held.has(p.year));
  });
  return { series: kept, findings };
}

/** The screen every page puts a statistic's series through before it shows a figure of them. */
export function screenMetric(metric: Metric, series: readonly PlaceSeries[]) {
  const screened = screenSeries(metric.plausible, series, {
    fixedByLaw: metric.statistic?.fixedByLaw === true,
  });
  // The band is kept in the stored unit; a reader sees shares as per cent.
  const shown = (v: number | string | undefined) => {
    const value = Number(chartValue(metric, Number(v)).toPrecision(6));
    return chartValue(metric, 1) === 100 ? `${value} %` : value;
  };
  return {
    ...screened,
    findings: screened.findings.map((f) =>
      f.kind === "implausible"
        ? { ...f, detail: { min: shown(f.detail.min), max: shown(f.detail.max) } }
        : f,
    ),
  };
}

function screenBand(
  plausible: Band | undefined,
  series: readonly PlaceSeries[],
  findings: SanityFinding[],
): PlaceSeries[] {
  return series.map((s) => {
    const bad = { non_finite: [] as number[], implausible: [] as number[] };
    const kept = keepPoints(s, (p) => {
      if (!Number.isFinite(p.value)) {
        bad.non_finite.push(p.year);
        return false;
      }
      if (plausible && (p.value < plausible.min || p.value > plausible.max)) {
        bad.implausible.push(p.year);
        return false;
      }
      return true;
    });
    for (const kind of ["non_finite", "implausible"] as const) {
      if (bad[kind].length > 0) {
        findings.push({
          kind,
          severity: "withheld",
          places: [s.name],
          years: bad[kind],
          detail:
            plausible && kind === "implausible" ? { min: plausible.min, max: plausible.max } : {},
        });
      }
    }
    return kept;
  });
}

/** The checks that need the places side by side: what is drawn, and what a ranking compares. */
export function checkSeries(
  series: readonly PlaceSeries[],
  options: {
    fixedByLaw?: boolean;
    /**
     * How many places the page ranks and maps, when that is more than the
     * series drawn: one place chosen on a page that ranks 187 is not "too few
     * to compare".
     */
    ranked?: number;
  } = {},
): SanityFinding[] {
  const findings: SanityFinding[] = [];
  const withPoints = series.filter((s) => s.points.length > 0);

  const latest = withPoints.map((s) => ({ name: s.name, year: s.points.at(-1)!.year }));
  if (latest.length > 1) {
    const years = latest.map((l) => l.year);
    const spread = Math.max(...years) - Math.min(...years);
    if (spread > MAX_YEAR_SPREAD) {
      findings.push({
        kind: "year_spread",
        severity: "warn",
        places: latest
          .filter((l) => l.year < Math.max(...years) - MAX_YEAR_SPREAD)
          .map((l) => l.name),
        years: [Math.min(...years), Math.max(...years)],
        detail: { spread },
      });
    }
  }

  for (const s of withPoints) {
    if (s.points.length < MIN_POINTS_FOR_TREND) {
      findings.push({
        kind: "short_series",
        severity: "warn",
        places: [s.name],
        years: s.points.map((p) => p.year),
        detail: { points: s.points.length },
      });
    }
    let run = 1;
    for (let i = s.points.length - 1; i > 0; i -= 1) {
      if (s.points[i]!.value !== s.points[i - 1]!.value) break;
      run += 1;
    }
    const longest = run;
    if (longest >= CONSTANT_RUN && !options.fixedByLaw) {
      findings.push({
        kind: "constant_series",
        severity: "warn",
        places: [s.name],
        years: [s.points.at(-longest)!.year, s.points.at(-1)!.year],
        detail: { run: longest },
      });
    }
  }

  const ranked = Math.max(withPoints.length, options.ranked ?? 0);
  if (withPoints.length > 0 && ranked < MIN_PLACES_FOR_RANKING) {
    findings.push({
      kind: "few_places",
      severity: "warn",
      places: withPoints.map((s) => s.name),
      years: [],
      detail: { places: ranked },
    });
  }
  return findings;
}

/** Two measures against each other: too few dots to read a pattern, or dots from different years. */
export function checkScatter(points: readonly ScatterPoint[]): SanityFinding[] {
  const findings: SanityFinding[] = [];
  if (points.length > 0 && points.length < MIN_SCATTER_POINTS) {
    findings.push({
      kind: "thin_scatter",
      severity: "warn",
      places: points.map((p) => p.name),
      years: [],
      detail: { points: points.length },
    });
  }
  const years = points.map((p) => p.year);
  if (years.length > 1 && Math.max(...years) - Math.min(...years) > MAX_YEAR_SPREAD) {
    findings.push({
      kind: "scatter_years",
      severity: "warn",
      places: points
        .filter((p) => p.year < Math.max(...years) - MAX_YEAR_SPREAD)
        .map((p) => p.name),
      years: [Math.min(...years), Math.max(...years)],
      detail: { spread: Math.max(...years) - Math.min(...years) },
    });
  }
  return findings;
}
