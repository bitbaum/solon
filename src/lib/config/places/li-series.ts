/**
 * Liechtenstein's own series: which table of the office's PxWeb database (eTab) each national
 * measure is read from, by the office's own labels. Every table was opened and its cells compared
 * with the database's plain JSON on 2026-12-27; how each is counted is in
 * config/statistics/series-notes.ts.
 */
const PLACE = { scheme: "iso_3166_1", value: "LI" } as const;
const API = "https://etab.llv.li/PXWeb/api/v1/de/eTab";
/** The same table for a person, under the database's folder names joined as PxWeb joins them. */
const page = (table: readonly string[]) => {
  const [file, ...folders] = [...table].reverse();
  const node = ["eTab", ...folders.reverse()].join("__");
  return `https://etab.llv.li/PXWeb/pxweb/de/eTab/${encodeURIComponent(node)}/${file}/`;
};
const YEAR = { dimension: "Jahr" } as const;

const TOTAL_CARS = {
  table: ["Mobilität und Verkehr", "Fahrzeugbestand", "Alle Fahrzeuge", "562.010.px"],
  time: { dimension: "Stichtag", written: "day" },
} as const;
const TRADE = {
  table: [
    "Volkswirtschaft und Preise",
    "Warenhandel",
    "Methodik Versand- und Empfangsort",
    "Jahr",
    "312.091.px",
  ],
  time: YEAR,
} as const;
const JOBS = {
  table: ["Arbeit und Erwerb", "Beschäftigung", "281.003.px"],
  time: YEAR,
} as const;
const INCOME = {
  table: ["Soziales", "Vermögens- und Einkommensverteilung", "Indikatoren", "411.111.px"],
  time: YEAR,
} as const;
const EQUIVALISED = {
  Einheit: "Personen",
  "Vermögens-/Einkommensgrösse": "Verfügbares Äquivalenzeinkommen",
} as const;
const ACCOUNTS = ["Volkswirtschaft und Preise", "Volkswirtschaftliche Gesamtrechnungen"] as const;
const GDP = { "Aggregat / Indikator": "Bruttoinlandsprodukt (BIP)" } as const;

const SERIES = [
  {
    metric: "population.on_31_december",
    table: ["Bevölkerung", "Bevölkerungsstand", "Stichtag 31 Dezember", "211.002.px"],
    time: YEAR,
    where: { Staatsbürgerschaft: "Staatsbürgerschaft - Total" },
  },
  {
    metric: "population.births",
    table: ["Bevölkerung", "Geburten, Todesfälle", "Geburten", "221.101.px"],
    time: YEAR,
    where: { Kennzahl: "Lebendgeborene" },
  },
  {
    metric: "population.deaths",
    table: ["Bevölkerung", "Geburten, Todesfälle", "Todesfälle", "221.201.px"],
    time: YEAR,
    where: { Kennzahl: "Gestorbene" },
  },
  {
    metric: "population.net_migration",
    table: ["Bevölkerung", "Bevölkerungsbewegung", "212.001.px"],
    time: YEAR,
    where: { Kennzahl: "Gesamtwanderungssaldo" },
  },
  {
    metric: "population.naturalisations",
    table: ["Bevölkerung", "Einbürgerungen, Registrierungen", "232.001.px"],
    time: YEAR,
    where: { Einbürgerungsart: "Einbürgerung - Total" },
  },
  {
    metric: "work.employed",
    ...JOBS,
    where: { Wohnsitz: "Wohnsitz - Total", Arbeitsgemeinde: "Liechtenstein" },
  },
  {
    metric: "work.commuters_from_abroad",
    ...JOBS,
    where: { Arbeitsgemeinde: "Liechtenstein" },
    share: { dimension: "Wohnsitz", part: "- Ausland", whole: "Wohnsitz - Total" },
  },
  {
    metric: "work.registered_unemployment",
    table: ["Arbeit und Erwerb", "Arbeitslosigkeit", "284.101.px"],
    time: YEAR,
    where: { Monat: "Durchschnitt" },
    divideBy: 100,
  },
  {
    metric: "work.median_wage_chf",
    table: ["Arbeit und Erwerb", "Löhne", "291.001.px"],
    time: YEAR,
    where: { Kennzahl: "Median" },
  },
  // The office changed its method for 2023 and did not carry it back: each table up to the change.
  {
    metric: "economy.gdp_chf",
    table: [...ACCOUNTS, "ESVG 2010", "301.101.px"],
    time: YEAR,
    where: GDP,
    toYear: 2022,
  },
  {
    metric: "economy.gdp_chf",
    table: [...ACCOUNTS, "ESVG 2010 neu", "301.201.px"],
    time: YEAR,
    where: GDP,
    fromYear: 2023,
  },
  ...(
    [
      ["trade.goods_exports_chf", "Direktexport"],
      ["trade.goods_imports_chf", "Direktimport"],
    ] as const
  ).map(([metric, direction]) => ({
    metric,
    ...TRADE,
    where: {
      Warenart: "Konjunkturelles Total (Total 1)",
      Richtung: direction,
      Einheit: "Mio. CHF",
    },
  })),
  {
    metric: "health.spending_per_person_chf",
    table: ["Gesundheit", "Gesundheitsausgaben", "461.001.px"],
    time: YEAR,
    where: {
      "Leistungserbringer der Gesundheitsversorgung":
        "Leistungserbringer der Gesundheitsversorgung - Total",
      Einheit: "CHF pro Einwohner",
    },
  },
  { metric: "income.gini", ...INCOME, where: { ...EQUIVALISED, Kennzahl: "Gini-Koeffizient" } },
  {
    metric: "income.median_disposable_chf",
    ...INCOME,
    where: { ...EQUIVALISED, Kennzahl: "Median (CHF)" },
  },
  {
    metric: "environment.greenhouse_gases",
    table: ["Raum, Umwelt und Energie", "Luft, Klima", "531.201.px"],
    time: YEAR,
    where: { Treibhausgas: "Treibhausgas - Total inkl. BBF (Gg CO2-Äquiv.)" },
  },
  {
    metric: "environment.municipal_waste_per_person",
    table: ["Raum, Umwelt und Energie", "Abfall", "533.101.px"],
    time: YEAR,
    where: { Abfallkategorie: "- Siedlungsabfälle", Kennzahl: "kg pro Kopf" },
  },
  {
    metric: "energy.use_per_person",
    table: ["Raum, Umwelt und Energie", "Energie", "551.101.px"],
    time: YEAR,
    where: { Einheit: "MWh pro Person", Energieträger: "Energieträger - Total" },
  },
  {
    metric: "transport.cars",
    ...TOTAL_CARS,
    where: { Fahrzeuggruppe: "Personenwagen", Treibstoffart: "Treibstoffart - Total" },
  },
  {
    metric: "transport.electric_car_share",
    ...TOTAL_CARS,
    where: { Fahrzeuggruppe: "Personenwagen" },
    share: { dimension: "Treibstoffart", part: "Elektrisch", whole: "Treibstoffart - Total" },
  },
];

export const LI_SERIES_KEY = "li-etab";

/** The source's options, and each measure's own table for a reader (the newest, where two are read). */
export const LI_SERIES = {
  options: { api: API, place: PLACE, series: SERIES },
  pages: Object.fromEntries(
    SERIES.map((s) => [
      s.metric,
      { code: s.table.at(-1)!.replace(/\.px$/, ""), page: page(s.table) },
    ]),
  ),
};
