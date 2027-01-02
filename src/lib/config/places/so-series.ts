/**
 * South Ossetia's own series: which table of its State Statistics Office's yearly compendium
 * each national measure is copied from. The office publishes one PDF a year and no database, so
 * the figures are kept by hand in `data/places/south-ossetia/statistics-office.csv`, as printed
 * (money in thousand roubles), each column one row of one table. Every table was read in the
 * compendium for 2025 on 2026-12-28 (180 pages, sha256 9b5fd4e6…6dd2, served by the office's own
 * site); how each is counted, and what limits it, is in config/statistics/series-notes.ts.
 *
 * Two cells are left empty and reported at import. Net migration for 2021 is printed as -129
 * beside 768 arrivals and 129 departures, which do not give that balance. The registered
 * unemployed for 2024 are printed as "…": the table's own note says the ministry sent no figure.
 * Where the summary table and a section's table differ (registered unemployed 2022: 1903 and
 * 1902), the section's table is taken, because it names where its figures come from.
 */
import { bodySite } from "@/lib/config/bodies";
import type { PartYearPeriod } from "@/lib/config/statistics/part-year";

/** The office's own site, read from the office's body; every file and post below is on it. */
const OFFICE_SITE = bodySite("rso.statistics");

const PLACE = { scheme: "wikidata", column: "place" } as const;

/** The compendium for 2025, as the office's site serves it. */
export const SO_COMPENDIUM = `${OFFICE_SITE}/wp-content/uploads/2026/06/spravochnik-za-2025-g.pdf`;
/** The post that announces it, a page for people. */
export const SO_COMPENDIUM_POST = `${OFFICE_SITE}/statisticheskij-sbornik-za-2025-god/`;

/** Thousand roubles as printed, held in millions. */
const THOUSANDS = 1000;

const SERIES = [
  // The summary table "at the end of the year"; table 1.1 gives the last figure as of 1 January 2026.
  { metric: "population.on_31_december", column: "present_population", table: "1.1", page: 9 },
  { metric: "population.births", column: "live_births", table: "1.7", page: 20 },
  { metric: "population.deaths", column: "deaths", table: "1.7", page: 20 },
  {
    metric: "population.net_migration",
    column: "net_migration",
    table: "1.10",
    page: 22,
    mayBeBlank: true,
  },
  { metric: "work.employed", column: "employed", table: "2.1", page: 24 },
  {
    metric: "work.registered_unemployed",
    column: "registered_unemployed",
    table: "2.4",
    page: 25,
    mayBeBlank: true,
  },
  { metric: "work.mean_wage_rub", column: "mean_monthly_wage_rub", table: "3.1", page: 28 },
  {
    metric: "economy.gdp_rub",
    column: "gdp_thousand_rub",
    table: "9",
    page: 81,
    divideBy: THOUSANDS,
  },
  {
    metric: "economy.government.revenue_rub",
    column: "budget_revenue_thousand_rub",
    table: "17.1",
    page: 168,
    divideBy: THOUSANDS,
  },
  {
    metric: "economy.government.aid_received_rub",
    column: "budget_aid_russia_thousand_rub",
    table: "17.1",
    page: 169,
    divideBy: THOUSANDS,
  },
  {
    metric: "economy.government.expenditure_rub",
    column: "budget_expenditure_thousand_rub",
    table: "17.1",
    page: 169,
    divideBy: THOUSANDS,
  },
  { metric: "crime.registered_offences", column: "registered_crimes", table: "7.1", page: 74 },
  { metric: "health.physicians", column: "physicians", table: "6.1", page: 56 },
  { metric: "health.hospital_beds", column: "hospital_beds", table: "6.1", page: 56 },
  { metric: "income.pensioners", column: "pensioners", table: "3.2", page: 29 },
  {
    metric: "income.mean_pension_rub",
    column: "mean_monthly_pension_rub",
    table: "3.2",
    page: 29,
  },
];

export const SO_SERIES_KEY = "so-statistics-office";

/** The source's options, and each measure's own page of the compendium for a reader. */
export const SO_SERIES = {
  options: {
    place: PLACE,
    yearColumn: "year",
    facts: SERIES.map(({ metric, column, divideBy, mayBeBlank }) => ({
      metric,
      column,
      ...(divideBy ? { divideBy } : {}),
      ...(mayBeBlank ? { mayBeBlank } : {}),
    })),
  },
  pages: Object.fromEntries(
    SERIES.map((s) => [
      s.metric,
      { code: `table ${s.table}`, page: `${SO_COMPENDIUM}#page=${s.page}` },
    ]),
  ),
};

/**
 * The same compendium by district: the city of Tskhinval and the four districts, each named by
 * its Wikidata item, in `data/places/south-ossetia/statistics-office-districts.csv`. The office
 * prints the town of Kvaisa on a line of its own beside "Dzau district (without the town of
 * Kvaisa)" in tables 1.2 and 3.2; the district's figure in the file is the two lines added, and
 * the note on each series says so. Table 1.2 gives the districts' population for one day only
 * (1 January 2026), so the earlier years of that column are empty and reported at import.
 */
const DISTRICT_SERIES = [
  {
    metric: "population.unit.residents",
    column: "residents",
    table: "1.2",
    page: 16,
    mayBeBlank: true,
  },
  { metric: "population.unit.births", column: "live_births", table: "1.7", page: 20 },
  { metric: "population.unit.deaths", column: "deaths", table: "1.7", page: 20 },
  { metric: "population.unit.net_migration", column: "net_migration", table: "1.10", page: 22 },
  { metric: "income.unit.pensioners", column: "pensioners", table: "3.2", page: 29 },
];

export const SO_DISTRICT_SERIES_KEY = "so-statistics-office-districts";

export const SO_DISTRICT_SERIES = {
  options: {
    place: PLACE,
    yearColumn: "year",
    facts: DISTRICT_SERIES.map(({ metric, column, mayBeBlank }) => ({
      metric,
      column,
      ...(mayBeBlank ? { mayBeBlank } : {}),
    })),
  },
  pages: Object.fromEntries(
    DISTRICT_SERIES.map((s) => [
      s.metric,
      { code: `table ${s.table}`, page: `${SO_COMPENDIUM}#page=${s.page}` },
    ]),
  ),
};

/**
 * The compendia the office publishes within the year: January to March, January to June and
 * January to September, each counting from 1 January and printing the same period of the year
 * before beside it. Kept in `data/places/south-ossetia/statistics-office-part-year.csv`, one row
 * a year and period, the period as the figure's variant (`config/statistics/part-year.ts`), so
 * a part of a year never stands in a series of whole years. Read on 2026-12-29:
 *
 * - January to March 2026 (85 pages, sha256 9af24244…5286): 2026 and 2025;
 * - January to March 2025 (83 pages, sha256 faef9aee…f594): 2024;
 * - January to June 2025 (84 pages, sha256 4ce71ce0…e31f): 2025 and 2024;
 * - January to September 2025 (98 pages, sha256 067c9c7a…df37): 2025 and 2024.
 */
export const SO_PART_YEAR_COMPENDIA = {
  jan_mar: `${OFFICE_SITE}/wp-content/uploads/2026/06/spravochnik-yanv-mart-2026.pdf`,
  jan_mar_before: `${OFFICE_SITE}/wp-content/uploads/2025/12/spravochnik-yanv-mart-2025.pdf`,
  jan_jun: `${OFFICE_SITE}/wp-content/uploads/2025/12/spravochnik-yanv-iyun-2025.pdf`,
  jan_sep: `${OFFICE_SITE}/wp-content/uploads/2025/12/spravochnik-yanv-sent-2025.pdf`,
} as const;
/** The post that announces the newest of them, a page for people. */
export const SO_PART_YEAR_POST = `${OFFICE_SITE}/statisticheskij-sbornik-za-yanvar-mart-2026-goda/`;

/**
 * Each measure's table and its page in every compendium: the two for January to March are laid out
 * alike, the other two are not. Where a compendium's summary and its section's table differ
 * (people employed on 1 October 2025: 21,100 and 21,000), the section's table is taken, as above;
 * its branches add up to it.
 */
const partYear = (
  metric: string,
  column: string,
  table: string,
  janMar: number,
  janJun: number,
  janSep: number,
) => ({
  metric,
  column,
  table,
  pages: { jan_mar: janMar, jan_mar_before: janMar, jan_jun: janJun, jan_sep: janSep },
});
const PART_YEAR_SERIES = [
  partYear("population.births", "live_births", "1.1", 15, 15, 16),
  partYear("population.deaths", "deaths", "1.1", 15, 15, 16),
  partYear("population.net_migration", "net_migration", "1.2", 16, 16, 17),
  partYear("crime.registered_offences", "registered_crimes", "3.1", 20, 19, 22),
  partYear("work.employed", "employed", "2.1", 17, 17, 18),
  partYear("work.mean_wage_rub", "mean_monthly_wage_rub", "2.3", 18, 18, 19),
];

/** Which compendium each row of the file was read in. */
const PART_YEAR_READ_IN: readonly {
  variant: PartYearPeriod;
  year: number;
  compendium: keyof typeof SO_PART_YEAR_COMPENDIA;
}[] = [
  { variant: "jan_mar", year: 2026, compendium: "jan_mar" },
  { variant: "jan_mar", year: 2025, compendium: "jan_mar" },
  { variant: "jan_mar", year: 2024, compendium: "jan_mar_before" },
  { variant: "jan_jun", year: 2025, compendium: "jan_jun" },
  { variant: "jan_jun", year: 2024, compendium: "jan_jun" },
  { variant: "jan_sep", year: 2025, compendium: "jan_sep" },
  { variant: "jan_sep", year: 2024, compendium: "jan_sep" },
];

export const SO_PART_YEAR_SERIES_KEY = "so-statistics-office-part-year";

export const SO_PART_YEAR_SERIES = {
  options: {
    place: PLACE,
    yearColumn: "year",
    facts: PART_YEAR_SERIES.map(({ metric, column }) => ({
      metric,
      column,
      variantColumn: "period",
    })),
  },
  pages: Object.fromEntries(
    PART_YEAR_SERIES.map((s) => [
      s.metric,
      {
        code: `table ${s.table}`,
        page: `${SO_PART_YEAR_COMPENDIA.jan_mar}#page=${s.pages.jan_mar}`,
        readings: PART_YEAR_READ_IN.map(({ variant, year, compendium }) => ({
          variant,
          year,
          page: `${SO_PART_YEAR_COMPENDIA[compendium]}#page=${s.pages[compendium]}`,
        })),
      },
    ]),
  ),
};
