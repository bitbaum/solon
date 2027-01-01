import type { Rounding } from "@/lib/tax-model";
import { alpha3Of } from "@/lib/config/world/countries";
import { COUNTRY_PACKS } from "./countries";
import { COUNTRY_SCHEME } from "./identifier-schemes";
import {
  EUROSTAT_FROM_YEAR,
  EUROSTAT_GOV_COUNTRIES,
  EUROSTAT_PUBLISHER,
  EUROSTAT_REQUESTS,
  seriesOf,
} from "@/lib/config/budgets/eurostat";
import { COUNTRIES } from "@/lib/config/world/countries";
import { WORLD_PACK } from "./countries/world";
import {
  EUROSTAT_KEY,
  OECD_KEY,
  OECD_MEMBERS,
  WORLD_BANK_KEY,
  WORLD_SUBDIVISIONS_KEY,
} from "./world";
import { LI_SERIES, LI_SERIES_KEY } from "./li-series";
import {
  SO_COMPENDIUM_POST,
  SO_DISTRICT_SERIES,
  SO_DISTRICT_SERIES_KEY,
  SO_PART_YEAR_POST,
  SO_PART_YEAR_SERIES,
  SO_PART_YEAR_SERIES_KEY,
  SO_SERIES,
  SO_SERIES_KEY,
} from "./so-series";
import { METRICS } from "./metrics";
import { EUROSTAT_REGIONAL_PUBLISHER, REGIONAL_REQUESTS } from "./regional-metrics";
import { UNITS } from "./units";
import type { SourceInput } from "./schema";

/** The calculator rounds taxable income down to CHF 100 before a tariff applies… */
const HUNDRED = { base: 100 };
/** …and in some cantons a couple's divided income too, applying its rate to the whole. */
const HUNDRED_DIVIDED = { base: 100, divided: 100 };

/**
 * Cantons whose income tax the Swiss model expresses (one basic tariff, a
 * couple's income divided by the canton's divisor where it splits, times the
 * canton's and the commune's multipliers), by the tax calculator's canton code,
 * with their FSO number and how the calculator rounds the income (measured
 * 2026-10-01 at uneven incomes; Solothurn and Graubünden do not round). Each
 * reproduces the calculator to the franc at CHF 60,000, 100,000 and 250,000,
 * single and married, for 2025 and 2026, in two communes (checked 2026-09-30;
 * Aargau, Solothurn, Graubünden and Neuchâtel, which split, 2026-10-01;
 * Fribourg, whose tariff gives average rates, and Ticino, whose tariff states
 * the tax at each step, 2026-10-01, also at CHF 30,000; Glarus, Nidwalden,
 * Schaffhausen and Vaud, which round the divided income, 2026-10-01, also at
 * uneven incomes, Vaud with its cantonal reduction from
 * vd-income-tax-reduction; Uri and Obwalden, whose tariff is a flat rate,
 * Basel-Landschaft, whose tariff is a formula, and Schwyz, whose communes
 * have a tariff of their own, 2026-10-01, at CHF 23,456 to 777,777).
 * Thurgau, St. Gallen and Appenzell Innerrhoden, whose communes levy one
 * rate except seven whose rates depend on the locality (LOCALITY_COMMUNES),
 * and Geneva, with its cantonal adjustments (ch-cantonal-adjustments), match
 * the calculator's whole bill in every commune and locality, 2026-10-30.
 * Valais, whose tables the calculator reads at an indexed income (one index
 * for the canton, one per commune) with a couple's rebate and a minimum tax
 * (vs-income-tax), matches it in every commune, 2026-10-30.
 */
export const MODELLED_CANTONS: Record<string, { fso: string; rounding?: Rounding }> = {
  ZH: { fso: "1", rounding: HUNDRED },
  BE: { fso: "2", rounding: HUNDRED },
  LU: { fso: "3", rounding: HUNDRED },
  UR: { fso: "4" },
  SZ: { fso: "5", rounding: HUNDRED_DIVIDED },
  OW: { fso: "6", rounding: HUNDRED },
  NW: { fso: "7", rounding: HUNDRED_DIVIDED },
  GL: { fso: "8", rounding: HUNDRED_DIVIDED },
  ZG: { fso: "9", rounding: HUNDRED },
  FR: { fso: "10", rounding: HUNDRED },
  SO: { fso: "11" },
  BS: { fso: "12", rounding: HUNDRED },
  BL: { fso: "13" },
  SH: { fso: "14", rounding: HUNDRED_DIVIDED },
  AR: { fso: "15", rounding: HUNDRED },
  AI: { fso: "16", rounding: HUNDRED },
  SG: { fso: "17", rounding: HUNDRED },
  GR: { fso: "18" },
  AG: { fso: "19", rounding: HUNDRED },
  TG: { fso: "20", rounding: HUNDRED },
  TI: { fso: "21", rounding: HUNDRED },
  VD: { fso: "22", rounding: HUNDRED_DIVIDED },
  NE: { fso: "24", rounding: HUNDRED_DIVIDED },
  VS: { fso: "23", rounding: HUNDRED },
  GE: { fso: "25", rounding: HUNDRED },
  JU: { fso: "26", rounding: HUNDRED },
};
const modelledCantons = Object.fromEntries(
  Object.entries(MODELLED_CANTONS).map(([code, { fso }]) => [
    code,
    { scheme: "bfs_canton", value: fso },
  ]),
);
const cantonRounding = Object.fromEntries(
  Object.entries(MODELLED_CANTONS).flatMap(([code, { rounding }]) =>
    rounding ? [[code, rounding]] : [],
  ),
);
/**
 * The tax calculator's household groups, for income and wealth tables alike.
 * Single people with children are taxed on the married tariff; the model's
 * "single" is a single person without children. A couple's income is the one
 * the calculator divides. Vaud has no table for single people without
 * children; the calculator taxes them on its cohabiting table (divisor 1).
 */
const SCALE_VARIANTS = [
  { variant: "single", group: "LEDIG_OHNE_KINDER", fallbackGroup: "LEDIG_KONKUBINAT" },
  { variant: "married", group: "VERHEIRATET", divided: true },
];

/**
 * How the calculator's table types read. Confirmed 2026-10-01: a BUND table's
 * Taxes is the tax the tariff states at each step, and the calculator keeps it
 * where the rates below would give another amount (Ticino; the federal
 * tariff's top). Fribourg's tables give average rates, and a couple's table of
 * its own. Uri's and Obwalden's tables are one flat rate, Basel-Landschaft's a
 * formula per piece of income.
 */
const SCALE_TABLE_TYPES = {
  BUND: "stepped",
  ZUERICH: "widths",
  FREIBURG: "average",
  FLATTAX: "flat",
  FORMEL: "formula",
} as const;

/**
 * The calculator rounds taxable wealth down to CHF 1,000 before every
 * modelled canton's tariff but Uri's, Solothurn's and Geneva's (measured
 * 2026-10-30 in each canton's first commune: CHF 1,234,000, 1,234,099,
 * 1,234,100, 1,234,567 and 1,234,999 give the same tax, and 1,235,000 more;
 * in Uri and Solothurn the tax moves within those, so the wealth as entered
 * reproduces it, as in Geneva at CHF 150,000 to 5 million).
 */
const WEALTH_ROUNDING = Object.fromEntries(
  Object.keys(MODELLED_CANTONS)
    .filter((code) => !["UR", "SO", "GE"].includes(code))
    .map((code) => [code, { base: 1000 }]),
);

/**
 * Where a church's rates apply to something other than the canton's basic
 * tax, by canton code, as the calculator applies them (measured 2026-10-30,
 * single and married, income and wealth). Uri's churches levy their rate on a
 * share of taxable income and wealth, and Basel-Landschaft's Reformed and
 * Christian Catholic churches theirs on income and wealth themselves: those
 * tariffs are kept by hand in `ch-church-tariffs` instead. Jura's churches
 * levy theirs on the cantonal tax: their rates are scaled by the canton's
 * multiplier (`tax.church.scale`).
 */
const CHURCH_BASE_ELSEWHERE = {
  reformed: ["UR", "BL"],
  catholic: ["UR"],
  christ_catholic: ["UR", "BL"],
} as const;
const churchTariffs = (prefix: string) =>
  Object.entries(CHURCH_BASE_ELSEWHERE).map(([denomination, notFor]) => ({
    metric: `${prefix}.${denomination}`,
    notFor: [...notFor],
  }));
const CHURCH_ON_CANTONAL_TAX = ["JU"];

/**
 * Communes whose rates depend on the locality, as the calculator applies
 * them (measured 2026-10-30 over every locality of Thurgau, St. Gallen and
 * Appenzell Innerrhoden, 644 in 160 communes): Appenzell and Schwende-Rüte,
 * whose school districts differ; Au, whose Heerbrugg belongs to other school
 * communes; Oberbüren, Waldkirch, Oberriet and Niederhelfenschwil, whose
 * parishes differ. Their localities carry the rates (`estv-tax-localities`).
 */
const LOCALITY_COMMUNES = ["3101", "3112", "3231", "3254", "3423", "3424", "3444"] as const;

/** Zürich's communes come from the canton's own publication (zurich-municipal-multipliers). */
const ESTV_COMMUNE_CANTONS = Object.keys(MODELLED_CANTONS).filter((code) => code !== "ZH");

/**
 * The source registry: one entry per dataset — publisher, licence, cadence and
 * the adapter that reads it (§8.2). Each importer's first task is to confirm
 * the access path, format and licence, then record them here.
 */
/**
 * The World Bank's indicators: every live metric whose statistic names the
 * World Bank's reader, so the series code lives once, on the metric. A
 * percentage becomes a ratio; a rate stays as published.
 */
const WDI_INDICATORS = METRICS.flatMap((metric) =>
  !("retired" in metric) && metric.statistic?.series.read === "worldbank_indicators"
    ? [
        {
          code: metric.statistic.series.code,
          ...(metric.statistic.series.database
            ? { database: metric.statistic.series.database }
            : {}),
          metric: metric.key,
          divideBy:
            metric.statistic.series.divideBy ?? (UNITS[metric.unit].publishedAsPercent ? 100 : 1),
        },
      ]
    : [],
);

/**
 * The OECD's series: every live metric whose statistic names the OECD's
 * reader, with its dataflow, measure and data key (`{iso3}` stands for the
 * countries' codes). The key lives on the metric because every dataflow
 * orders its dimensions its own way.
 */
const OECD_SERIES = METRICS.flatMap((metric) =>
  !("retired" in metric) &&
  metric.statistic?.series.read === "oecd_sdmx" &&
  metric.statistic.series.measure &&
  metric.statistic.series.key
    ? [
        {
          flow: metric.statistic.series.code,
          key: metric.statistic.series.key,
          measure: metric.statistic.series.measure,
          match: metric.statistic.series.match ?? {},
          metric: metric.key,
          divideBy: UNITS[metric.unit].publishedAsPercent ? 100 : 1,
        },
      ]
    : [],
);

/**
 * The packs a national-statistics source writes to: the world pack first (its
 * batches are checked against it), then every pack that holds one of the
 * countries in depth. A country's figures land on its place wherever that
 * place lives, found by its ISO 3166-1 code.
 */
const packsOf = (countries: readonly string[]): string[] => [
  WORLD_PACK,
  ...COUNTRY_PACKS.flatMap((p) =>
    p.key !== WORLD_PACK && p.region && countries.includes(p.region) ? [p.key] : [],
  ),
];
const country = (a2: string) => ({ scheme: COUNTRY_SCHEME, value: a2 });

/** The OECD's series for every member, one request a series (their codes joined with "+"). */
const oecdSource = (members: readonly string[]): SourceInput => ({
  key: OECD_KEY,
  // One source a country until 2026-11-12: rows read then keep their key.
  formerKeys: members.map((a2) => `oecd-tax-${a2.toLowerCase()}`),
  publisher: "OECD",
  dataset: "OECD Tax Database, Revenue Statistics and Government at a Glance",
  homepage: "https://www.oecd.org/en/data/datasets/oecd-tax-database.html",
  licence: "CC-BY-4.0",
  attribution: {
    en: "OECD Tax Database (CC BY 4.0)",
    de: "OECD-Steuerdatenbank (CC BY 4.0)",
    fr: "Base de données fiscales de l'OCDE (CC BY 4.0)",
    it: "Banca dati fiscale dell'OCSE (CC BY 4.0)",
    ru: "Налоговая база данных ОЭСР (CC BY 4.0)",
  },
  // Yearly tables, revised through the year.
  cadence: "0 4 10 * *",
  adapter: "oecd_sdmx",
  options: {
    countries: members.map((a2) => ({ code: alpha3Of(a2), place: country(a2) })),
    fromYear: 2000,
    series: OECD_SERIES.map(({ flow, key, measure, match, metric, divideBy }) => ({
      flow,
      key: key.replace("{iso3}", members.map(alpha3Of).join("+")),
      measure,
      match,
      metric,
      divideBy,
    })),
  },
  packs: packsOf(members),
});

/**
 * Eurostat's government finance for every country it covers: every category
 * of the budget taxonomies, in per cent of GDP (src/lib/config/budgets/eurostat.ts),
 * one request a dataset.
 */
const eurostatSource = (countries: readonly string[]): SourceInput => ({
  key: EUROSTAT_KEY,
  // One source a country until 2026-11-12: rows read then keep their key.
  formerKeys: countries.map((a2) => `eurostat-gov-${a2.toLowerCase()}`),
  publisher: EUROSTAT_PUBLISHER,
  dataset: "Government finance statistics: main aggregates and expenditure by function (COFOG)",
  homepage: "https://ec.europa.eu/eurostat/web/government-finance-statistics",
  licence: "LicenseRef-eurostat-reuse",
  attribution: {
    en: "Eurostat, government finance statistics (gov_10a_main, gov_10a_exp)",
    de: "Eurostat, Statistik der Staatsfinanzen (gov_10a_main, gov_10a_exp)",
    fr: "Eurostat, statistiques de finances publiques (gov_10a_main, gov_10a_exp)",
    it: "Eurostat, statistiche di finanza pubblica (gov_10a_main, gov_10a_exp)",
    ru: "Евростат, статистика государственных финансов (gov_10a_main, gov_10a_exp)",
  },
  // Yearly tables, notified in April and October.
  cadence: "0 4 11 * *",
  adapter: "eurostat_json",
  options: {
    geos: countries.map((a2) => ({ code: EUROSTAT_GOV_COUNTRIES[a2]!, place: country(a2) })),
    fromYear: EUROSTAT_FROM_YEAR,
    requests: EUROSTAT_REQUESTS.map((r) => ({
      dataset: r.dataset,
      dimension: r.dimension,
      filters: r.filters,
      series: seriesOf(r).map((s) => ({ ...s, divideBy: r.divideBy })),
    })),
  },
  packs: packsOf(countries),
});

/** The World Bank's indicators for every country, one request an indicator (`country/all`). */
const worldBankSource = (countries: readonly string[]): SourceInput => ({
  key: WORLD_BANK_KEY,
  // One source a country until 2026-11-12: rows read then keep their key.
  formerKeys: countries.map((a2) => `worldbank-wdi-${a2.toLowerCase()}`),
  // Read by the box: the API refused its address (HTTP 403) on 2026-11-10 and answered every one
  // of these requests 200 again on 2026-12-01, when the runner that read it in between had stopped.
  publisher: "World Bank",
  dataset: "World Development Indicators and Worldwide Governance Indicators",
  homepage: "https://datacatalog.worldbank.org/search/dataset/0037712",
  licence: "CC-BY-4.0",
  attribution: {
    en: "World Bank, World Development Indicators and Worldwide Governance Indicators, 2026 Update (www.govindicators.org) (CC BY 4.0)",
    de: "Weltbank, World Development Indicators und Worldwide Governance Indicators, Aktualisierung 2026 (www.govindicators.org) (CC BY 4.0)",
    fr: "Banque mondiale, World Development Indicators et Worldwide Governance Indicators, mise à jour 2026 (www.govindicators.org) (CC BY 4.0)",
    it: "Banca mondiale, World Development Indicators e Worldwide Governance Indicators, aggiornamento 2026 (www.govindicators.org) (CC BY 4.0)",
    ru: "Всемирный банк, World Development Indicators и Worldwide Governance Indicators, обновление 2026 (www.govindicators.org) (CC BY 4.0)",
  },
  // Monthly: the World Bank revises its indicators several times a year.
  cadence: "0 4 25 * *",
  adapter: "worldbank_indicators",
  options: {
    countries: countries.map((a2) => ({ code: a2, place: country(a2) })),
    fromYear: 1990,
    indicators: WDI_INDICATORS,
  },
  packs: packsOf(countries),
});

export const SOURCES: readonly SourceInput[] = [
  {
    // Confirmed 2026-09-29: CSV from the register's public API, no key;
    // opendata.swiss dataset "historisiertes-gemeindeverzeichnis-der-schweiz",
    // terms_open. Every unit valid on the date, with its validity and parent.
    key: "bfs-communes-snapshot",
    publisher: "Federal Statistical Office (FSO)",
    dataset: "Official commune register of Switzerland, historicised: snapshot on a date",
    homepage: "https://www.agvchapp.bfs.admin.ch/",
    licence: "LicenseRef-opendata-swiss-open",
    attribution: {
      en: "Federal Statistical Office (FSO), official commune register of Switzerland",
      de: "Bundesamt für Statistik (BFS), Amtliches Gemeindeverzeichnis der Schweiz",
      fr: "Office fédéral de la statistique (OFS), Répertoire officiel des communes de Suisse",
    },
    cadence: "0 4 2 * *",
    adapter: "bfs_communes_snapshot",
    options: {
      url: "https://www.agvchapp.bfs.admin.ch/api/communes/snapshot?date={date}",
      historyFrom: "2021-01-01",
      root: { scheme: "iso_3166_1", value: "CH" },
      levels: [
        { registerLevel: 1, level: "canton", scheme: "bfs_canton" },
        { registerLevel: 2, level: "district", scheme: "bfs_district" },
        {
          registerLevel: 3,
          level: "municipality",
          scheme: "bfs_municipality",
          versionScheme: "bfs_municipality_version",
        },
      ],
      // Cantons by FSO number, with the languages of their names in the order
      // the register lists a multilingual one ("Bern / Berne").
      include: {
        "1": ["de"],
        "2": ["de", "fr"],
        "3": ["de"],
        "4": ["de"],
        "5": ["de"],
        "6": ["de"],
        "7": ["de"],
        "8": ["de"],
        "9": ["de"],
        "10": ["fr", "de"],
        "11": ["de"],
        "12": ["de"],
        "13": ["de"],
        "14": ["de"],
        "15": ["de"],
        "16": ["de"],
        "17": ["de"],
        "18": ["de", "it", "rm"],
        "19": ["de"],
        "20": ["de"],
        "21": ["it"],
        "22": ["fr"],
        "23": ["fr", "de"],
        "24": ["fr"],
        "25": ["fr"],
        "26": ["fr"],
      },
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-29: same API and terms. Imported after the snapshots,
    // so both ends of every merger since `historyFrom` are known places.
    key: "bfs-communes-mutations",
    publisher: "Federal Statistical Office (FSO)",
    dataset: "Official commune register of Switzerland, historicised: mutations",
    homepage: "https://www.agvchapp.bfs.admin.ch/",
    licence: "LicenseRef-opendata-swiss-open",
    attribution: {
      en: "Federal Statistical Office (FSO), official commune register of Switzerland",
      de: "Bundesamt für Statistik (BFS), Amtliches Gemeindeverzeichnis der Schweiz",
      fr: "Office fédéral de la statistique (OFS), Répertoire officiel des communes de Suisse",
    },
    cadence: "30 4 2 * *",
    adapter: "bfs_communes_mutations",
    options: {
      url: "https://www.agvchapp.bfs.admin.ch/api/communes/mutations?includeTerritoryExchange=false&startPeriod={from}&endPeriod={to}",
      historyFrom: "2021-01-01",
      scheme: "bfs_municipality",
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-29: GeoJSON from the city's WFS, no key; dataset
    // "geo_statistische_quartiere" on data.stadt-zuerich.ch, CC0. 34 quarters
    // in 12 districts, each feature carrying its district.
    key: "zurich-statistical-quarters",
    publisher: "City of Zürich",
    dataset: "Statistische Quartiere",
    homepage: "https://data.stadt-zuerich.ch/dataset/geo_statistische_quartiere",
    licence: "CC0-1.0",
    attribution: {
      en: "City of Zürich, statistical quarters",
      de: "Stadt Zürich, Statistische Quartiere",
    },
    cadence: "0 4 15 1 *",
    adapter: "geojson_tiers",
    options: {
      url: "https://www.ogd.stadt-zuerich.ch/wfs/geoportal/Statistische_Quartiere?SERVICE=WFS&VERSION=1.1.0&REQUEST=GetFeature&TYPENAME=adm_statistische_quartiere_map&OUTPUTFORMAT=GeoJSON&SRSNAME=EPSG:4326",
      parent: { scheme: "bfs_municipality", value: "261" },
      locale: "de",
      tiers: [
        { level: "city_district", scheme: "zurich_city_district", code: "knr", name: "kname" },
        {
          level: "statistical_quarter",
          scheme: "zurich_statistical_quarter",
          code: "qnr",
          name: "qname",
        },
      ],
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-29: opendata.swiss dataset
    // "steuerfusse-der-zurcher-gemeinden-fur-naturliche-und-juristische-personen",
    // terms_by. One row per commune and year since 2012. STF_O_KIRCHE1 is the
    // commune's multiplier without church tax; a commune whose school
    // communities levy different rates carries a second rate in STF_O_KIRCHE2,
    // and no single multiplier applies to all of it.
    key: "zurich-municipal-multipliers",
    publisher: "Canton of Zürich, Office for Statistics and Data",
    dataset: "Steuerfüsse der Zürcher Gemeinden – Zeitreihe",
    homepage:
      "https://opendata.swiss/de/dataset/steuerfusse-der-zurcher-gemeinden-fur-naturliche-und-juristische-personen",
    licence: "LicenseRef-opendata-swiss-by",
    attribution: {
      en: "Canton of Zürich, Office for Statistics and Data: municipal tax multipliers",
      de: "Kanton Zürich, Amt für Statistik und Daten: Gemeindesteuerfüsse",
    },
    cadence: "0 5 1 * *",
    adapter: "csv_facts",
    options: {
      url: "https://www.web.statistik.zh.ch/ogd/data/steuerfuesse/kanton_zuerich_stf_timeseries.csv",
      place: { scheme: "bfs_municipality", column: "BFSNR" },
      yearColumn: "YEAR",
      fromYear: 2021,
      facts: [{ metric: "tax.multiplier", column: "STF_O_KIRCHE1", divideBy: 100 }],
      skipUnless: [
        {
          column: "STF_O_KIRCHE2",
          equals: "0",
          reason: "the commune levies more than one rate; which applies depends on the address",
        },
      ],
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-29: the tax calculator's "tax scales" export, one POST
    // per year for group 88 (every canton's main place, each row also carrying
    // the federal tariff). Tariffs are enacted law (DBG Art. 36, cantonal tax
    // acts), unprotected under Art. 5 URG. ESTV answers for unpublished years
    // with other years' figures, so the adapter asks the year range first.
    key: "estv-income-tax-scales",
    publisher: "Swiss Federal Tax Administration (ESTV)",
    dataset: "Tax calculator: tax scales",
    homepage: "https://swisstaxcalculator.estv.admin.ch/#/taxdata/tax-scales",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Swiss Federal Tax Administration, tax calculator: tax scales",
      de: "Eidgenössische Steuerverwaltung, Steuerrechner: Steuertarife",
    },
    cadence: "0 5 2 * *",
    adapter: "estv_tax_scales",
    options: {
      url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_exportManyTaxScales",
      yearRange: {
        url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_getTaxYearRange",
        calculator: 1,
      },
      taxGroup: 88,
      fromYear: 2021,
      taxType: "EINKOMMENSSTEUER",
      targets: [
        {
          target: "BUND",
          metric: "tax.income.tariff",
          place: { scheme: "iso_3166_1", value: "CH" },
          rounding: HUNDRED,
          // DBG Art. 36 para. 3: amounts below CHF 25 are not levied.
          minimum: 25,
        },
        {
          target: "KANTON",
          metric: "tax.income.tariff.basic",
          cantons: modelledCantons,
          divisor: { metric: "tax.income.divisor" },
          cantonRounding,
          alsoAs: [
            { metric: "tax.income.tariff.communal", unless: "GEMEINDE" },
            ...churchTariffs("tax.church.tariff"),
          ],
        },
        {
          // Schwyz's and Valais's communes have their own tariff.
          target: "GEMEINDE",
          metric: "tax.income.tariff.communal",
          cantons: modelledCantons,
          divisor: { metric: "tax.income.divisor" },
          cantonRounding,
        },
      ],
      variants: SCALE_VARIANTS,
      everyVariantGroup: "ALLE",
      tableTypes: SCALE_TABLE_TYPES,
      splittingBuiltIn: ["FREIBURG"],
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-10-30: the same export's wealth tables (VERMOEGENSSTEUER),
    // one basic tariff per canton, in the same table types and household
    // groups; the allowance is the tariff's first step at 0. Rates are per
    // mille of wealth, which the export writes as a percent like income's.
    key: "estv-wealth-tax-scales",
    publisher: "Swiss Federal Tax Administration (ESTV)",
    dataset: "Tax calculator: wealth tax scales",
    homepage: "https://swisstaxcalculator.estv.admin.ch/#/taxdata/tax-scales",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Swiss Federal Tax Administration, tax calculator: tax scales",
      de: "Eidgenössische Steuerverwaltung, Steuerrechner: Steuertarife",
    },
    cadence: "30 5 2 * *",
    adapter: "estv_tax_scales",
    options: {
      url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_exportManyTaxScales",
      yearRange: {
        url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_getTaxYearRange",
        calculator: 1,
      },
      taxGroup: 88,
      fromYear: 2021,
      taxType: "VERMOEGENSSTEUER",
      targets: [
        {
          target: "KANTON",
          metric: "tax.wealth.tariff.basic",
          cantons: modelledCantons,
          cantonRounding: WEALTH_ROUNDING,
          // Neuchâtel divides a couple's wealth by 1.923, as income is divided
          // elsewhere (measured 2026-10-30 at CHF 500,000).
          divisor: { metric: "tax.wealth.divisor" },
          alsoAs: churchTariffs("tax.church.wealth.tariff"),
        },
      ],
      variants: SCALE_VARIANTS,
      everyVariantGroup: "ALLE",
      tableTypes: SCALE_TABLE_TYPES,
    },
    packs: ["switzerland"],
  },
  {
    // Kept by hand: Vaud's tax law cuts the cantonal income tax by a share set
    // each year (LRIPP, RSV 642.12, art. 4: 3.5 % for 2024, 4 % for 2025, 5 %
    // from 2026), which the calculator applies and its exports do not carry.
    // Add each new year's row when the law changes, before importing that
    // year's tariffs; a year without a row is not cut.
    key: "vd-income-tax-reduction",
    publisher: "Canton of Vaud",
    dataset: "Loi sur le revenu des personnes physiques (LRIPP), art. 4",
    homepage: "https://www.lexfind.ch/tolv/258025/fr",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Canton of Vaud, LRIPP art. 4",
      fr: "Canton de Vaud, LRIPP art. 4",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 2 1 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "bfs_canton", column: "canton" },
      yearColumn: "year",
      fromYear: 2021,
      facts: [{ metric: "tax.income.basic.reduction", column: "reduction" }],
    },
    packs: ["switzerland"],
  },
  {
    // Kept by hand, measured: where a church's rate applies to income and
    // wealth themselves rather than to the basic tax (Uri's churches, on 1 %
    // of taxable income and 0.3 per mille of taxable wealth; Basel-Landschaft's
    // Reformed and Christian Catholic churches, a percent of income and per
    // mille of wealth). The calculator applies these (measured 2026-10-30,
    // 2025 and 2026, single and married); the cantons' acts that state them
    // are to be cited here once found. `CHURCH_BASE_ELSEWHERE` keeps the
    // basic tariff from standing in for them.
    key: "ch-church-tariffs",
    publisher: "Swiss Federal Tax Administration (ESTV)",
    dataset: "Tax calculator: church tax bases, measured",
    homepage: "https://swisstaxcalculator.estv.admin.ch/",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Swiss Federal Tax Administration, tax calculator (measured)",
      de: "Eidgenössische Steuerverwaltung, Steuerrechner (gemessen)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 4 1 *",
    adapter: "fixture",
    packs: ["switzerland"],
  },
  {
    // Kept by hand, measured: each canton's fixed per-head tax for a single
    // person and a couple, the church's on top for its members (Uri, Geneva),
    // and Solothurn's communes' own per adult, as the calculator applies them
    // (measured 2026-10-30 for 2025 and 2026, every canton in three communes
    // and every Solothurn commune). Levied under each canton's tax act (for
    // instance Schaffhausen's, SHR 641.100 art. 2, and Solothurn's, BGS
    // 614.11 § 1); the articles that set each amount are to be cited here.
    key: "ch-per-head-taxes",
    publisher: "Swiss Federal Tax Administration (ESTV)",
    dataset: "Tax calculator: per-head taxes, measured",
    homepage: "https://swisstaxcalculator.estv.admin.ch/",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Swiss Federal Tax Administration, tax calculator (measured)",
      de: "Eidgenössische Steuerverwaltung, Steuerrechner (gemessen)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 4 1 *",
    adapter: "fixture",
    packs: ["switzerland"],
  },
  {
    // Kept by hand: what Valais's tax law (StG, SGS 642.1) adds to the
    // exported tables, which are its base tariffs (art. 32, art. 178). The
    // canton and each commune read their tariff at the income divided by an
    // index of their own (art. 32 para. 4; art. 178 para. 5, where each
    // commune's assembly decides how far it follows), `tax.income.index`; a
    // couple's tax is cut by 35 %, at least CHF 680 and at most CHF 4,900, the
    // amounts as indexed and raised by the Grand Council (art. 32 para. 3a,
    // art. 178 para. 3a: CHF 600 and 4,500 in the act); and the cantonal tax
    // is at least CHF 10 (art. 32 para. 6). The indexes and the amounts are
    // measured: every commune at five incomes, single, and two married, for
    // 2025 and 2026, 2026-10-30, to the franc.
    key: "vs-income-tax",
    publisher: "Canton of Valais; Swiss Federal Tax Administration (ESTV)",
    dataset: "Valais income tax: indexes, couple's rebate and minimum tax",
    homepage:
      "https://github.com/bitbaum/solon/blob/main/data/places/switzerland/valais-income-tax.json",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Canton of Valais, tax law (StG) art. 32 and 178; Swiss Federal Tax Administration (measured)",
      de: "Kanton Wallis, Steuergesetz (StG) Art. 32 und 178; Eidgenössische Steuerverwaltung (gemessen)",
      fr: "Canton du Valais, loi fiscale (LF) art. 32 et 178 ; Administration fédérale des contributions (mesuré)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 4 1 *",
    adapter: "fixture",
    packs: ["switzerland"],
  },
  {
    // Kept by hand: what the calculator applies on top of the exported tariffs
    // and multipliers. Geneva: 47.5 and 1 centimes on the cantonal income and
    // wealth tax (LCAC, rsGE D 3 07, art. 2); on income the cantonal tax
    // with its 47.5 centimes is reduced by 12 % and the 1 centime is not
    // (measured 2026-10-30, 2025 and 2026; the act that sets the 12 % is to
    // be cited); and the supplementary wealth tax of LIPP (rsGE D 3 08)
    // art. 59 para. 2, at the law's rates on the brackets the calculator
    // indexes each year (its base wealth table's, measured). Every other
    // canton: no supplementary wealth tax.
    key: "ch-cantonal-adjustments",
    publisher: "Canton of Geneva; Swiss Federal Tax Administration (ESTV)",
    dataset: "Cantonal adjustments to the tax calculator's exports",
    homepage:
      "https://github.com/bitbaum/solon/blob/main/data/places/switzerland/cantonal-adjustments.json",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Republic and Canton of Geneva, LCAC art. 2 and LIPP art. 59; Swiss Federal Tax Administration (measured)",
      fr: "République et canton de Genève, LCAC art. 2 et LIPP art. 59 ; Administration fédérale des contributions (mesuré)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 4 1 *",
    adapter: "fixture",
    packs: ["switzerland"],
  },
  {
    // Kept by hand, measured: the localities of the communes whose rates depend
    // on the locality (LOCALITY_COMMUNES), each with the calculator's own
    // number for it and the rates it applies there (its detailed answer's
    // TaxRates), for 2025 and 2026, measured 2026-10-30. Each locality is a
    // place inside its commune at the level that stands for it.
    key: "estv-tax-localities",
    publisher: "Swiss Federal Tax Administration (ESTV)",
    dataset: "Tax calculator: rates by locality, measured",
    homepage:
      "https://github.com/bitbaum/solon/blob/main/data/places/switzerland/tax-localities.json",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Swiss Federal Tax Administration, tax calculator (measured)",
      de: "Eidgenössische Steuerverwaltung, Steuerrechner (gemessen)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 4 1 *",
    adapter: "fixture",
    packs: ["switzerland"],
  },
  {
    // Kept by hand: in Vaud, cantonal and communal income tax together may not
    // exceed 30 % of taxable income (LICom, RSV 175.21, art. 8 para. 1), which
    // the calculator applies (measured 2021–2026) and its exports do not carry.
    key: "vd-income-tax-limit",
    publisher: "Canton of Vaud",
    dataset: "Loi sur les impôts communaux (LICom), art. 8",
    homepage:
      "https://www.vd.ch/etat-droit-finances/impots/impots-pour-les-individus/les-impots-les-differents-types-dimpots/impot-sur-le-revenu",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Canton of Vaud, LICom art. 8",
      fr: "Canton de Vaud, LICom art. 8",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 2 1 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "bfs_canton", column: "canton" },
      yearColumn: "year",
      fromYear: 2021,
      facts: [{ metric: "tax.income.limit", column: "limit" }],
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-29: the tax calculator's "simple rates" export for
    // group 88; IncomeRateCanton is the canton's own multiplier (Staatssteuerfuss).
    // Commune multipliers come from the cantons' own publications instead.
    key: "estv-canton-multipliers",
    publisher: "Swiss Federal Tax Administration (ESTV)",
    dataset: "Tax calculator: multipliers",
    homepage: "https://swisstaxcalculator.estv.admin.ch/#/taxdata/tax-rates",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Swiss Federal Tax Administration, tax calculator: multipliers",
      de: "Eidgenössische Steuerverwaltung, Steuerrechner: Steuerfüsse",
    },
    cadence: "0 5 2 * *",
    adapter: "estv_simple_rates",
    options: {
      url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_exportManySimpleRates",
      yearRange: {
        url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_getTaxYearRange",
        calculator: 1,
      },
      taxGroup: 88,
      fromYear: 2021,
      fields: [
        { field: "IncomeRateCanton", metric: "tax.multiplier" },
        { field: "FortuneRateCanton", metric: "tax.wealth.multiplier" },
        { field: "IncomeRateCanton", metric: "tax.church.scale", cantons: CHURCH_ON_CANTONAL_TAX },
        {
          field: "FortuneRateCanton",
          metric: "tax.church.wealth.scale",
          cantons: CHURCH_ON_CANTONAL_TAX,
        },
      ],
      divideBy: 100,
      cantons: modelledCantons,
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-30: the same "simple rates" export for group 30, every
    // commune in Switzerland (2,121 in 2025) with its FSO number;
    // IncomeRateCity is the commune's multiplier. Against Zürich's own
    // publication it agrees for 157 of 160 communes: two levy two rates and the
    // export shows one without saying so, and Aeugst differs (90 against 92).
    // So it is read only for cantons whose communes levy one rate, and Zürich
    // keeps its own source.
    key: "estv-commune-multipliers",
    publisher: "Swiss Federal Tax Administration (ESTV)",
    dataset: "Tax calculator: multipliers of every commune",
    homepage: "https://swisstaxcalculator.estv.admin.ch/#/taxdata/tax-rates",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "Swiss Federal Tax Administration, tax calculator: multipliers",
      de: "Eidgenössische Steuerverwaltung, Steuerrechner: Steuerfüsse",
    },
    cadence: "15 5 2 * *",
    adapter: "estv_simple_rates",
    options: {
      url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_exportManySimpleRates",
      yearRange: {
        url: "https://swisstaxcalculator.estv.admin.ch/delegate/ost-integration/v1/lg-proxy/operation/c3b67379_ESTV/API_getTaxYearRange",
        calculator: 1,
      },
      taxGroup: 30,
      fromYear: 2021,
      fields: [
        { field: "IncomeRateCity", metric: "tax.multiplier", cantons: ESTV_COMMUNE_CANTONS },
        // Zürich's communes too: the canton's own file gives their income rate
        // only. Where a Zürich commune levies several rates the export shows
        // one, but that commune has no income rate, so it is never estimated.
        { field: "FortuneRateCity", metric: "tax.wealth.multiplier" },
        {
          field: "IncomeRateProtestant",
          metric: "tax.church.reformed",
        },
        { field: "IncomeRateRoman", metric: "tax.church.catholic" },
        {
          field: "IncomeRateChrist",
          metric: "tax.church.christ_catholic",
        },
        {
          field: "FortuneRateProtestant",
          metric: "tax.church.wealth.reformed",
        },
        {
          field: "FortuneRateRoman",
          metric: "tax.church.wealth.catholic",
        },
        {
          field: "FortuneRateChrist",
          metric: "tax.church.wealth.christ_catholic",
        },
      ],
      divideBy: 100,
      communes: { scheme: "bfs_municipality", cantons: Object.keys(MODELLED_CANTONS) },
      skipCommunes: {
        values: [...LOCALITY_COMMUNES],
        reason: "its rates depend on the locality; estv-tax-localities gives them",
      },
    },
    packs: ["switzerland"],
  },
  {
    // Computed 2026-12-01 by scripts/places/zurich-postcode-quarters.py: every
    // address of the City of Zürich in swisstopo's official register of building
    // addresses, placed in the city's statistical quarters (geo_statistische_
    // quartiere, CC0), counted per postcode. The commune-level directory above
    // led 8053 to "Zürich"; 98.6 % of its addresses are in Witikon. Rerun the
    // script when either source changes; the file is imported when it does.
    key: "zurich-postcode-quarters",
    publisher: "Solon, from swisstopo and the City of Zürich",
    dataset: "The City of Zürich's postcodes by statistical quarter, by share of addresses",
    homepage:
      "https://github.com/bitbaum/solon/blob/main/data/places/switzerland/zurich-postcode-quarters.csv",
    licence: "LicenseRef-opendata-swiss-by",
    attribution: {
      en: "Federal Office of Topography swisstopo, official directory of building addresses; City of Zürich, statistical quarters",
      de: "Bundesamt für Landestopografie swisstopo, amtliches Gebäudeadressverzeichnis; Stadt Zürich, statistische Quartiere",
      fr: "Office fédéral de topographie swisstopo, répertoire officiel des adresses de bâtiments; Ville de Zurich, quartiers statistiques",
      it: "Ufficio federale di topografia swisstopo, elenco ufficiale degli indirizzi degli edifici; Città di Zurigo, quartieri statistici",
      ru: "Федеральное управление топографии swisstopo, официальный реестр адресов зданий; город Цюрих, статистические кварталы",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each run of the script.
    cadence: "0 5 4 1 *",
    adapter: "csv_postcodes",
    options: {
      postcode: "postcode",
      locality: "locality",
      place: { scheme: "zurich_statistical_quarter", column: "quarter" },
      share: { column: "share", divideBy: 100 },
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-30: a zipped, semicolon-separated CSV from the federal
    // geodata STAC catalogue, no key; its licence link is swisstopo's OGD
    // conditions (free use, the source must be named). Every postcode locality
    // with the commune it lies in and its share of the locality's addresses;
    // 1,223 of 3,190 postcodes span more than one commune.
    key: "swisstopo-postcode-localities",
    publisher: "Federal Office of Topography (swisstopo)",
    dataset: "Official directory of localities with postcodes",
    homepage: "https://www.swisstopo.admin.ch/en/official-directory-of-towns-and-cities",
    licence: "LicenseRef-opendata-swiss-by",
    attribution: {
      en: "Federal Office of Topography swisstopo, official directory of localities",
      de: "Bundesamt für Landestopografie swisstopo, amtliches Ortschaftenverzeichnis",
      fr: "Office fédéral de topographie swisstopo, répertoire officiel des localités",
    },
    cadence: "0 4 3 * *",
    adapter: "csv_postcodes",
    options: {
      url: "https://data.geo.admin.ch/ch.swisstopo-vd.ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz_2056.csv.zip",
      postcode: "PLZ4",
      locality: "Ortschaftsname",
      place: { scheme: "bfs_municipality", column: "BFS-Nr" },
      share: { column: "Adressenanteil", divideBy: 100 },
      validFrom: "Validity",
      skipWhen: [
        {
          column: "Kantonskürzel",
          values: [""],
          reason:
            "a Liechtenstein commune; the directory covers both countries (swisstopo-postcode-localities-li)",
        },
        {
          column: "BFS-Nr",
          values: ["2391", "5391"],
          reason: "a commune-free area (Staatswald Galm, Comunanza Cadenazzo/Monteceneri)",
        },
      ],
    },
    packs: ["switzerland"],
  },
  {
    // Confirmed 2026-09-30: the federal geodata STAC catalogue lists one zipped
    // Shapefile per edition (2016-01 … 2026-01, plus 2025-04 for mid-year
    // mergers), in LV95, no key; swisstopo's OGD conditions (free use, the
    // source must be named). Each commune's territory, exclaves as parts of one
    // record; the layer also holds cantons' lake areas, Liechtenstein and the
    // foreign enclaves, which `where` leaves out. A 25 m grid and 5 % of the
    // points give about 220 KB gzipped for all 2,110 communes (2026-01).
    key: "swisstopo-commune-boundaries",
    publisher: "Federal Office of Topography (swisstopo)",
    dataset: "swissBOUNDARIES3D",
    homepage: "https://www.swisstopo.admin.ch/en/landscape-model-swissboundaries3d",
    licence: "LicenseRef-opendata-swiss-by",
    attribution: {
      en: "Federal Office of Topography swisstopo, swissBOUNDARIES3D",
      de: "Bundesamt für Landestopografie swisstopo, swissBOUNDARIES3D",
      fr: "Office fédéral de topographie swisstopo, swissBOUNDARIES3D",
    },
    cadence: "30 4 3 * *",
    adapter: "shapefile_areas",
    options: {
      catalogue: {
        url: "https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissboundaries3d/items?limit=100",
        asset: "_2056_5728.shp.zip",
      },
      edition: "swissboundaries3d_(\\d{4}-\\d{2})_",
      member: "swissBOUNDARIES3D_1_5_TLM_HOHEITSGEBIET",
      where: [
        { column: "ICC", values: ["CH"] },
        { column: "OBJEKTART", values: ["Gemeindegebiet"] },
      ],
      place: { scheme: "bfs_municipality", column: "BFS_NUMMER" },
      level: "municipality",
      grid: 25,
      keep: 0.05,
      quantization: 30000,
    },
    packs: ["switzerland"],
  },
  {
    // Liechtenstein's eleven communes, from the same swissBOUNDARIES3D layer
    // as the Swiss ones: swisstopo maps the Principality too (ICC "LI"), each
    // commune under the number the official directory of localities gives it
    // (BFS_NUMMER 7001–7011). Same edition, same terms, same simplification.
    key: "swisstopo-li-commune-boundaries",
    publisher: "Federal Office of Topography (swisstopo)",
    dataset: "swissBOUNDARIES3D, Liechtenstein",
    homepage: "https://www.swisstopo.admin.ch/en/landscape-model-swissboundaries3d",
    licence: "LicenseRef-opendata-swiss-by",
    attribution: {
      en: "Federal Office of Topography swisstopo, swissBOUNDARIES3D",
      de: "Bundesamt für Landestopografie swisstopo, swissBOUNDARIES3D",
    },
    cadence: "40 4 3 * *",
    adapter: "shapefile_areas",
    options: {
      catalogue: {
        url: "https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissboundaries3d/items?limit=100",
        asset: "_2056_5728.shp.zip",
      },
      edition: "swissboundaries3d_(\\d{4}-\\d{2})_",
      member: "swissBOUNDARIES3D_1_5_TLM_HOHEITSGEBIET",
      where: [
        { column: "ICC", values: ["LI"] },
        { column: "OBJEKTART", values: ["Gemeindegebiet"] },
      ],
      place: { scheme: "li_municipality", column: "BFS_NUMMER" },
      level: "municipality",
      grid: 25,
      keep: 0.05,
      quantization: 30000,
    },
    packs: ["liechtenstein"],
  },
  {
    // Kept by hand: Liechtenstein's two Landschaften and eleven communes, and
    // which commune lies in which. The Constitution lists them (Verfassung des
    // Fürstentums Liechtenstein, LR 101, Art. 1, read 2026-10-22 at
    // https://www.gesetze.li/konso/1921015000, version 45); an official act is
    // not protected (Urheberrechtsgesetz, LR 231.1, Art. 5). The communes are
    // keyed by the numbers, and named as, swisstopo's official directory of
    // localities lists them (7001–7011, download of 2026-09-30, read
    // 2026-10-22), whose terms ask for the source to be named; so this source
    // carries those terms. The file is `data/places/liechtenstein/communes.json`,
    // handed to `places:import`; a merger or a new commune is an edit to it,
    // citing the act that made it.
    key: "li-constitution-communes",
    publisher: "Principality of Liechtenstein; Federal Office of Topography (swisstopo)",
    dataset:
      "Verfassung des Fürstentums Liechtenstein, Art. 1; municipality numbers from the official directory of localities",
    homepage: "https://www.gesetze.li/konso/1921015000",
    licence: "LicenseRef-opendata-swiss-by",
    attribution: {
      en: "Constitution of the Principality of Liechtenstein, Art. 1; Federal Office of Topography swisstopo, official directory of localities",
      de: "Verfassung des Fürstentums Liechtenstein, Art. 1; Bundesamt für Landestopografie swisstopo, amtliches Ortschaftenverzeichnis",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 2 1 *",
    adapter: "fixture",
    packs: ["liechtenstein"],
  },
  {
    // Kept by hand: where a Liechtenstein resident files the return, pays and
    // asks for more time. Each commune's tax office (Gemeindesteuerkasse, SteG
    // art. 80) takes the return, so each step is at the commune's own page.
    // The return is due by the date printed on it, not a fixed day in law, so
    // no row carries a deadline. Each row keeps the sentence it was read from.
    key: "li-communal-tax-steps",
    publisher: "The communes of Liechtenstein",
    dataset: "Where to file a tax return, pay tax and ask for more time, per commune",
    homepage: "https://github.com/bitbaum/solon/blob/main/data/places/liechtenstein/tax-steps.csv",
    licence: "LicenseRef-li-official-act",
    attribution: {
      en: "The communes of Liechtenstein, each on its own website",
      de: "Die Gemeinden Liechtensteins, je auf ihrer eigenen Website",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 3 1 *",
    adapter: "csv_instruments",
    options: {
      place: { scheme: "li_municipality", column: "place" },
      kind: {
        column: "kind",
        values: { file: "tax_return", pay: "tax_payment", extend: "tax_deadline_extension" },
      },
      url: "url",
      deadline: { column: "deadline", source: "source_url" },
    },
    packs: ["liechtenstein"],
  },
  {
    // Kept by hand from the act: Liechtenstein's tariff for a single person
    // and for a couple taxed together (SteG, LR 640.0, art. 19 para. 1 a and
    // c, as amended by LGBl. 2024 Nr. 483, which applies from the tax year
    // 2025), each piece's a·x − b written as a step that states the tax at its
    // start, on the income rounded down to CHF 10 (art. 18 para. 1); and the
    // yield assumed on wealth, 4 % (the Finanzgesetz for 2025, LGBl. 2024
    // Nr. 441, art. 2 para. 1; SteG art. 5 from 2026). Add a row when the
    // tariff is next indexed (art. 20) or the yield changes.
    key: "li-income-tax",
    publisher: "Principality of Liechtenstein",
    dataset: "Steuergesetz (SteG) art. 5, 18 and 19; Finanzgesetz 2025 art. 2",
    homepage: "https://www.gesetze.li/konso/2010340000",
    licence: "LicenseRef-li-official-act",
    attribution: {
      en: "Principality of Liechtenstein, Tax Act (SteG, LR 640.0) art. 5, 18 and 19; Finance Act for 2025 (LGBl. 2024 Nr. 441) art. 2",
      de: "Fürstentum Liechtenstein, Steuergesetz (SteG, LR 640.0) Art. 5, 18 und 19; Finanzgesetz für das Jahr 2025 (LGBl. 2024 Nr. 441) Art. 2",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 3 1 *",
    adapter: "fixture",
    packs: ["liechtenstein"],
  },
  {
    // Kept by hand: each commune's surcharge on the country's tax, in percent
    // of it, which its council fixes for a tax year in the autumn of that year
    // with the next year's budget (SteG art. 75 para. 3: between 150 % and
    // 250 %). Each row carries the commune's own minutes or budget it was read
    // from and the line quoted from it. A commune whose decision for a year
    // could not be read has no row, and its tax shows as not recorded rather
    // than as a guess.
    key: "li-communal-surcharges",
    publisher: "The communes of Liechtenstein",
    dataset: "Gemeindesteuerzuschläge (council decisions)",
    homepage:
      "https://github.com/bitbaum/solon/blob/main/data/places/liechtenstein/communal-surcharges.csv",
    licence: "LicenseRef-li-official-act",
    attribution: {
      en: "The communes of Liechtenstein, council decisions on the communal surcharge",
      de: "Die Gemeinden Liechtensteins, Gemeinderatsbeschlüsse zum Gemeindesteuerzuschlag",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 3 1 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "li_municipality", column: "commune" },
      yearColumn: "tax_year",
      // A council keeps or changes the surcharge each autumn; until then the last decision stands.
      inForceUntilNext: true,
      facts: [{ metric: "tax.multiplier", column: "surcharge_percent", divideBy: 100 }],
    },
    packs: ["liechtenstein"],
  },
  {
    // Kept by hand from the Amt für Statistik's own table, so that the series the OECD
    // and the World Bank do not carry for Liechtenstein is the office's: Staatsquote,
    // the expenditure of general government (Land, communes and public social
    // insurance, consolidated) in per cent of GDP, 2011–2024 (Finanzstatistik 2024,
    // table 6.0, read 2026-11-11). The office marks GDP for 2023 and 2024 provisional.
    // https://www.statistikportal.li/de/themen/staat-und-politik/oeffentliche-finanzen
    key: "li-government-expenditure",
    publisher: "Amt für Statistik, Liechtenstein",
    dataset:
      "Finanzstatistik 2024, Tabelle 6.0: Ausgaben des Staates in Prozent des BIP (Staatsquote)",
    homepage:
      "https://www.statistikportal.li/statistikportal/publications/501-oeffentliche-finanzen/2024/01/1/501.2024.01.1_02_finanzstatistik-2024-tabellen.xlsx",
    licence: "LicenseRef-li-official-act",
    attribution: {
      en: "Office of Statistics of Liechtenstein (Amt für Statistik), Finanzstatistik 2024",
      de: "Amt für Statistik Liechtenstein, Finanzstatistik 2024",
      fr: "Office de la statistique du Liechtenstein (Amt für Statistik), Finanzstatistik 2024",
      it: "Ufficio di statistica del Liechtenstein (Amt für Statistik), Finanzstatistik 2024",
      ru: "Статистическое управление Лихтенштейна (Amt für Statistik), Finanzstatistik 2024",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit; the office
    // publishes a year's figures in the autumn after it.
    cadence: "0 6 3 1 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "iso_3166_1", column: "country" },
      yearColumn: "year",
      facts: [
        {
          metric: "economy.government.expenditure",
          column: "government_expenditure_percent",
          divideBy: 100,
        },
      ],
    },
    packs: ["liechtenstein"],
  },
  {
    // The office's own database, read table by table (li-series.ts). Its figures change through the
    // year, a table at a time; a monthly read is ~40 small requests.
    key: LI_SERIES_KEY,
    publisher: "Amt für Statistik, Liechtenstein",
    dataset: "eTab, statistical database of Liechtenstein",
    homepage: "https://etab.llv.li/PXWeb/pxweb/de/eTab",
    licence: "LicenseRef-li-official-act",
    attribution: {
      en: "Office of Statistics of Liechtenstein (Amt für Statistik), eTab",
      de: "Amt für Statistik Liechtenstein, eTab",
      fr: "Office de la statistique du Liechtenstein (Amt für Statistik), eTab",
      it: "Ufficio di statistica del Liechtenstein (Amt für Statistik), eTab",
      ru: "Статистическое управление Лихтенштейна (Amt für Statistik), eTab",
    },
    cadence: "0 4 20 * *",
    adapter: "pxweb",
    options: LI_SERIES.options,
    pages: LI_SERIES.pages,
    packs: ["liechtenstein"],
  },
  {
    // Kept by hand from the Amt für Statistik's own table: Fiskalquote, the tax revenue of
    // Land and communes plus compulsory social insurance contributions (ESVG) in per cent
    // of GDP, 1998–2024 (Steuern, Abgaben 2025, table 1.1.1, read 2026-11-11). The office
    // calls GDP for 2023 provisional and for 2024 an estimate.
    // https://www.statistikportal.li/de/themen/staat-und-politik/steuern-abgaben
    key: "li-fiscal-ratio",
    publisher: "Amt für Statistik, Liechtenstein",
    dataset: "Steuern, Abgaben 2025, Tabelle 1.1.1: Fiskalquote",
    homepage:
      "https://www.statistikportal.li/statistikportal/publications/502-steuern-abgaben/2025/01/1/502.2025.01_01_steuern-abgaben-2025-tabellen.xlsx",
    licence: "LicenseRef-li-official-act",
    attribution: {
      en: "Office of Statistics of Liechtenstein (Amt für Statistik), Steuern, Abgaben 2025",
      de: "Amt für Statistik Liechtenstein, Steuern, Abgaben 2025",
      fr: "Office de la statistique du Liechtenstein (Amt für Statistik), Steuern, Abgaben 2025",
      it: "Ufficio di statistica del Liechtenstein (Amt für Statistik), Steuern, Abgaben 2025",
      ru: "Статистическое управление Лихтенштейна (Amt für Statistik), Steuern, Abgaben 2025",
    },
    cadence: "0 6 3 1 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "iso_3166_1", column: "country" },
      yearColumn: "year",
      facts: [{ metric: "tax.revenue.general", column: "fiscal_ratio_percent", divideBy: 100 }],
    },
    packs: ["liechtenstein"],
  },
  {
    // Confirmed 2026-10-22: the same directory as swisstopo-postcode-localities
    // (same URL and terms) lists Liechtenstein's 13 postcodes in 20 rows, each
    // with its commune's number (7001–7011) and no canton. This source reads
    // those rows and nothing else.
    key: "swisstopo-postcode-localities-li",
    publisher: "Federal Office of Topography (swisstopo)",
    dataset: "Official directory of localities with postcodes: Liechtenstein",
    homepage: "https://www.swisstopo.admin.ch/en/official-directory-of-towns-and-cities",
    licence: "LicenseRef-opendata-swiss-by",
    attribution: {
      en: "Federal Office of Topography swisstopo, official directory of localities",
      de: "Bundesamt für Landestopografie swisstopo, amtliches Ortschaftenverzeichnis",
      fr: "Office fédéral de topographie swisstopo, répertoire officiel des localités",
    },
    cadence: "15 4 3 * *",
    adapter: "csv_postcodes",
    options: {
      url: "https://data.geo.admin.ch/ch.swisstopo-vd.ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz_2056.csv.zip",
      postcode: "PLZ4",
      locality: "Ortschaftsname",
      place: { scheme: "li_municipality", column: "BFS-Nr" },
      share: { column: "Adressenanteil", divideBy: 100 },
      validFrom: "Validity",
      where: [{ column: "Kantonskürzel", values: [""] }],
    },
    packs: ["liechtenstein"],
  },
  {
    // Each commune's permanent resident population on 31 December 2020 and 2025, with
    // the share of foreign nationals and of residents aged 65 or over, read from the
    // FSO's STATPOP table px-x-0102010000_101 through its PxWeb API on 2026-11-26
    // (communes as they stand in the register, so a merged commune's 2020 figure is
    // the sum of its former parts). The shares are computed from the table's counts
    // and kept to two decimals of a per cent. Opendata.swiss terms: free use, source named.
    key: "ch-bfs-communes-population",
    publisher: "Federal Statistical Office (FSO)",
    dataset:
      "STATPOP: permanent resident population by commune, nationality and age (px-x-0102010000_101)",
    homepage: "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0102010000_101/px-x-0102010000_101.px/",
    licence: "LicenseRef-opendata-swiss-open",
    attribution: {
      en: "Federal Statistical Office (FSO), Population and Households Statistics (STATPOP)",
      de: "Bundesamt für Statistik (BFS), Statistik der Bevölkerung und der Haushalte (STATPOP)",
      fr: "Office fédéral de la statistique (OFS), Statistique de la population et des ménages (STATPOP)",
      it: "Ufficio federale di statistica (UST), Statistica della popolazione e delle economie domestiche (STATPOP)",
      ru: "Федеральное статистическое управление Швейцарии (FSO), статистика населения и домохозяйств (STATPOP)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 5 9 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "bfs_municipality", column: "commune" },
      yearColumn: "year",
      // The latest year's figures stand until the office publishes the next.
      inForceUntilNext: true,
      facts: [
        { metric: "population.residents", column: "population" },
        { metric: "population.foreign_share", column: "foreign_percent", divideBy: 100 },
        {
          metric: "population.aged_65_plus_share",
          column: "aged_65_plus_percent",
          divideBy: 100,
        },
      ],
    },
    packs: ["switzerland"],
  },
  {
    // Every federal popular vote since 2015, as each commune voted. Read from the FSO's
    // open data for vote days (one file a day), the communes as they stand today: the
    // office maps older results onto today's communes itself. Votes abroad, counted by
    // canton, are left out. The proposals' titles and national results are in
    // src/lib/config/places/federal-votes.json, written by the same script.
    key: "ch-bfs-federal-votes",
    publisher: "Federal Statistical Office (FSO)",
    dataset: "Federal popular votes: results by commune (sd-t-17-02)",
    homepage:
      "https://opendata.swiss/de/dataset/echtzeitdaten-am-abstimmungstag-zu-eidgenoessischen-abstimmungsvorlagen",
    licence: "LicenseRef-opendata-swiss-open",
    attribution: {
      en: "Federal Statistical Office (FSO), results of federal popular votes",
      de: "Bundesamt für Statistik (BFS), Ergebnisse der eidgenössischen Volksabstimmungen",
      fr: "Office fédéral de la statistique (OFS), résultats des votations populaires fédérales",
      it: "Ufficio federale di statistica (UST), risultati delle votazioni popolari federali",
      ru: "Федеральное статистическое управление Швейцарии (FSO), результаты федеральных референдумов",
    },
    // Nothing to fetch: the file is handed in after each vote day.
    cadence: "0 6 * 3,6,9,11 1",
    adapter: "csv_facts",
    options: {
      place: { scheme: "bfs_municipality", column: "commune" },
      dateColumn: "date",
      facts: [
        {
          metric: "vote.federal.yes_share",
          column: "yes_percent",
          variantColumn: "vote",
          divideBy: 100,
        },
        {
          metric: "vote.federal.turnout",
          column: "turnout_percent",
          variantColumn: "vote",
          divideBy: 100,
        },
      ],
    },
    packs: ["switzerland"],
  },

  {
    // Each party's strength in every commune at the National Council elections of 2015, 2019
    // and 2023: its share of the party votes cast there. Read from the FSO's PxWeb table by
    // scripts/fetch-commune-figures.mjs for the six parties with a group of their own in the
    // council elected in 2023. A commune where a party put up no list has no figure for it
    // (the cantons with one seat elect a person, not a list). The Centre, formed in 2021,
    // has figures from 2023 only.
    key: "ch-bfs-communes-elections",
    publisher: "Federal Statistical Office (FSO)",
    dataset: "National Council elections: party strength by commune (px-x-1702020000_105)",
    homepage: "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-1702020000_105/px-x-1702020000_105.px/",
    licence: "LicenseRef-opendata-swiss-open",
    attribution: {
      en: "Federal Statistical Office (FSO), National Council elections",
      de: "Bundesamt für Statistik (BFS), Nationalratswahlen",
      fr: "Office fédéral de la statistique (OFS), Élections au Conseil national",
      it: "Ufficio federale di statistica (UST), Elezioni del Consiglio nazionale",
      ru: "Федеральное статистическое управление Швейцарии (FSO), выборы в Национальный совет",
    },
    // Nothing to fetch: scripts/fetch-commune-figures.mjs writes the file, handed in after it.
    cadence: "0 6 1 12 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "bfs_municipality", column: "commune" },
      yearColumn: "year",
      inForceUntilNext: true,
      facts: [
        {
          metric: "election.national.party_strength",
          column: "strength_percent",
          variantColumn: "party",
          divideBy: 100,
        },
      ],
    },
    packs: ["switzerland"],
  },
  {
    // Jobs counted in every commune since 2019 (STATENT: every job subject to old-age
    // insurance, full-time or part-time), and the same for every 100 permanent residents on
    // 31 December of that year (the FSO's demographic balance, px-x-0102020000_201). The rates
    // are computed by scripts/fetch-commune-figures.mjs from the two tables' counts.
    key: "ch-bfs-communes-jobs",
    publisher: "Federal Statistical Office (FSO)",
    dataset: "STATENT: jobs by commune (px-x-0602010000_102)",
    homepage: "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0602010000_102/px-x-0602010000_102.px/",
    licence: "LicenseRef-opendata-swiss-open",
    attribution: {
      en: "Federal Statistical Office (FSO), Statistics on the Structure of the Economy (STATENT)",
      de: "Bundesamt für Statistik (BFS), Statistik der Unternehmensstruktur (STATENT)",
      fr: "Office fédéral de la statistique (OFS), Statistique structurelle des entreprises (STATENT)",
      it: "Ufficio federale di statistica (UST), Statistica strutturale delle imprese (STATENT)",
      ru: "Федеральное статистическое управление Швейцарии (FSO), статистика структуры предприятий (STATENT)",
    },
    // Nothing to fetch: scripts/fetch-commune-figures.mjs writes the file, handed in after it.
    cadence: "0 6 1 9 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "bfs_municipality", column: "commune" },
      yearColumn: "year",
      inForceUntilNext: true,
      facts: [
        { metric: "economy.jobs", column: "jobs" },
        { metric: "economy.jobs.per_100_residents", column: "jobs_per_100_residents" },
        { metric: "economy.jobs.fte_per_100_residents", column: "fte_per_100_residents" },
      ],
    },
    packs: ["switzerland"],
  },
  {
    // Dwellings completed in every commune each year since 2019, and the yearly average of the
    // year and the four before it for every 1,000 permanent residents on 31 December (the
    // FSO's demographic balance, px-x-0102020000_201), computed by
    // scripts/fetch-commune-figures.mjs.
    key: "ch-bfs-communes-housing",
    publisher: "Federal Statistical Office (FSO)",
    dataset: "Construction statistics: dwellings built by commune (px-x-0904030000_105)",
    homepage: "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0904030000_105/px-x-0904030000_105.px/",
    licence: "LicenseRef-opendata-swiss-open",
    attribution: {
      en: "Federal Statistical Office (FSO), Construction and Housing Statistics",
      de: "Bundesamt für Statistik (BFS), Bau- und Wohnbaustatistik",
      fr: "Office fédéral de la statistique (OFS), Statistique de la construction et des logements",
      it: "Ufficio federale di statistica (UST), Statistica delle costruzioni e delle abitazioni",
      ru: "Федеральное статистическое управление Швейцарии (FSO), статистика строительства и жилья",
    },
    // Nothing to fetch: scripts/fetch-commune-figures.mjs writes the file, handed in after it.
    cadence: "0 6 1 9 *",
    adapter: "csv_facts",
    options: {
      place: { scheme: "bfs_municipality", column: "commune" },
      yearColumn: "year",
      inForceUntilNext: true,
      facts: [
        { metric: "housing.dwellings.built", column: "dwellings_built" },
        {
          metric: "housing.dwellings.built_per_1000_residents",
          column: "dwellings_built_per_1000_residents_5y",
        },
      ],
    },
    packs: ["switzerland"],
  },

  {
    // Kept by hand: each canton's own page to file a tax return, to pay and to
    // ask for more time, and the usual filing deadline with the page that
    // states it. Every row was opened on the canton's site before it was
    // added; the file keeps the sentence each deadline is read from. A moved
    // page is an edit to the file, then `places:import`.
    key: "ch-cantonal-tax-steps",
    publisher: "Swiss cantonal tax administrations",
    dataset: "Where to file a tax return, pay tax and ask for more time, per canton",
    homepage: "https://github.com/bitbaum/solon/blob/main/data/places/switzerland/tax-steps.csv",
    licence: "LicenseRef-ch-official-act",
    attribution: {
      en: "The cantons' tax administrations, each on its own website",
      de: "Die kantonalen Steuerverwaltungen, je auf ihrer eigenen Website",
      fr: "Les administrations fiscales cantonales, chacune sur son propre site",
      it: "Le amministrazioni cantonali delle contribuzioni, ciascuna sul proprio sito",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 3 1 *",
    adapter: "csv_instruments",
    options: {
      place: { scheme: "bfs_canton", column: "place" },
      kind: {
        column: "kind",
        values: { file: "tax_return", pay: "tax_payment", extend: "tax_deadline_extension" },
      },
      url: "url",
      deadline: { column: "deadline", source: "source_url" },
    },
    packs: ["switzerland"],
  },
  {
    // Estonia's fifteen counties and its municipalities, by EHAK code, with
    // the county each lies in: the classification's levels 1 and 2, version
    // EHAK2026v1, valid from 2026-09-01. Read from Statistics Estonia's
    // classification server on 2026-11-08 (its CSV export:
    // https://klassifikaatorid.stat.ee/item/stat.ee/079ed389-81f0-4171-8442-d8cf7412cdb7/5/_classification-csv),
    // which marks the version "Levitamine on lubatud: Jah" (distribution
    // allowed). The same units are the Land Board's administrative division,
    // whose terms ask for the source and the validity date to be named.
    key: "ee-ehak-units",
    publisher: "Statistics Estonia; Estonian Land and Spatial Development Board",
    dataset: "EHAK2026v1, levels 1 (counties) and 2 (municipalities), valid from 2026-09-01",
    homepage: "https://klassifikaatorid.stat.ee/item/stat.ee/079ed389-81f0-4171-8442-d8cf7412cdb7",
    licence: "LicenseRef-ee-maaamet-by",
    attribution: {
      en: "Classification of Estonian Administrative Units and Settlements (EHAK) 2026v1, valid from 1 September 2026: Statistics Estonia; Estonian Land and Spatial Development Board",
      et: "Eesti haldus- ja asustusjaotuse klassifikaator (EHAK) 2026v1, kehtiv alates 1. septembrist 2026: Statistikaamet; Maa- ja Ruumiamet",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 4 1 *",
    adapter: "fixture",
    packs: ["estonia"],
  },
  {
    // Estonia's municipalities drawn: the Land Board's administrative division
    // (Maa- ja Ruumiamet, "omavalitsus" layer, without the sea), one polygon
    // record per municipality keyed by its EHAK code (OKOOD), in L-EST97
    // (EPSG:3301, metres; the .prj says so and proj4 reads it). The file at
    // this address is replaced at the start of each month, and its members'
    // names carry the date, so the layer is matched by its prefix. Address as
    // used since 2017 (github.com/buildig/EHAK, workflow.sh). The Land Board's
    // terms: use is not restricted; the source and the validity date must be named.
    key: "ee-maaamet-municipality-boundaries",
    publisher: "Estonian Land and Spatial Development Board (Maa- ja Ruumiamet)",
    dataset: "Administrative and settlement division: municipalities (omavalitsus), SHP",
    homepage:
      "https://geoportaal.maaamet.ee/eng/spatial-data/administrative-and-settlement-division-p312.html",
    licence: "LicenseRef-ee-maaamet-by",
    attribution: {
      en: "Estonian Land and Spatial Development Board, administrative and settlement division, as of the day read",
      et: "Maa- ja Ruumiamet, haldus- ja asustusjaotus, lugemise päeva seisuga",
    },
    cadence: "50 4 3 * *",
    adapter: "shapefile_areas",
    options: {
      url: "https://geoportaal.maaamet.ee/docs/haldus_asustus/omavalitsus_shp.zip",
      member: "omavalitsus",
      memberPrefix: true,
      // The Land Board's file still uses EHAK codes from before the latest recodings:
      // EHAK gives a municipality a new code when its boundary changes, and eleven
      // municipalities have new codes in EHAK2026v1 under the same name (old code →
      // new, matched by name against the Land Board's 2018 layer). Toila vald (0803)
      // has merged into Jõhvi vald: EHAK2026v1 puts its settlements in Jõhvi (Toila
      // alevik 8275, Voka alevik 9455, parent 0250). Each is drawn as the place it is
      // now. The boundaries are the file's; the edition is the date its layer names.
      recode: {
        "0142": "0145", // Antsla vald
        "0251": "0250", // Jõhvi vald
        "0304": "0305", // Kiili vald
        "0503": "0502", // Märjamaa vald
        "0514": "0515", // Narva-Jõesuu linn
        "0638": "0637", // Põhja-Pärnumaa vald
        "0718": "0719", // Saku vald
        "0726": "0725", // Saue vald
        "0735": "0736", // Sillamäe linn
        "0803": "0250", // Toila vald, merged into Jõhvi vald
        "0809": "0806", // Tori vald
        "0855": "0857", // Valga vald
      },
      place: { scheme: "ee_municipality", column: "OKOOD" },
      level: "municipality",
      grid: 25,
      keep: 0.05,
      quantization: 30000,
    },
    packs: ["estonia"],
  },
  {
    // Estonia's income tax on a resident's income: 22 % (Tulumaksuseadus § 4
    // lg 1, in force since 2025-01-01) on what is above the tax-free income of
    // 8,400 euros a year (§ 23 lg 1, since 2026-01-01). Read from the
    // consolidated text in force from 2026-10-01 on Riigi Teataja
    // (https://www.riigiteataja.ee/akt/109072026066) on 2026-11-08. The same
    // everywhere: municipalities levy no rate of their own.
    key: "ee-income-tax",
    publisher: "Republic of Estonia",
    dataset: "Tulumaksuseadus (Income Tax Act) § 4 lg 1 and § 23 lg 1",
    homepage: "https://www.riigiteataja.ee/akt/109072026066",
    licence: "LicenseRef-ee-official-act",
    attribution: {
      en: "Republic of Estonia, Income Tax Act (Tulumaksuseadus) § 4(1) and § 23(1), Riigi Teataja",
      et: "Eesti Vabariik, tulumaksuseadus § 4 lg 1 ja § 23 lg 1, Riigi Teataja",
    },
    cadence: "0 6 4 1 *",
    adapter: "fixture",
    packs: ["estonia"],
  },
  {
    // Ukraine's places, from its own register: the Codifier of administrative-territorial
    // units and territories of territorial communities (KATOTTH), approved by order No. 290 of
    // 26 November 2020 (as restated by order No. 48 of 19 January 2024), in the edition with
    // the changes of order No. 1321 of 7 July 2026, the newest the Ministry for Communities and
    // Territories Development lists on its page on 2026-12-01. Read from its xlsx file
    // (https://mindev.gov.ua/storage/app/sites/1/uploaded-files/kodifikator-07-07.xlsx, sha256
    // 5c531775…ecbea), with the list of abbreviations it links (spisok-skorocen072026.docx):
    // "O" the Autonomous Republic of Crimea or an oblast, "K" a city with special status, "P" a
    // raion, "H" the adjective part of a territorial community's name. The first three levels
    // are held: 27 regions, 136 raions, 1,772 territorial communities. Names in other languages
    // are Wikidata's (CC0) for the item that carries the code (KATOTTH ID, P9435), where exactly
    // one does; a region's are the world file's for its ISO 3166-2 code. The codifier is part
    // of a ministry's order, an act of a state body, which is not protected by copyright (Law of
    // Ukraine No. 2811-IX, Art. 8(1)(3), as `data/law/plan.json` cites it).
    key: "ua-katotth-units",
    publisher: "Ministry for Communities and Territories Development of Ukraine; Wikidata",
    dataset:
      "Codifier of administrative-territorial units and territories of territorial communities (KATOTTH), changes of 7 July 2026 (order No. 1321), levels 1 to 3",
    homepage:
      "https://mindev.gov.ua/diialnist/rozvytok-mistsevoho-samovriaduvannia/kodyfikator-administratyvno-terytorialnykh-odynyts-ta-terytorii-terytorialnykh-hromad",
    licence: "LicenseRef-ua-official-act",
    attribution: {
      en: "Codifier of administrative-territorial units and territories of territorial communities (KATOTTH), as changed by order No. 1321 of 7 July 2026: Ministry for Communities and Territories Development of Ukraine. Names in other languages: Wikidata (CC0)",
      uk: "Кодифікатор адміністративно-територіальних одиниць та територій територіальних громад, зі змінами за наказом № 1321 від 7 липня 2026 року: Міністерство розвитку громад та територій України. Назви іншими мовами: Wikidata (CC0)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["ukraine"],
  },
  {
    // The Russian Federation's 89 subjects as the Constitution lists them (Art. 65 part 1), read
    // from Garant's consolidated copy (https://base.garant.ru/10103000/), which states that its
    // text follows the official publication on pravo.gov.ru of 6 October 2022, No.
    // 0001202210060013, and checked name by name against ru.wikisource.org's copy; the official
    // portals did not answer Solon's reader on 2026-12-01. Each subject's two-digit code from the
    // Federal Tax Service's list of its regional offices (www.nalog.gov.ru, sha256 23c494e9…98f5);
    // ISO 3166-2 codes, Wikidata items and names in other languages from Wikidata (CC0). A Wikidata
    // item that a place of another pack already carries is left off (Sevastopol's, Q7525, which is
    // also the item of Ukraine's unit UA-40). A bracketed form in Art. 65 ("Республика Адыгея
    // (Адыгея)") is the subject's other official name. Vladikavkaz, North Ossetia–Alania's
    // capital, is added from Wikidata (Q5239), for its own charter gives its people a route.
    key: "ru-constitution-subjects",
    publisher:
      "Russian Federation (Constitution, Art. 65); Federal Tax Service of Russia; Wikidata",
    dataset:
      "Subjects of the Russian Federation (Constitution, Art. 65 part 1, as amended to 6 October 2022) and their Federal Tax Service codes",
    homepage: "https://base.garant.ru/10103000/",
    licence: "LicenseRef-ru-fns-reuse",
    attribution: {
      en: "Constitution of the Russian Federation, Art. 65 (Garant's consolidated copy); subject codes: Federal Tax Service of Russia, www.nalog.gov.ru; names in other languages: Wikidata (CC0)",
      ru: "Конституция Российской Федерации, ст. 65 (консолидированная копия «Гарант»); коды субъектов: ФНС России, www.nalog.gov.ru; названия на других языках: Wikidata (CC0)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["russia"],
  },
  {
    // Latvia's administrative territories and territorial units, from the Central Statistical
    // Bureau's ATVK on data.gov.lv (atvk2021_22082026.csv, sha256 ad2980c8…2c32), in force since
    // 1 July 2021 with the changes of 1 July 2022, 30 June 2024 and 22 August 2026; CC0 1.0 as
    // the portal states. Only the current rows (no end date): 628 units. The seven state cities
    // and 35 municipalities are those the annex to the Law on Administrative Territories and
    // Populated Areas lists (likumi.lv/ta/id/315654, as amended by the law of 23 July 2026).
    // Wikidata items (by ATVK ID, P1115) and names in other languages from Wikidata (CC0).
    key: "lv-atvk-units",
    publisher: "Central Statistical Bureau of Latvia; Wikidata",
    dataset:
      "Classification of Administrative Territories and Territorial Units (ATVK), changes to 22 August 2026",
    homepage: "https://data.gov.lv/dati/lv/dataset/atvk",
    licence: "CC0-1.0",
    attribution: {
      en: "Classification of Administrative Territories and Territorial Units (ATVK): Central Statistical Bureau of Latvia, data.gov.lv (CC0); names in other languages: Wikidata (CC0)",
      lv: "Administratīvo teritoriju un teritoriālo vienību klasifikators (ATVK): Centrālā statistikas pārvalde, data.gov.lv (CC0); nosaukumi citās valodās: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["latvia"],
  },
  {
    // Lithuania's counties and municipalities by Statistics Lithuania's codes, from its SDMX
    // service (osp-rs.stat.gov.lt): the code list of administrative territories of its 2024–2026
    // series (admin_vnt_M3010320, sha256 b8668964…b4c4) for which municipalities are current (60)
    // and the names in full of the list savivaldybesRegdb (sha256 9954d24b…0d7a), whose
    // abbreviations ("r. sav.", "m. sav.") are written out. Neither list states a municipality's
    // county. Wikidata items, matched by name, and names in other languages from Wikidata (CC0).
    key: "lt-stat-units",
    publisher: "State Data Agency (Statistics Lithuania); Wikidata",
    dataset:
      "Administrative territories: counties and municipalities, by Statistics Lithuania's codes",
    homepage:
      "https://osp-rs.stat.gov.lt/ords/ipospp/ospp/rest_xml/datastructure/LSD/M3010320?references=children",
    licence: "LicenseRef-lt-official-facts",
    attribution: {
      en: "Administrative territories: State Data Agency (Statistics Lithuania); names in other languages: Wikidata (CC0)",
      lt: "Administracinės teritorijos: Valstybės duomenų agentūra; pavadinimai kitomis kalbomis: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["lithuania"],
  },
  {
    // Belarus's six regions, the city of Minsk and 118 districts with the region each lies in,
    // from Wikidata (CC0), queried 2026-12-01: none of Belarus's registers answered Solon's reader
    // that day (Belstat, the National Cadastral Agency, the state register's portal). Names in
    // Belarusian and Russian are Wikidata's labels. Replaced by a register when one is read.
    key: "by-wikidata-units",
    publisher: "Wikidata",
    dataset: "Regions and districts of Belarus, their names and items",
    homepage: "https://www.wikidata.org/wiki/Q184",
    licence: "CC0-1.0",
    attribution: { en: "Wikidata (CC0)", be: "Wikidata (CC0)", ru: "Wikidata (CC0)" },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["belarus"],
  },
  {
    // The Republic of Korea's units from the Ministry of the Interior and Safety's register of
    // legal-dong codes (code.go.kr, the full file "법정동코드 전체자료" of 25 November 2026, sha256
    // cfa86808…2d85): every row it marks as existing (존재) at the levels of the province or
    // metropolitan city (16, after the register ended Gwangju and South Jeolla and began
    // 전남광주통합특별시 on 1 July 2026), the city, county or district (229), and the district of a
    // city (39). ISO 3166-2 codes, Wikidata items and names in other languages from Wikidata
    // (CC0); the register's and ISO's numbers differ for Sejong, Jeju, Gangwon and North Jeolla,
    // and a unit keeps the ISO code Wikidata gives its item. The public data portal states no
    // restriction on use for the same list (data.go.kr, dataset 15077871).
    key: "kr-legal-dong-units",
    publisher: "Ministry of the Interior and Safety (Republic of Korea); Wikidata",
    dataset:
      "Legal-dong codes (법정동코드), full file of 25 November 2026: provinces, cities, counties and districts",
    homepage: "https://www.code.go.kr/stdcode/regCodeL.do",
    licence: "LicenseRef-kr-public-data-unrestricted",
    attribution: {
      en: "Legal-dong codes: Ministry of the Interior and Safety, code.go.kr; names in other languages: Wikidata (CC0)",
      ko: "법정동코드: 행정안전부, code.go.kr; 다른 언어의 이름: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["south_korea"],
  },
  {
    // North Korea's thirteen places with an ISO 3166-2 code, from Wikidata (CC0), queried
    // 2026-12-01: no register of the Republic's own answered Solon's reader (naenara.com.kp,
    // kcna.kp), nor the Ministry of Unification's portal (nkinfo.unikorea.go.kr). Korean names are
    // Wikidata's labels.
    key: "kp-wikidata-units",
    publisher: "Wikidata",
    dataset: "Provinces and cities of North Korea with an ISO 3166-2 code, their names and items",
    homepage: "https://www.wikidata.org/wiki/Q423",
    licence: "CC0-1.0",
    attribution: { en: "Wikidata (CC0)", ko: "Wikidata (CC0)" },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["north_korea"],
  },
  {
    // Singapore's five Community Development Council districts with their ISO 3166-2 codes, from
    // Wikidata (CC0), queried 2026-12-01; the English names are those the People's Association
    // (pa.gov.sg, Community Development Councils, last updated 15 January 2026) and cdc.gov.sg
    // ("The Five Districts", last updated 3 August 2026) give.
    key: "sg-wikidata-units",
    publisher: "Wikidata",
    dataset: "Community Development Council districts of Singapore, their names and items",
    homepage: "https://www.cdc.gov.sg/about-us/five-districts/",
    licence: "CC0-1.0",
    attribution: { en: "Wikidata (CC0)" },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["singapore"],
  },
  {
    // The Netherlands' places, from Statistics Netherlands (CBS) open data, read 2026-12-01: the
    // table "Gebieden in Nederland 2026" (86247NED, modified 17 November 2026; OData TypedDataSet,
    // sha256 5cf76e1b…de75), whose 342 rows are the municipalities of 2026 with their codes and
    // their province (PV20 to PV31); and the region list of table 83698NED (Caribisch Nederland),
    // which names Bonaire, Sint Eustatius and Saba GM9001 to GM9003 and describes each as a public
    // body (openbaar lichaam) of the Netherlands since 10 October 2010. A municipality's start date
    // is CBS's where its description gives one ("Ontstaan per 01-01-1998"). CBS's content is CC BY
    // 4.0 unless stated otherwise (cbs.nl, copyright page, read 2026-12-01). Wikidata items, matched
    // by CBS municipality code (P382) or, for a province or public body, by the item of its ISO
    // 3166-2 code in Solon's world file; names in other languages are their Wikidata labels (CC0).
    // CBS has published "Gebieden in Nederland 2027" (86438NED) for the municipalities of
    // 1 January 2027; rerun scripts/places/netherlands-units.py with it on that day.
    key: "nl-cbs-units",
    publisher: "Statistics Netherlands (CBS); Wikidata",
    dataset:
      "Gebieden in Nederland 2026 (86247NED): municipalities and provinces; Caribbean Netherlands' public bodies (83698NED)",
    homepage: "https://opendata.cbs.nl/ODataApi/OData/86247NED",
    licence: "CC-BY-4.0",
    attribution: {
      en: "Gebieden in Nederland 2026: Statistics Netherlands (CBS), CC BY 4.0; names in other languages: Wikidata (CC0)",
      nl: "Gebieden in Nederland 2026: Centraal Bureau voor de Statistiek (CBS), CC BY 4.0; namen in andere talen: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["netherlands"],
  },
  {
    // Belgium's places, read 2026-12-01. The hierarchy is Statistics Belgium's (Statbel): its
    // dissemination platform be.STAT, the views "Number of local units per quarter, per
    // municipality" in English, Dutch and French (JSON, sha256 9a90ad24…d8f8, d8cce9f2…3806,
    // 1e787382…2c48), one row per municipality with its region, province (none in Brussels) and
    // administrative arrondissement, after the mergers of 1 January 2025. The municipalities and
    // their NIS codes are Eurostat's list of local administrative units "EU-27-LAU-2026-NUTS-2024"
    // (sheet BE, version of 22 September 2026, sha256 667bb208…2fd8), which Statbel delivers: 565,
    // matched to be.STAT by name. The be.STAT view does not list Herstappe (73028); it takes the
    // arrondissement of the other municipalities of its NUTS 3 region (BE223, Tongeren).
    // The codes of the regions, provinces and arrondissements are Wikidata's (NIS code, P1567), each
    // checked against the leading digits of its municipalities' codes. Which communities overlap
    // which municipalities: the Constitution (Art. 2, 127, 128, 130; the Chamber's editions of
    // March 2021), vlaanderen.be ("Taalgebieden in België"), federation-wallonie-bruxelles.be
    // ("Périmètre territorial") and Eurostat's NUTS 2024 names (BE336, "Bezirk Verviers —
    // Deutschsprachige Gemeinschaft"). Names: Statbel's Dutch and French, Eurostat's for the
    // German-language municipalities, Wikidata's labels (CC0) for the other languages.
    // statbel.fgov.be, where its REFNIS file is, answered Solon's reader with a CAPTCHA.
    key: "be-statbel-units",
    publisher: "Statistics Belgium (Statbel); Eurostat; Wikidata",
    dataset:
      "Regions, provinces, administrative arrondissements and municipalities (be.STAT, 1 January 2025 map) with their NIS codes (Eurostat LAU 2026)",
    homepage: "https://bestat.statbel.fgov.be/bestat/",
    licence: "LicenseRef-be-official-facts",
    attribution: {
      en: "Administrative units: Statistics Belgium (Statbel), be.STAT; NIS codes: Eurostat, local administrative units (LAU) 2026; names in other languages: Wikidata (CC0)",
      nl: "Administratieve eenheden: Statbel (Algemene Directie Statistiek), be.STAT; NIS-codes: Eurostat, lokale administratieve eenheden (LAU) 2026; namen in andere talen: Wikidata (CC0)",
      fr: "Unités administratives : Statbel (Direction générale Statistique), be.STAT ; codes INS : Eurostat, unités administratives locales (LAU) 2026 ; noms dans d’autres langues : Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["belgium"],
  },
  {
    // Belgium and each of its parts in Eurostat's figures: population on 1 January, area, GDP
    // and GDP per inhabitant (src/lib/config/places/regional-metrics.ts), by NUTS 2024 code.
    // BE1, BE2 and BE3 are the Brussels-Capital, Flemish and Walloon Regions (Eurostat's own
    // labels for them, read 2026-12-01); BE336, "Bezirk Verviers — Deutschsprachige
    // Gemeinschaft", is the German language area, the nine municipalities the German-speaking
    // Community overlaps (be-statbel-units). The Walloon Region's figures include BE336's. The
    // Flemish and French Communities have no territory of their own in Brussels, so no region
    // of Eurostat's is theirs and they have no figures here.
    key: "eurostat-regions-be",
    publisher: EUROSTAT_REGIONAL_PUBLISHER,
    dataset:
      "Population on 1 January (demo_r_pjanaggr3), area (reg_area3) and GDP (nama_10r_3gdp) by NUTS region",
    homepage: "https://ec.europa.eu/eurostat/web/regions/database",
    licence: "LicenseRef-eurostat-reuse",
    attribution: {
      en: "Eurostat, regional statistics by NUTS region (demo_r_pjanaggr3, reg_area3, nama_10r_3gdp)",
      de: "Eurostat, Regionalstatistik nach NUTS-Regionen (demo_r_pjanaggr3, reg_area3, nama_10r_3gdp)",
      fr: "Eurostat, statistiques régionales par région NUTS (demo_r_pjanaggr3, reg_area3, nama_10r_3gdp)",
      it: "Eurostat, statistiche regionali per regione NUTS (demo_r_pjanaggr3, reg_area3, nama_10r_3gdp)",
      ru: "Евростат, региональная статистика по регионам NUTS (demo_r_pjanaggr3, reg_area3, nama_10r_3gdp)",
    },
    // Monthly: Eurostat updates these tables a few times a year (last on 19 November 2026 for
    // population, 22 January for area, 10 February for GDP).
    cadence: "0 5 21 * *",
    adapter: "eurostat_json",
    options: {
      geos: [
        { code: "BE", place: { scheme: COUNTRY_SCHEME, value: "BE" } },
        { code: "BE1", place: { scheme: "iso_3166_2", value: "BE-BRU" } },
        { code: "BE2", place: { scheme: "iso_3166_2", value: "BE-VLG" } },
        { code: "BE3", place: { scheme: "iso_3166_2", value: "BE-WAL" } },
        { code: "BE336", place: { scheme: "wikidata", value: "Q90027" } },
      ],
      fromYear: 2010,
      requests: REGIONAL_REQUESTS,
    },
    packs: ["belgium"],
  },
  {
    // Switzerland, each canton and Liechtenstein: population on 1 January, by NUTS 2024 code, the
    // same dataset for all so they compare. A canton is a NUTS 3 region there; Eurostat's labels
    // for the codes were read 2026-12-28. Eurostat publishes no GDP by canton.
    key: "eurostat-regions-ch-li",
    publisher: EUROSTAT_REGIONAL_PUBLISHER,
    dataset: "Population on 1 January (demo_r_pjanaggr3) by NUTS region",
    homepage: "https://ec.europa.eu/eurostat/web/regions/database",
    licence: "LicenseRef-eurostat-reuse",
    attribution: {
      en: "Eurostat, regional statistics by NUTS region (demo_r_pjanaggr3)",
      de: "Eurostat, Regionalstatistik nach NUTS-Regionen (demo_r_pjanaggr3)",
      fr: "Eurostat, statistiques régionales par région NUTS (demo_r_pjanaggr3)",
      it: "Eurostat, statistiche regionali per regione NUTS (demo_r_pjanaggr3)",
      ru: "Евростат, региональная статистика по регионам NUTS (demo_r_pjanaggr3)",
    },
    cadence: "0 5 22 * *",
    adapter: "eurostat_json",
    options: {
      geos: [
        { code: "CH", place: { scheme: COUNTRY_SCHEME, value: "CH" } },
        { code: "LI", place: { scheme: COUNTRY_SCHEME, value: "LI" } },
        { code: "CH011", place: { scheme: "bfs_canton", value: "22" } },
        { code: "CH012", place: { scheme: "bfs_canton", value: "23" } },
        { code: "CH013", place: { scheme: "bfs_canton", value: "25" } },
        { code: "CH021", place: { scheme: "bfs_canton", value: "2" } },
        { code: "CH022", place: { scheme: "bfs_canton", value: "10" } },
        { code: "CH023", place: { scheme: "bfs_canton", value: "11" } },
        { code: "CH024", place: { scheme: "bfs_canton", value: "24" } },
        { code: "CH025", place: { scheme: "bfs_canton", value: "26" } },
        { code: "CH031", place: { scheme: "bfs_canton", value: "12" } },
        { code: "CH032", place: { scheme: "bfs_canton", value: "13" } },
        { code: "CH033", place: { scheme: "bfs_canton", value: "19" } },
        { code: "CH040", place: { scheme: "bfs_canton", value: "1" } },
        { code: "CH051", place: { scheme: "bfs_canton", value: "8" } },
        { code: "CH052", place: { scheme: "bfs_canton", value: "14" } },
        { code: "CH053", place: { scheme: "bfs_canton", value: "15" } },
        { code: "CH054", place: { scheme: "bfs_canton", value: "16" } },
        { code: "CH055", place: { scheme: "bfs_canton", value: "17" } },
        { code: "CH056", place: { scheme: "bfs_canton", value: "18" } },
        { code: "CH057", place: { scheme: "bfs_canton", value: "20" } },
        { code: "CH061", place: { scheme: "bfs_canton", value: "3" } },
        { code: "CH062", place: { scheme: "bfs_canton", value: "4" } },
        { code: "CH063", place: { scheme: "bfs_canton", value: "5" } },
        { code: "CH064", place: { scheme: "bfs_canton", value: "6" } },
        { code: "CH065", place: { scheme: "bfs_canton", value: "7" } },
        { code: "CH066", place: { scheme: "bfs_canton", value: "9" } },
        { code: "CH070", place: { scheme: "bfs_canton", value: "21" } },
      ],
      fromYear: 2014,
      requests: REGIONAL_REQUESTS.filter((r) => r.dataset === "demo_r_pjanaggr3"),
    },
    packs: ["switzerland", "liechtenstein"],
  },
  {
    // Brazil's places, from IBGE's localities API, read 2026-12-01: /estados, the 27 federative
    // units with their two-digit codes; /municipios, 5,571 municipal-level entries with their
    // seven-digit codes, each in the state its code begins with. Two entries are no municipality:
    // Brasília (5300108), the Federal District's own entry, since the District "vedada sua divisão
    // em Municípios" (Constitution, Art. 32, planalto.gov.br); and Fernando de Noronha (2605459),
    // which ADCT Art. 15 reincorporated into Pernambuco and whose Constitution (Art. 75, as amended
    // by EC No. 68 of 18 December 2025, legis.alepe.pe.gov.br) calls it "o Distrito Estadual de
    // Fernando de Noronha". So 26 states, the Federal District, 5,569 municipalities and one state
    // district. www.ibge.gov.br and the API's documentation answered 403, so IBGE's terms were not
    // read (licences.ts, `LicenseRef-br-official-facts`). Wikidata items by IBGE code (P1585) or
    // ISO 3166-2 code (P300); names in other languages are their labels (CC0). Written by
    // scripts/places/brazil-units.py.
    key: "br-ibge-units",
    publisher: "Brazilian Institute of Geography and Statistics (IBGE); Wikidata",
    dataset: "Localities API: federative units and municipalities",
    homepage: "https://servicodados.ibge.gov.br/api/v1/localidades/municipios",
    licence: "LicenseRef-br-official-facts",
    attribution: {
      en: "States and municipalities: Brazilian Institute of Geography and Statistics (IBGE), localities API; names in other languages: Wikidata (CC0)",
      pt: "Estados e municípios: Instituto Brasileiro de Geografia e Estatística (IBGE), API de localidades; nomes em outras línguas: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["brazil"],
  },
  {
    // Argentina's places, from the Georef API of the government's data portal
    // (apis.datos.gob.ar/georef/api, Servicio de Normalización de Datos Geográficos), read
    // 2026-12-01: /provincias (24, with ISO 3166-2 codes), /departamentos (529) and /municipios
    // (2,082 local governments), every row from the Instituto Geográfico Nacional ("fuente":
    // "IGN"). Its terms: "se disponibilizan bajo la licencia Creative Commons Attribution 4.0"
    // (datosgobar.github.io/georef-ar-api/terms/). The City's comunas are its departments, by
    // INDEC's Resolución 55/2019. Left out: the local governments of the five provinces where
    // IGN lists exactly one for each department (02, 06, 46, 50, 70), since the department stands
    // for both; and Tierra del Fuego's departments "Antártida Argentina" (94028) and "Islas del
    // Atlántico Sur" (94021), whose territory Solon's world list holds as Antarctica, the Falkland
    // Islands and South Georgia and the South Sandwich Islands. Wikidata items for the provinces by
    // ISO 3166-2 code (P300), their labels (CC0); Wikidata has no property for the departments'
    // codes. Written by scripts/places/argentina-units.py.
    key: "ar-ign-units",
    publisher: "Instituto Geográfico Nacional (IGN), Georef API (datos.gob.ar); Wikidata",
    dataset:
      "Provinces, departments and local governments (Servicio de Normalización de Datos Geográficos)",
    homepage: "https://datosgobar.github.io/georef-ar-api/",
    licence: "CC-BY-4.0",
    attribution: {
      en: "Provinces, departments and local governments: Instituto Geográfico Nacional (IGN), Georef API, datos.gob.ar, CC BY 4.0; names in other languages: Wikidata (CC0)",
      es: "Provincias, departamentos y gobiernos locales: Instituto Geográfico Nacional (IGN), API Georef, datos.gob.ar, CC BY 4.0; nombres en otros idiomas: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["argentina"],
  },
  {
    // Chile's places, from the Library of the National Congress (BCN), "Mapas vectoriales"
    // (www.bcn.cl/siit/mapas_vectoriales), read 2026-12-01: the attribute tables of its commune,
    // province and region layers (comunas_final.zip, sha256 cca97e9c…30a6; Provincias_Final.zip,
    // 801c9ea8…b9b3; Regiones.zip, 93b3efc9…db97), with each unit's CUT code. 345 communes, 56
    // provinces and 16 regions; each layer's "Zona sin demarcar" (code 0) is no unit. The commune
    // of Antártica (12202) is not in the layer and is not added: Solon's world list holds
    // Antarctica as a place of its own. Names: the regions' as BCN's page "Regiones" writes them;
    // a province's or commune's as BCN's page for its region writes it where the two differ only
    // in accents (Chiloé, Última Esperanza, Ránquil). BCN's terms on the layers' page: "Las
    // personas o instituciones pueden usar libremente esta información, señalando como fuente a la
    // Biblioteca del Congreso Nacional de Chile." SUBDERE's CUT list and map service answered 418
    // and 404, and apis.digital.gob.cl answered 502. Wikidata items by CUT code (P6929), a region's
    // ISO 3166-2 code (P300) by its item, their labels (CC0). Written by
    // scripts/places/chile-units.py.
    key: "cl-bcn-units",
    publisher: "Library of the National Congress of Chile (BCN); Wikidata",
    dataset: "Mapas vectoriales: regional, provincial and communal division, with CUT codes",
    homepage: "https://www.bcn.cl/siit/mapas_vectoriales",
    licence: "LicenseRef-cl-bcn-free-use",
    attribution: {
      en: "Regions, provinces and communes: Library of the National Congress of Chile (BCN), Mapas vectoriales; names in other languages: Wikidata (CC0)",
      es: "Regiones, provincias y comunas: Biblioteca del Congreso Nacional de Chile (BCN), Mapas vectoriales; nombres en otros idiomas: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["chile"],
  },
  {
    // Italy's places, from ISTAT's SITUAS (situas.istat.it), the list "at the current date" that
    // ISTAT's page "Codici statistici delle unità amministrative territoriali" points to, read
    // 2026-12-02 for 02/12/2026 (situas-servizi.istat.it/publish/reportspooljson, reports 68, 64
    // and 61): 20 regions (5 of special statute), 110 supra-municipal units (83 provinces, 15
    // metropolitan cities, 6 free municipal consortia, 2 autonomous provinces and Friuli-Venezia
    // Giulia's 4 "unità non amministrative") and 7,894 comuni, each with its code, unit and region.
    // Sardinia's units are those of Regional Law 7/2021 and the Regional Government's resolution
    // 36/34 of 9 July 2025, recoded from 1 January 2026 (ISTAT's page). ISTAT's permalink file
    // Elenco-comuni-italiani.csv still held 7,896 comuni and Sardinia's former units, so it is not
    // used. Names as ISTAT writes them, a comune's in Italian and, where ISTAT gives it, in German,
    // Ladin or Slovene beside it. ISTAT's terms: "tutti i contenuti pubblicati su questo sito sono
    // soggetti alla licenza Creative Commons – Attribuzione – versione 4.0" (istat.it/note-legali).
    // Wikidata items by ISTAT code (P635) or cadastral code (P806); a region's and, where the item
    // carries the unit's code, a unit's ISO 3166-2 code (P300); their labels (CC0). Written by
    // scripts/places/italy-units.py.
    key: "it-istat-units",
    publisher: "Italian National Institute of Statistics (ISTAT), SITUAS; Wikidata",
    dataset:
      "Statistical codes and names of the territorial units: regions, supra-municipal units and comuni",
    homepage:
      "https://www.istat.it/classificazione/codici-dei-comuni-delle-province-e-delle-regioni/",
    licence: "CC-BY-4.0",
    attribution: {
      en: "Regions, provinces and comuni: Italian National Institute of Statistics (ISTAT), SITUAS, CC BY 4.0; names in other languages: Wikidata (CC0)",
      it: "Regioni, province e comuni: Istituto nazionale di statistica (Istat), SITUAS, CC BY 4.0; nomi in altre lingue: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["italy"],
  },
  {
    // Austria's places, from Statistik Austria, read 2026-12-02: the attribute tables of its
    // open-data layers "Gliederung Österreichs in Gemeinden" and "... in Politische Bezirke"
    // (data.statistik.gv.at, OGDEXT_GEM_1 and OGDEXT_POLBEZ_1, as of 2026-01-01), whose metadata
    // state "Lizenz Creative Commons Namensnennung 4.0 International", each Gemeinde and district
    // by its code; and, checked against them code by code and name by name, the lists
    // polbezirke.csv and gemliste_knz.csv ("Gebietsstand 2026", statistik.at/verzeichnis/reglisten,
    // linked from the page "Regionale Gliederungen"), for each district's Land and the Länder's
    // names, and which Gemeinden are Statutarstädte ("SR"). 2,092 Gemeinden and 94 districts, as
    // that page counts them. A Statutarstadt is a Gemeinde and its own district (B-VG Art. 116
    // para. 3): one place with both codes. Vienna is a Land, a district and a Gemeinde: the Land
    // carries both codes, and its 23 districts sit in it. Croatian and Hungarian names of the
    // Burgenland Gemeinden that the Volksgruppengesetz, Anlage 1, names whole (RIS, Gesetzesnummer
    // 10000602; a law is free of copyright, Urheberrechtsgesetz § 7 para. 1). Wikidata items by
    // ISO 3166-2 code (P300) or Austrian municipality key (P964), a district's by the item its
    // Gemeinden are located in (P131); names in other languages are their labels (CC0). Written by
    // scripts/places/austria-units.py.
    key: "at-statistik-units",
    publisher: "Statistik Austria; Wikidata",
    dataset: "Gliederung Österreichs in Gemeinden und Politische Bezirke (regional classification)",
    homepage: "https://www.statistik.at/services/tools/services/regionales/regionale-gliederungen",
    licence: "CC-BY-4.0",
    attribution: {
      en: "Länder, districts and municipalities: Statistik Austria, data.statistik.gv.at, CC BY 4.0; Croatian and Hungarian names: Volksgruppengesetz, Anlage 1; names in other languages: Wikidata (CC0)",
      de: "Länder, Bezirke und Gemeinden: Statistik Austria, data.statistik.gv.at, CC BY 4.0; kroatische und ungarische Namen: Volksgruppengesetz, Anlage 1; Namen in anderen Sprachen: Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["austria"],
  },
  {
    // The United States' fifty states and the District of Columbia, by state
    // FIPS code, with each one's ISO 3166-2 code (`US-` and the postal code
    // the list gives), from the Census Bureau's state code list
    // (https://www2.census.gov/geo/docs/reference/state.txt, read 2026-11-08;
    // 60 and above, the outlying areas, are left out). The counties of each
    // state loaded so far (Wyoming's 23), by five-digit county FIPS code and
    // the name the Bureau's 2020 county code list gives
    // (codes2020/cou/st56_wy_cou2020.txt). Written by
    // `scripts/places-us-census.ts`; a state's counties are added by running
    // it again. The nation's names in other languages are CLDR's.
    key: "us-census-units",
    publisher: "United States Census Bureau",
    dataset: "State and county FIPS codes (ANSI) and 2020 county code lists",
    homepage: "https://www.census.gov/library/reference/code-lists/ansi.html",
    licence: "LicenseRef-us-federal-work",
    attribution: {
      en: "U.S. Census Bureau, state and county FIPS code lists (2020)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 5 1 *",
    adapter: "fixture",
    packs: ["united_states"],
  },
  {
    // The counties loaded so far, drawn: the Census Bureau's cartographic
    // boundary file of counties, 2017 edition (GENZ2017,
    // https://www2.census.gov/geo/tiger/GENZ2017/shp/), as the us-atlas
    // package (3.0.1, node_modules/us-atlas/counties-10m.json, README)
    // redistributes it as TopoJSON, simplified and in WGS84, keyed by county
    // FIPS code. Cut to the counties held and re-quantized by
    // `scripts/places-us-census.ts`; the edition is the dataset version.
    key: "us-census-county-boundaries",
    publisher: "United States Census Bureau",
    dataset: "Cartographic boundary file, counties, 2017 edition (via us-atlas 3.0.1)",
    homepage:
      "https://www.census.gov/geographies/mapping-files/time-series/geo/carto-boundary-file.html",
    licence: "LicenseRef-us-federal-work",
    attribution: {
      en: "U.S. Census Bureau, cartographic boundary files, 2017 edition",
    },
    cadence: "0 6 5 1 *",
    adapter: "fixture",
    packs: ["united_states"],
  },
  {
    // The federal income tax for taxable years beginning in 2026, from the
    // IRS's own revenue procedure, Rev. Proc. 2025-32 (read as
    // https://www.irs.gov/pub/irs-drop/rp-25-32.pdf on 2026-11-08):
    // section 4.01, Table 1 (married individuals filing joint returns,
    // § 1(j)(2)(A)) and Table 3 (unmarried individuals, § 1(j)(2)(C)), and
    // section 4.14(1), the standard deduction under § 63(c)(2): 32,200 and
    // 16,100 dollars. Each tariff is its table moved up by its status's
    // standard deduction, with the tax the table states at each step
    // (single: 1,240 at 12,400 … 192,979.25 at 640,600 of taxable income;
    // joint: 2,480 at 24,800 … 206,583.50 at 768,700). Valid for 2026 only:
    // the next procedure brings 2027's.
    key: "us-federal-income-tax",
    publisher: "Internal Revenue Service",
    dataset: "Rev. Proc. 2025-32, sections 4.01 (Tables 1 and 3) and 4.14(1), tax year 2026",
    homepage: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf",
    licence: "LicenseRef-us-federal-work",
    attribution: {
      en: "Internal Revenue Service, Rev. Proc. 2025-32, sections 4.01 and 4.14",
    },
    cadence: "0 6 5 1 *",
    adapter: "fixture",
    packs: ["united_states"],
  },
  {
    // Who moved between the states, 1991 to 2024: the IRS Statistics of Income's
    // state-to-state inflow files (returns, exemptions and adjusted gross income
    // by state of origin, a year being the second of the two filing years whose
    // addresses are compared), packed one pair of states a line by
    // `scripts/moves-us-states.ts` from the files downloaded on 2026-12-31.
    // What the count leaves out and the years it changed in are the source's
    // note (config/statistics/series-notes-us.ts). States by FIPS code.
    key: "us-irs-state-migration",
    publisher: "IRS Statistics of Income",
    dataset: "SOI Tax Stats: Migration Data, state-to-state inflows, 1990-1991 to 2023-2024",
    homepage: "https://www.irs.gov/statistics/soi-tax-stats-migration-data",
    licence: "LicenseRef-us-federal-work",
    attribution: {
      en: "Internal Revenue Service, Statistics of Income, U.S. population migration data",
      de: "Internal Revenue Service (US-Bundessteuerbehörde), Statistics of Income, Migrationsdaten der US-Bevölkerung",
      fr: "Internal Revenue Service (fisc fédéral des États-Unis), Statistics of Income, données de migration de la population",
      it: "Internal Revenue Service (fisco federale degli Stati Uniti), Statistics of Income, dati sulla migrazione della popolazione",
      ru: "Налоговая служба США (IRS), Statistics of Income, данные о миграции населения",
      zh: "美国国税局（IRS）收入统计处，美国人口迁移数据",
      ja: "米国内国歳入庁（IRS）所得統計部、米国人口移動データ",
      ko: "미국 국세청(IRS) 소득통계국, 미국 인구 이동 데이터",
    },
    // Nothing to fetch: the packed file is handed in after each new year is added.
    cadence: "0 6 5 1 *",
    adapter: "packed_flows",
    options: {
      place: { scheme: "us_state_fips" },
      measures: {
        households: { metric: "migration.tax_returns.returns" },
        people: { metric: "migration.tax_returns.exemptions" },
        income: { metric: "migration.tax_returns.income", currency: "USD" },
      },
    },
    packs: ["united_states"],
  },
  {
    // Wyoming levies no income tax: its rate is recorded as zero, not left
    // out, so a Wyoming place is estimated in full. Title 39 (Taxation and
    // Revenue), chapter 12 "Income Tax", holds one section, W.S. 39-12-101:
    // the state "preempt[s] for itself the field of imposing and levying
    // income taxes" and no county, city or town may levy one; no section
    // levies a tax. The Legislative Service Office's "Wyoming Statutory Tax
    // Structure: Title 39" (June 3, 2025), table "Wyoming Tax Rates and
    // Collections", gives the individual income tax as 0 %, FY24 collections
    // $0 (https://wyoleg.gov/InterimCommittee/2025/03-202506032-01WyomingtaxstructureratesandcollectionsJune32025.pdf).
    // Read from the Legislature's Title 39 file on 2026-11-08.
    key: "wy-income-tax",
    publisher: "Wyoming Legislature, Legislative Service Office",
    dataset: "Wyoming Statutes, Title 39, chapter 12 (W.S. 39-12-101)",
    homepage: "https://wyoleg.gov/statutes/compress/Title39.pdf",
    licence: "LicenseRef-public-domain-edicts",
    attribution: {
      en: "Wyoming Statutes § 39-12-101; Wyoming Legislative Service Office, Wyoming Statutory Tax Structure: Title 39 (3 June 2025)",
    },
    cadence: "0 6 5 1 *",
    adapter: "fixture",
    packs: ["united_states"],
  },
  {
    // Kept by hand, citing where each line was read (2026-11-10). The five
    // administrative-territorial units are those of the Constitution of the
    // Republic of South Ossetia, Art. 3 para. 2 ("состоит из пяти
    // административно-территориальных единиц: города Цхинвал, Дзауского,
    // Знаурского, Ленингорского и Цхинвальского районов"), at
    // https://parliamentrso.org/node/3567; the Russian names are the ones the
    // authority's statistics office prints
    // (https://ugosstat.ru/wp-content/uploads/2026/06/spravochnik-za-2025-g.pdf,
    // table 1.2). Wikidata item numbers and the Ossetian, English, German,
    // French and Italian names (attributed as names others use) are Wikidata's,
    // read from https://www.wikidata.org/wiki/Special:EntityData/<item>.json
    // (CC0). Nothing about who claims, administers or recognises the
    // territory is stated here: those rows come from their own sources.
    key: "so-constitution-units",
    publisher: "Parliament of the Republic of South Ossetia; Wikidata",
    dataset:
      "Constitution of the Republic of South Ossetia, Art. 1 and 3 (administrative-territorial units); item numbers and names from Wikidata",
    homepage: "https://parliamentrso.org/node/3567",
    licence: "LicenseRef-so-official-facts",
    attribution: {
      en: "Constitution of the Republic of South Ossetia, Art. 3 (parliamentrso.org); Wikidata (CC0)",
      ru: "Конституция Республики Южная Осетия, ст. 3 (parliamentrso.org); Wikidata (CC0)",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 3 1 *",
    adapter: "fixture",
    packs: ["south_ossetia"],
  },
  {
    // Kept by hand from the yearly compendium of South Ossetia's State Statistics Office
    // (so-series.ts): the office publishes a PDF each June and no database. The figures are
    // the office's own account, said so on every series (config/statistics/series-notes.ts).
    key: SO_SERIES_KEY,
    publisher: "State Statistics Office of the Republic of South Ossetia",
    dataset: "Statistical compendium for 2025 (Статистический сборник за 2025 год)",
    homepage: SO_COMPENDIUM_POST,
    licence: "LicenseRef-so-official-facts",
    attribution: {
      en: "State Statistics Office of the Republic of South Ossetia, Statistical compendium for 2025",
      ru: "Управление государственной статистики Республики Южная Осетия, Статистический сборник за 2025 год",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit; the office
    // publishes a year's compendium in June of the year after.
    cadence: "0 6 3 7 *",
    adapter: "csv_facts",
    options: SO_SERIES.options,
    pages: SO_SERIES.pages,
    packs: ["south_ossetia"],
  },
  {
    // The same compendium, by district (so-series.ts): the city of Tskhinval and the four
    // districts, on measures of their own, so a district never stands in a list of countries.
    key: SO_DISTRICT_SERIES_KEY,
    publisher: "State Statistics Office of the Republic of South Ossetia",
    dataset: "Statistical compendium for 2025, tables by city and district",
    homepage: SO_COMPENDIUM_POST,
    licence: "LicenseRef-so-official-facts",
    attribution: {
      en: "State Statistics Office of the Republic of South Ossetia, Statistical compendium for 2025",
      ru: "Управление государственной статистики Республики Южная Осетия, Статистический сборник за 2025 год",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit.
    cadence: "0 6 3 7 *",
    adapter: "csv_facts",
    options: SO_DISTRICT_SERIES.options,
    pages: SO_DISTRICT_SERIES.pages,
    packs: ["south_ossetia"],
  },
  {
    // The compendia the office publishes within the year (so-series.ts): January to March, to
    // June and to September, each a part of a year and stored as a variant of the yearly measure.
    key: SO_PART_YEAR_SERIES_KEY,
    publisher: "State Statistics Office of the Republic of South Ossetia",
    dataset:
      "Statistical compendia for January to March 2026 and for January to March, June and September 2025",
    homepage: SO_PART_YEAR_POST,
    licence: "LicenseRef-so-official-facts",
    attribution: {
      en: "State Statistics Office of the Republic of South Ossetia, statistical compendia for parts of 2025 and 2026",
      ru: "Управление государственной статистики Республики Южная Осетия, статистические сборники за периоды 2025 и 2026 годов",
    },
    // Nothing to fetch: the file is handed in (`places:import`) after each edit; the office
    // posts a period's compendium some months after it ends.
    cadence: "0 6 3 1,7 *",
    adapter: "csv_facts",
    options: SO_PART_YEAR_SERIES.options,
    pages: SO_PART_YEAR_SERIES.pages,
    packs: ["south_ossetia"],
  },
  {
    // Written by `scripts/places-il-cbs-localities.ts` from the locality file of Israel's Central
    // Bureau of Statistics as data.gov.il serves it (resource d47a54ff…, "קובץ היישובים 2023"):
    // each locality's code, Hebrew and English names and district. The districts' names in other
    // languages are Wikidata's labels of their items. Nothing to fetch: handed in by
    // `places:import`.
    key: "il-cbs-localities",
    publisher: "Israel Central Bureau of Statistics (data.gov.il); Wikidata",
    dataset:
      "Localities in Israel, locality file 2023 (קובץ היישובים 2023); district names from Wikidata",
    homepage: "https://data.gov.il/dataset/localities-in-israel",
    licence: "LicenseRef-il-datagov-other-open",
    attribution: {
      en: "Israel Central Bureau of Statistics, locality file 2023 (data.gov.il); Wikidata (CC0)",
      de: "Zentralbüro für Statistik Israels, Ortschaftsdatei 2023 (data.gov.il); Wikidata (CC0)",
      fr: "Bureau central des statistiques d'Israël, fichier des localités 2023 (data.gov.il) ; Wikidata (CC0)",
      it: "Ufficio centrale di statistica di Israele, file delle località 2023 (data.gov.il); Wikidata (CC0)",
      ru: "Центральное статистическое бюро Израиля, файл населённых пунктов 2023 (data.gov.il); Wikidata (CC0)",
    },
    cadence: "0 6 8 1 *",
    adapter: "fixture",
    packs: ["israel"],
  },
  // National statistics, each publisher one source for every country it covers, wherever that
  // country's places live: a new country is a line in the country registry, a new series a line
  // on its metric.
  worldBankSource(COUNTRIES.map((c) => c.a2)),
  oecdSource(COUNTRIES.map((c) => c.a2).filter((a2) => OECD_MEMBERS.includes(a2))),
  eurostatSource(COUNTRIES.map((c) => c.a2).filter((a2) => a2 in EUROSTAT_GOV_COUNTRIES)),
  ...worldSources(),
];

/**
 * The world pack's own sources: the country names and codes, and the
 * subdivisions of every country. The national statistics (World Bank, OECD,
 * Eurostat) are one source each for every country, built above.
 */
function worldSources(): SourceInput[] {
  return [
    {
      // Written by `scripts/places-world-countries.ts` from the country registry, itself
      // generated from Natural Earth 1:10m admin 0 (public domain), with each country's name in
      // five languages from Unicode CLDR. Nothing to fetch: handed in by `places:import`.
      key: "world-country-registry",
      publisher: "Natural Earth; Unicode CLDR",
      dataset: "Countries by ISO 3166-1 code (Natural Earth 1:10m) and their names (CLDR)",
      homepage: "https://www.naturalearthdata.com/about/terms-of-use/",
      licence: "Unicode-3.0",
      attribution: {
        en: "Country codes: Natural Earth (public domain). Country names: Unicode CLDR, © Unicode, Inc.",
      },
      cadence: "0 6 6 1 *",
      adapter: "fixture",
      packs: ["world"],
    },
    {
      // Written by `scripts/places-world-subdivisions.ts` from Wikidata (CC0): every item with
      // an ISO 3166-2 code (P300), under the country its code names, with its names in five
      // languages and its item number. Nothing to fetch: handed in by `places:import`.
      key: WORLD_SUBDIVISIONS_KEY,
      publisher: "Wikidata",
      dataset: "Subdivisions by ISO 3166-2 code (P300), their names and item numbers",
      homepage: "https://www.wikidata.org/wiki/Property:P300",
      licence: "CC0-1.0",
      attribution: {
        en: "Wikidata (CC0)",
        de: "Wikidata (CC0)",
        fr: "Wikidata (CC0)",
        it: "Wikidata (CC0)",
        ru: "Wikidata (CC0)",
      },
      cadence: "0 6 7 1 *",
      adapter: "fixture",
      packs: ["world"],
    },
  ];
}
