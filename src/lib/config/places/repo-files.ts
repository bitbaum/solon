/**
 * The Places data kept in this repository, and the source each file is a
 * retrieval of. A merge that changes one is imported into production by
 * `.github/workflows/places-data.yml` (`pnpm run places:import-files`), so a
 * file edited here reaches the site without anyone remembering to load it.
 *
 * In the order they import: a file that builds on another comes after it
 * (Liechtenstein's communes before what is levied in them).
 * `src/lib/config/__tests__/places-repo-files.test.ts` holds every file under
 * `data/places/` to exactly one row here, and every row to a real source.
 */
export const PLACES_REPO_FILES: readonly { source: string; file: string }[] = [
  { source: "world-country-registry", file: "data/places/world/countries.json" },
  { source: "world-subdivisions", file: "data/places/world/subdivisions.json" },
  { source: "li-constitution-communes", file: "data/places/liechtenstein/communes.json" },
  { source: "li-income-tax", file: "data/places/liechtenstein/income-tax.json" },
  { source: "li-communal-surcharges", file: "data/places/liechtenstein/communal-surcharges.csv" },
  { source: "li-communal-tax-steps", file: "data/places/liechtenstein/tax-steps.csv" },
  {
    source: "zurich-postcode-quarters",
    file: "data/places/switzerland/zurich-postcode-quarters.csv",
  },
  {
    source: "li-government-expenditure",
    file: "data/places/liechtenstein/government-expenditure.csv",
  },
  { source: "li-fiscal-ratio", file: "data/places/liechtenstein/fiscal-ratio.csv" },
  { source: "ee-ehak-units", file: "data/places/estonia/administrative-units.json" },
  { source: "so-constitution-units", file: "data/places/south-ossetia/administrative-units.json" },
  { source: "so-statistics-office", file: "data/places/south-ossetia/statistics-office.csv" },
  {
    source: "so-statistics-office-districts",
    file: "data/places/south-ossetia/statistics-office-districts.csv",
  },
  {
    source: "so-statistics-office-part-year",
    file: "data/places/south-ossetia/statistics-office-part-year.csv",
  },
  { source: "il-cbs-localities", file: "data/places/israel/localities.json" },
  { source: "ee-income-tax", file: "data/places/estonia/income-tax.json" },
  { source: "us-census-units", file: "data/places/united-states/administrative-units.json" },
  { source: "ua-katotth-units", file: "data/places/ukraine/administrative-units.json" },
  { source: "ru-constitution-subjects", file: "data/places/russia/administrative-units.json" },
  { source: "lv-atvk-units", file: "data/places/latvia/administrative-units.json" },
  { source: "lt-stat-units", file: "data/places/lithuania/administrative-units.json" },
  { source: "by-wikidata-units", file: "data/places/belarus/administrative-units.json" },
  { source: "kr-legal-dong-units", file: "data/places/south-korea/administrative-units.json" },
  { source: "kp-wikidata-units", file: "data/places/north-korea/administrative-units.json" },
  { source: "sg-wikidata-units", file: "data/places/singapore/administrative-units.json" },
  { source: "nl-cbs-units", file: "data/places/netherlands/administrative-units.json" },
  { source: "be-statbel-units", file: "data/places/belgium/administrative-units.json" },
  { source: "br-ibge-units", file: "data/places/brazil/administrative-units.json" },
  { source: "ar-ign-units", file: "data/places/argentina/administrative-units.json" },
  { source: "cl-bcn-units", file: "data/places/chile/administrative-units.json" },
  { source: "it-istat-units", file: "data/places/italy/administrative-units.json" },
  { source: "at-statistik-units", file: "data/places/austria/administrative-units.json" },
  {
    source: "us-census-county-boundaries",
    file: "data/places/united-states/county-boundaries.json",
  },
  { source: "us-federal-income-tax", file: "data/places/united-states/federal-income-tax.json" },
  { source: "wy-income-tax", file: "data/places/united-states/wyoming-income-tax.json" },
  // After the states it runs between (us-census-units).
  {
    source: "us-irs-state-migration",
    file: "data/places/united-states/state-to-state-moves.json",
  },
  { source: "ch-cantonal-tax-steps", file: "data/places/switzerland/tax-steps.csv" },
  { source: "ch-church-tariffs", file: "data/places/switzerland/church-tariffs.json" },
  { source: "ch-per-head-taxes", file: "data/places/switzerland/per-head-taxes.json" },
  { source: "ch-cantonal-adjustments", file: "data/places/switzerland/cantonal-adjustments.json" },
  { source: "estv-tax-localities", file: "data/places/switzerland/tax-localities.json" },
  {
    source: "ch-bfs-communes-population",
    file: "data/places/switzerland/communes-population.csv",
  },
  { source: "ch-bfs-federal-votes", file: "data/places/switzerland/federal-votes.csv" },
  {
    source: "ch-bfs-communes-elections",
    file: "data/places/switzerland/communes-elections.csv",
  },
  { source: "ch-bfs-communes-jobs", file: "data/places/switzerland/communes-jobs.csv" },
  { source: "ch-bfs-communes-housing", file: "data/places/switzerland/communes-housing.csv" },
  { source: "vs-income-tax", file: "data/places/switzerland/valais-income-tax.json" },
  { source: "vd-income-tax-limit", file: "data/places/switzerland/vd-income-tax-limit.csv" },
  {
    source: "vd-income-tax-reduction",
    file: "data/places/switzerland/vd-income-tax-reduction.csv",
  },
];
