/**
 * Parts of a year a statistical office reports within the year, each counted from 1 January
 * (January to March, to June, to September). A figure for one is stored as that variant of the
 * yearly measure, for the year it falls in: it is never a point in a series of whole years, and
 * a page shows it beside the series under its own name. A flow (births) is the count so far, a
 * level (people employed) the level at the end of the period.
 */
export const PART_YEAR_PERIODS = [
  { key: "jan_mar", months: 3 },
  { key: "jan_jun", months: 6 },
  { key: "jan_sep", months: 9 },
] as const;

export type PartYearPeriod = (typeof PART_YEAR_PERIODS)[number]["key"];

export const isPartYearPeriod = (key: string): key is PartYearPeriod =>
  PART_YEAR_PERIODS.some((p) => p.key === key);
