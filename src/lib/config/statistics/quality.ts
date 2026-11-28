/**
 * What the quality log (/statistics/quality) checks beyond each series by
 * itself: tables whose parts must add up to their whole, pairs of publishers
 * that state the same thing, and the publisher's mistakes found so far. The
 * mechanism is @bitbaum/datakit and src/lib/statistics/quality-log.ts.
 */

/** A whole and the parts a publisher's own table says make it up. */
export interface Identity {
  key: "expenditure" | "revenue";
  total: string;
  parts: string[];
  /** The step the figures are published in, in the stored unit (a tenth of a per cent of GDP). */
  grain: number;
}

const division = (n: number) => `budget.gg.expenditure.gf${String(n).padStart(2, "0")}`;

export const IDENTITIES: readonly Identity[] = [
  {
    // General government expenditure by function: the ten divisions are the total.
    key: "expenditure",
    total: "budget.gg.expenditure.total",
    parts: Array.from({ length: 10 }, (_, i) => division(i + 1)),
    grain: 0.001,
  },
  {
    // General government revenue by kind (ESA 2010): the eight kinds are the total.
    key: "revenue",
    total: "budget.gg.revenue.total",
    parts: ["d2rec", "d39rec", "d4rec", "d5rec", "d61rec", "d7rec", "d9rec", "p11_p12_p131"].map(
      (k) => `budget.gg.revenue.${k}`,
    ),
    grain: 0.001,
  },
];

/** Two stored series, from two publishers, of the same quantity. */
export interface SourcePair {
  key: "government_expenditure";
  a: string;
  b: string;
  /** The largest difference, as a share of the larger figure, still counted as agreement. */
  relative: number;
  /**
   * Whether the two publishers gather the figure separately. Where they do not, agreement shows
   * only that neither copied it wrongly.
   */
  independent: boolean;
}

export const SOURCE_PAIRS: readonly SourcePair[] = [
  {
    // Total general government expenditure, share of GDP: the OECD's Government at a Glance
    // and Eurostat's government finance statistics. For EU members both rest on the same
    // national accounts, so the pair is not independent.
    key: "government_expenditure",
    a: "economy.government.expenditure",
    b: "budget.gg.expenditure.total",
    relative: 0.05,
    independent: false,
  },
];

/** A publisher's mistake found in a figure this site reads: kept, so the check that caught it stays honest. */
export interface KnownError {
  metric: string;
  /** ISO 3166-1 alpha-2. */
  place: string;
  years: [number, number];
  /** What the publisher's table held, in its own unit. */
  published: string;
  /** The day it was found, and by whom. */
  found: string;
  by: "reader" | "check";
}

export const KNOWN_ERRORS: readonly KnownError[] = [
  {
    metric: "tax.income.top_rate",
    place: "LV",
    years: [2025, 2025],
    published: "0",
    found: "2026-11-28",
    by: "reader",
  },
  {
    metric: "economy.government.consumption",
    place: "VE",
    years: [1991, 2011],
    published: "0",
    found: "2026-11-28",
    by: "check",
  },
];
