/**
 * datakit: how likely is a published number wrong?
 *
 * A figure read from a statistics office or a database is a claim by its
 * publisher, and publishers make mistakes: an empty cell exported as 0, a
 * series broken by a change of currency, a digit dropped. This module looks at
 * a figure beside the rest of its own series and says how likely it is to be
 * such a mistake, with the reason in words a reader can check. It decides
 * nothing about the subject of the data, only whether the number can be what
 * the publisher meant.
 *
 * Self-contained on purpose: no imports from the app, so it can move to the
 * shared kits repository unchanged and judge any app's numbers the same way.
 * Pure: the same series gives the same answer.
 *
 * Each rule here exists because of a real figure; the tests name them.
 */

export interface Observation {
  /** The period the figure describes; a year for yearly series. */
  period: number;
  value: number;
}

export interface SeriesContext {
  /** The band the measure can lie in at all, in the series' own unit. */
  band?: { min: number; max: number };
  /**
   * The figure is set by a law or a decision (a tax rate), not measured: it
   * moves in steps and stays put, so a step is no surprise but a fall to
   * nothing is.
   */
  fixedByLaw?: boolean;
}

export type CheckKind =
  /** Not a finite number. */
  | "not_a_number"
  /** Outside what the measure can be. */
  | "outside_band"
  /** Exactly zero in a series that is otherwise well away from zero. */
  | "zero_in_nonzero_series"
  /** Far from both neighbours, which agree with each other: a spike that returns. */
  | "isolated_spike"
  /** The newest figure is far from everything before it, with nothing after it to confirm. */
  | "unconfirmed_break";

export interface Suspicion {
  period: number;
  value: number;
  check: CheckKind;
  /**
   * How likely the figure is a mistake rather than a fact, 0 to 1. A judgement
   * written down, not a measured frequency: each rule's number is argued beside it.
   */
  likelihood: number;
  /** What the figure was compared with, for the page to say. */
  expected: number | null;
}

/** At or above this a figure is held back: not shown, and listed as held. */
export const HOLD_AT = 0.9;
/** At or above this a figure is shown with a mark that it is doubted. */
export const FLAG_AT = 0.5;

export type FigureState = "published" | "flagged" | "held";

export const stateOf = (likelihood: number): FigureState =>
  likelihood >= HOLD_AT ? "held" : likelihood >= FLAG_AT ? "flagged" : "published";

const median = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
};

/** A series' usual size of change from one period to the next, robust to its own outliers. */
function usualStep(values: readonly number[]): number {
  const steps: number[] = [];
  for (let i = 1; i < values.length; i += 1) steps.push(Math.abs(values[i]! - values[i - 1]!));
  return steps.length ? median(steps) : 0;
}

/** How many usual steps away a spike must be, and how many times the level. */
const SPIKE_STEPS = 12;
const SPIKE_RATIO = 4;
/**
 * The grain a series is written in: the smallest gap between two different figures, or, where
 * every figure is the same, the last decimal place it is written to. A share kept to a tenth
 * of a per cent of GDP cannot tell 0.04 % from nothing.
 */
function grain(values: readonly number[]): number {
  const distinct = [...new Set(values.map(Math.abs))].sort((a, b) => a - b);
  let smallest = Infinity;
  for (let i = 1; i < distinct.length; i += 1) {
    smallest = Math.min(smallest, distinct[i]! - distinct[i - 1]!);
  }
  if (Number.isFinite(smallest)) return smallest;
  const decimals = (String(distinct[0] ?? 0).split(".")[1] ?? "").length;
  return 10 ** -Math.min(decimals, 12);
}

/** A real figure must stand this many grains above zero for a zero beside it to be doubted. */
const ZERO_GRAINS = 10;
/** Fewer real figures than this say too little about whether zero is unusual. */
const ZERO_HISTORY = 5;
/** How many usual steps the lowest real figure must stand above zero for a zero to be doubted. */
const ZERO_STEPS = 8;
/** Fewer figures than this say too little about what is usual. */
const MIN_HISTORY = 6;

/**
 * The most doubtful thing about each figure of one series, if anything. A
 * figure with nothing against it is absent from the answer.
 */
export function assessSeries(
  observations: readonly Observation[],
  context: SeriesContext = {},
): Suspicion[] {
  const points = [...observations].sort((a, b) => a.period - b.period);
  const finite = points.filter((p) => Number.isFinite(p.value));
  const values = finite.map((p) => p.value);
  const out: Suspicion[] = [];
  const nonZero = values.filter((v) => v !== 0).map(Math.abs);
  const level = nonZero.length ? median(nonZero) : 0;
  const step = usualStep(values.filter((v) => v !== 0));
  // "Well away from zero": every other figure has one sign, the smallest is still half the
  // usual level, and zero lies many usual steps below it. A budget balance crosses zero, a
  // village has years without a homicide, a small share rounds to nothing: none of those pass.
  const oneSign = values.every((v) => v >= 0) || values.every((v) => v <= 0);
  const lowest = nonZero.length ? Math.min(...nonZero) : 0;
  // Zeros that come and go between real figures are the measure's own (a principality of
  // 36,000 has years with one homicide and years with none): only one run of them is doubted.
  let zeroRuns = 0;
  for (let k = 1; k < values.length; k += 1) {
    if (values[k] === 0 && values[k - 1] !== 0) zeroRuns += 1;
  }
  const awayFromZero =
    oneSign &&
    zeroRuns === 1 &&
    nonZero.length >= ZERO_HISTORY &&
    lowest >= ZERO_GRAINS * grain(nonZero) &&
    lowest > level / 2 &&
    lowest > ZERO_STEPS * step;

  for (const p of points) {
    if (!Number.isFinite(p.value)) {
      out.push({ ...p, check: "not_a_number", likelihood: 1, expected: null });
      continue;
    }
    const { band } = context;
    if (band && (p.value < band.min || p.value > band.max)) {
      // What cannot be is not a fact, whatever the publisher printed.
      out.push({ ...p, check: "outside_band", likelihood: 1, expected: null });
      continue;
    }
    const i = finite.indexOf(p);
    const before = finite[i - 1]?.value;
    const after = finite[i + 1]?.value;
    const neighbours = [before, after].filter((v): v is number => v !== undefined);
    if (neighbours.length === 0) continue;
    const expected = neighbours.reduce((sum, v) => sum + v, 0) / neighbours.length;

    if (p.value === 0 && awayFromZero) {
      // The nearest real figures on each side; a zero before the series' first real figure
      // is a measure that did not exist yet (a tax not yet levied), and is left alone.
      const earlier = values
        .slice(0, i)
        .reverse()
        .find((v) => v !== 0);
      const later = values.slice(i + 1).find((v) => v !== 0);
      if (earlier === undefined) continue;
      const around = later === undefined ? earlier : (earlier + later) / 2;
      // How many zeros run to the end of the series, this one among them.
      let trailing = 0;
      if (later === undefined) {
        for (let k = values.length - 1; k >= 0 && values[k] === 0; k -= 1) trailing += 1;
      }
      // An exact zero among figures that never come near it is the signature of an empty
      // cell or a broken series. Between real figures it is all but certain (World Bank,
      // Venezuela's government consumption 1991 to 2011). As the newest figure alone it is
      // held until the publisher's next release confirms or corrects it (OECD, Latvia's top
      // income tax rate 2025: 0 after 31.16 three years running). Two or more zeros running
      // to the end may be a measure abolished, so they are marked, not held.
      const likelihood = later !== undefined ? 0.97 : trailing === 1 ? 0.9 : 0.5;
      out.push({ ...p, check: "zero_in_nonzero_series", likelihood, expected: around });
      continue;
    }
    if (finite.length < MIN_HISTORY || step === 0 || context.fixedByLaw) continue;
    const distance = Math.abs(p.value - expected);
    const ratio =
      expected !== 0 && p.value !== 0
        ? Math.max(Math.abs(p.value / expected), Math.abs(expected / p.value))
        : Infinity;
    // Beside a zero there is no level to be far from.
    const far =
      expected !== 0 && p.value !== 0 && distance > SPIKE_STEPS * step && ratio >= SPIKE_RATIO;
    if (!far) continue;
    if (before !== undefined && after !== undefined) {
      // Far from both sides while the two sides agree with each other: the level did not
      // move, one figure did. Usually a misplaced decimal or a unit mix-up.
      const sidesAgree = Math.abs(before - after) <= SPIKE_STEPS * step;
      // Marked, not held: of the first three found in live data (2026-11-28), all were real
      // events (Iceland's 2016 stability contributions, Myanmar's 2021 killings).
      if (sidesAgree) out.push({ ...p, check: "isolated_spike", likelihood: 0.5, expected });
    } else if (after === undefined) {
      // The newest figure, with no later one to say whether the level really moved:
      // marked, not held, since real breaks also look like this at first.
      out.push({ ...p, check: "unconfirmed_break", likelihood: 0.5, expected });
    }
  }
  return out;
}
