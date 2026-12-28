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
const PLACE = { scheme: "wikidata", column: "place" } as const;

/** The compendium for 2025, as the office's site serves it. */
export const SO_COMPENDIUM =
  "https://ugosstat.ru/wp-content/uploads/2026/06/spravochnik-za-2025-g.pdf";
/** The post that announces it, a page for people. */
export const SO_COMPENDIUM_POST = "https://ugosstat.ru/statisticheskij-sbornik-za-2025-god/";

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
