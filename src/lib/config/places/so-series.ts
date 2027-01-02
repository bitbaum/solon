/**
 * South Ossetia's own series: which table of its State Statistics Office's yearly compendium
 * each national measure is read from. The office publishes one PDF a year and no database. Nine
 * are on its site (2015 and 2018 to 2025), and together they print 2011 to 2025. The figures are
 * in `data/places/south-ossetia/statistics-office.csv`, as printed (money in thousand roubles,
 * housing in thousand square metres), each column one row of one table. The file is written by
 * `pnpm run statistics:printed --write` from the books themselves
 * (config/statistics/printed-so.ts), and the book and page of every figure are in
 * `so-readings.json`; how each is counted, and what limits it, is in
 * config/statistics/series-notes-so.ts.
 *
 * A year is taken from the newest book that prints it. A cell is left empty, and reported at
 * import, where no book prints a figure that holds: the aid received in 2020 is printed as
 * 63,022,249 beside total revenue of 7,674,475; the housing stock of 2023 as 1,872 beside parts
 * that add up to 1,972; the registered unemployed of 2024 as "…". The budget's table begins with
 * 2013 and the housing table with 2012.
 */
import { bodySite } from "@/lib/config/bodies";
import type { PartYearPeriod } from "@/lib/config/statistics/part-year";
import { SO_BOOKS } from "@/lib/config/statistics/printed-so";
import READINGS from "./so-readings.json";

/** The office's own site, read from the office's body; every file and post below is on it. */
const OFFICE_SITE = bodySite("rso.statistics");

const PLACE = { scheme: "wikidata", column: "place" } as const;

/** The compendium for 2025, as the office's site serves it. */
export const SO_COMPENDIUM = `${OFFICE_SITE}/wp-content/uploads/2026/06/spravochnik-za-2025-g.pdf`;
/** The post that announces it, a page for people. */
export const SO_COMPENDIUM_POST = `${OFFICE_SITE}/statisticheskij-sbornik-za-2025-god/`;

/** Thousand roubles as printed, held in millions. */
const THOUSANDS = 1000;

interface PrintedColumn {
  metric: string;
  column: string;
  /** Its table in the newest book; an older one may number it otherwise. */
  table: string;
  divideBy?: number;
  /** Some year of it is printed nowhere, or only as a figure that does not hold. */
  mayBeBlank?: boolean;
}

/** The pages a reader checks a file's figures on: every year's own, and the newest year's first. */
const pagesOf = (columns: readonly PrintedColumn[], file: keyof typeof READINGS) => {
  const held: Record<string, Record<string, number[]>> = READINGS[file];
  return Object.fromEntries(
    columns.map(({ metric, column, table }) => {
      const readings = Object.entries(held[column]!).map(([year, [edition, page]]) => ({
        year: Number(year),
        page: `${SO_BOOKS.find((b) => b.year === edition)!.url}#page=${page}`,
      }));
      return [metric, { code: `table ${table}`, page: readings.at(-1)!.page, readings }];
    }),
  );
};

const optionsOf = (columns: readonly PrintedColumn[]) => ({
  place: PLACE,
  yearColumn: "year",
  facts: columns.map(({ metric, column, divideBy, mayBeBlank }) => ({
    metric,
    column,
    ...(divideBy ? { divideBy } : {}),
    ...(mayBeBlank ? { mayBeBlank } : {}),
  })),
});

const SERIES: readonly PrintedColumn[] = [
  { metric: "population.on_31_december", column: "present_population", table: "1.1" },
  { metric: "population.births", column: "live_births", table: "1.7" },
  { metric: "population.deaths", column: "deaths", table: "1.7" },
  { metric: "population.net_migration", column: "net_migration", table: "1.10" },
  { metric: "population.marriages", column: "marriages", table: "1.7" },
  { metric: "population.divorces", column: "divorces", table: "1.7" },
  { metric: "work.employed", column: "employed", table: "2.1" },
  {
    metric: "work.registered_unemployed",
    column: "registered_unemployed",
    table: "2.4",
    mayBeBlank: true,
  },
  { metric: "work.mean_wage_rub", column: "mean_monthly_wage_rub", table: "3.1" },
  { metric: "income.pensioners", column: "pensioners", table: "3.2" },
  { metric: "income.mean_pension_rub", column: "mean_monthly_pension_rub", table: "3.2" },
  { metric: "housing.floor_space", column: "housing_thousand_m2", table: "3.3", mayBeBlank: true },
  { metric: "education.preschool_children", column: "preschool_children", table: "4.1" },
  { metric: "education.schools", column: "schools", table: "4.1" },
  { metric: "education.pupils", column: "pupils", table: "4.1" },
  { metric: "education.teachers", column: "teachers", table: "4.1" },
  { metric: "education.school_leavers", column: "school_leavers", table: "4.1" },
  { metric: "education.vocational_students", column: "vocational_students", table: "4.1" },
  { metric: "education.university_students", column: "university_students", table: "4.4" },
  { metric: "health.physicians", column: "physicians", table: "6.1" },
  { metric: "health.hospital_beds", column: "hospital_beds", table: "6.1" },
  { metric: "crime.registered_offences", column: "registered_crimes", table: "7.1" },
  { metric: "economy.gdp_rub", column: "gdp_thousand_rub", table: "9", divideBy: THOUSANDS },
  { metric: "agriculture.cows", column: "cows", table: "11.14" },
  {
    metric: "economy.government.revenue_rub",
    column: "budget_revenue_thousand_rub",
    table: "17.1",
    divideBy: THOUSANDS,
    mayBeBlank: true,
  },
  {
    metric: "economy.government.aid_received_rub",
    column: "budget_aid_russia_thousand_rub",
    table: "17.1",
    divideBy: THOUSANDS,
    mayBeBlank: true,
  },
  {
    metric: "economy.government.expenditure_rub",
    column: "budget_expenditure_thousand_rub",
    table: "17.1",
    divideBy: THOUSANDS,
    mayBeBlank: true,
  },
];

export const SO_SERIES_KEY = "so-statistics-office";

/** The source's options, and each measure's own page of the book each year was read in. */
export const SO_SERIES = {
  options: optionsOf(SERIES),
  pages: pagesOf(SERIES, "statistics-office.csv"),
};

/**
 * The same books by district: the city of Tskhinval and the four districts, each named by its
 * Wikidata item, in `data/places/south-ossetia/statistics-office-districts.csv`. The office
 * prints the town of Kvaisa on a line of its own beside "Dzau district (without the town of
 * Kvaisa)" in tables 1.2 and 3.2, and until 2018 in table 3.3; the district's figure in the file
 * is the two lines added, and the note on each series says so. Table 1.2 gives the districts'
 * population for one day, the end of the book's year, so 2011 to 2014, 2016 and 2017, for which
 * the site has no book, are empty and reported at import. Where the newest book's figures do not
 * add up to the territory's and an older book prints the one that does, the older is taken.
 */
const DISTRICT_SERIES: readonly PrintedColumn[] = [
  { metric: "population.unit.residents", column: "residents", table: "1.2", mayBeBlank: true },
  { metric: "population.unit.births", column: "live_births", table: "1.7" },
  { metric: "population.unit.deaths", column: "deaths", table: "1.7" },
  {
    metric: "population.unit.net_migration",
    column: "net_migration",
    table: "1.10",
    mayBeBlank: true,
  },
  { metric: "population.unit.marriages", column: "marriages", table: "1.7" },
  { metric: "population.unit.divorces", column: "divorces", table: "1.7" },
  { metric: "income.unit.pensioners", column: "pensioners", table: "3.2", mayBeBlank: true },
  {
    metric: "housing.unit.floor_space",
    column: "housing_thousand_m2",
    table: "3.3",
    mayBeBlank: true,
  },
  {
    metric: "education.unit.preschool_children",
    column: "preschool_children",
    table: "4.2, 4.3",
    mayBeBlank: true,
  },
  { metric: "education.unit.schools", column: "schools", table: "4.2, 4.3" },
  { metric: "education.unit.pupils", column: "pupils", table: "4.2, 4.3" },
  { metric: "education.unit.teachers", column: "teachers", table: "4.2, 4.3" },
  { metric: "education.unit.school_leavers", column: "school_leavers", table: "4.2, 4.3" },
  { metric: "agriculture.unit.cows", column: "cows", table: "11.14" },
];

export const SO_DISTRICT_SERIES_KEY = "so-statistics-office-districts";

export const SO_DISTRICT_SERIES = {
  options: optionsOf(DISTRICT_SERIES),
  pages: pagesOf(DISTRICT_SERIES, "statistics-office-districts.csv"),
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
