/**
 * A place's size and output as Eurostat publishes them for every country and every region
 * of its NUTS classification: population, area, gross domestic product and GDP per
 * inhabitant. Each metric is defined once here, with the dataset and the code it is read
 * from, so the metrics and the requests of a source that reads them (sources.ts) never
 * disagree. Definitions follow Eurostat's own metadata (demo_r_gind3_esms, reg_area3_esms,
 * reg_eco10_esms, read 2026-12-01).
 */
import type { LocalizedText, MetricInput } from "./schema";

export const EUROSTAT_REGIONAL_PUBLISHER = "Eurostat";
const browser = (dataset: string) =>
  `https://ec.europa.eu/eurostat/databrowser/view/${dataset}/default/table`;

/** What the figures cover: the place's own territory, everything inside it counted. */
const TERRITORY: LocalizedText = {
  en: "The territory of each place, as Eurostat's regions (NUTS) draw it. A place's figure includes every place inside it: a country's includes its regions', so the two are not added together.",
  de: "Das Gebiet jedes Ortes, wie Eurostats Regionen (NUTS) es abgrenzen. Die Zahl eines Ortes schliesst alle Orte in ihm ein: die eines Landes die seiner Regionen; die beiden werden deshalb nicht zusammengezählt.",
  fr: "Le territoire de chaque lieu, tel que les régions d'Eurostat (NUTS) le délimitent. Le chiffre d'un lieu comprend tous les lieux qu'il contient : celui d'un pays comprend ceux de ses régions, on ne les additionne donc pas.",
  it: "Il territorio di ogni luogo, come lo delimitano le regioni di Eurostat (NUTS). Il dato di un luogo comprende tutti i luoghi al suo interno: quello di un paese comprende quelli delle sue regioni, che quindi non si sommano.",
  ru: "Территория каждого места в границах регионов Евростата (NUTS). Показатель места включает все места внутри него: показатель страны включает показатели её регионов, поэтому их не складывают.",
};

/** The same, and where output is counted: where it is produced, divided by who lives there. */
const OUTPUT_TERRITORY: LocalizedText = {
  en: `${TERRITORY.en} GDP is counted where it is produced; per inhabitant, it is divided by the people who live there.`,
  de: `${TERRITORY.de} Das BIP wird dort gezählt, wo es erwirtschaftet wird; je Einwohner wird es durch die Menschen geteilt, die dort wohnen.`,
  fr: `${TERRITORY.fr} Le PIB est compté là où il est produit ; par habitant, il est divisé par les personnes qui y vivent.`,
  it: `${TERRITORY.it} Il PIL è contato dove è prodotto; per abitante, è diviso per le persone che vi abitano.`,
  ru: `${TERRITORY.ru} ВВП учитывается там, где он произведён; на душу населения он делится на людей, которые там живут.`,
};

export interface RegionalSeries {
  dataset: string;
  /** The dimension whose code is the series; every other dimension is fixed by `filters`. */
  dimension: string;
  filters: Readonly<Record<string, string>>;
  code: string;
  metric: MetricInput;
}

export const REGIONAL_SERIES: readonly RegionalSeries[] = [
  {
    dataset: "demo_r_pjanaggr3",
    dimension: "age",
    filters: { sex: "T", unit: "NR" },
    code: "TOTAL",
    metric: {
      key: "population.on_1_january",
      label: {
        en: "Population on 1 January",
        de: "Bevölkerung am 1. Januar",
        fr: "Population au 1er janvier",
        it: "Popolazione al 1° gennaio",
        ru: "Население на 1 января",
      },
      valueType: "number",
      unit: "count",
      plausible: { min: 0, max: 2_000_000_000 },
      statistic: {
        definition: {
          en: "The usually resident population on 1 January: everyone whose usual residence is in the place, as Eurostat publishes it from each country's statistical office.",
          de: "Die ständig ansässige Bevölkerung am 1. Januar: alle, deren üblicher Aufenthaltsort im Ort liegt, wie Eurostat sie nach den Angaben des statistischen Amts jedes Landes veröffentlicht.",
          fr: "La population résidente habituelle au 1er janvier : toutes les personnes dont la résidence habituelle se trouve dans le lieu, telle qu'Eurostat la publie d'après l'office statistique de chaque pays.",
          it: "La popolazione abitualmente residente al 1° gennaio: tutte le persone la cui dimora abituale è nel luogo, come la pubblica Eurostat sui dati dell'istituto statistico di ogni paese.",
          ru: "Постоянно проживающее население на 1 января: все, чьё обычное место жительства находится в этом месте, по данным Евростата от статистической службы каждой страны.",
        },
        scope: TERRITORY,
        series: {
          publisher: EUROSTAT_REGIONAL_PUBLISHER,
          code: "demo_r_pjanaggr3",
          url: browser("demo_r_pjanaggr3"),
          match: { sex: "T", unit: "NR", age: "TOTAL" },
          read: "eurostat_json",
        },
      },
    },
  },
  {
    dataset: "reg_area3",
    dimension: "landuse",
    filters: { unit: "KM2" },
    code: "TOTAL",
    metric: {
      key: "geography.area",
      label: {
        en: "Area (km²)",
        de: "Fläche (km²)",
        fr: "Superficie (km²)",
        it: "Superficie (km²)",
        ru: "Площадь (км²)",
      },
      valueType: "number",
      unit: "none",
      plausible: { min: 0, max: 20_000_000 },
      statistic: {
        definition: {
          en: "Total surface area in square kilometres: the land and the inland waters (lakes, rivers) within the place's boundaries, as Eurostat publishes it for every region.",
          de: "Gesamtfläche in Quadratkilometern: das Land und die Binnengewässer (Seen, Flüsse) innerhalb der Grenzen des Ortes, wie Eurostat sie für jede Region veröffentlicht.",
          fr: "Superficie totale en kilomètres carrés : les terres et les eaux intérieures (lacs, rivières) à l'intérieur des limites du lieu, telle qu'Eurostat la publie pour chaque région.",
          it: "Superficie totale in chilometri quadrati: le terre e le acque interne (laghi, fiumi) entro i confini del luogo, come la pubblica Eurostat per ogni regione.",
          ru: "Общая площадь в квадратных километрах: суша и внутренние воды (озёра, реки) в границах места, по данным Евростата для каждого региона.",
        },
        scope: TERRITORY,
        series: {
          publisher: EUROSTAT_REGIONAL_PUBLISHER,
          code: "reg_area3",
          url: browser("reg_area3"),
          match: { unit: "KM2", landuse: "TOTAL" },
          read: "eurostat_json",
        },
        // An area changes only when a boundary does, and boundaries are drawn by law: the same
        // figure year after year is the measurement, not a value carried forward.
        fixedByLaw: true,
      },
    },
  },
  {
    dataset: "nama_10r_3gdp",
    dimension: "unit",
    filters: {},
    code: "MIO_EUR",
    metric: {
      key: "economy.gdp",
      label: {
        en: "Gross domestic product (million euro)",
        de: "Bruttoinlandprodukt (Millionen Euro)",
        fr: "Produit intérieur brut (millions d'euros)",
        it: "Prodotto interno lordo (milioni di euro)",
        ru: "Валовой внутренний продукт (млн евро)",
      },
      valueType: "number",
      unit: "none",
      plausible: { min: 0, max: 30_000_000 },
      statistic: {
        definition: {
          en: "Gross domestic product at current market prices, in million euro: the final result of the production of the producer units resident in the place, as Eurostat's regional accounts (ESA 2010) count it.",
          de: "Bruttoinlandprodukt zu laufenden Marktpreisen, in Millionen Euro: das Endergebnis der Produktion der im Ort ansässigen Produktionseinheiten, wie Eurostats regionale Gesamtrechnungen (ESVG 2010) es zählen.",
          fr: "Produit intérieur brut aux prix courants du marché, en millions d'euros : le résultat final de la production des unités productrices résidentes du lieu, tel que les comptes régionaux d'Eurostat (SEC 2010) le comptent.",
          it: "Prodotto interno lordo a prezzi di mercato correnti, in milioni di euro: il risultato finale della produzione delle unità produttive residenti nel luogo, come lo contano i conti regionali di Eurostat (SEC 2010).",
          ru: "Валовой внутренний продукт в текущих рыночных ценах, в млн евро: конечный результат производства производственных единиц, находящихся в этом месте, по региональным счетам Евростата (ЕСС 2010).",
        },
        scope: OUTPUT_TERRITORY,
        series: {
          publisher: EUROSTAT_REGIONAL_PUBLISHER,
          code: "nama_10r_3gdp",
          url: browser("nama_10r_3gdp"),
          match: { unit: "MIO_EUR" },
          read: "eurostat_json",
        },
      },
    },
  },
  {
    dataset: "nama_10r_3gdp",
    dimension: "unit",
    filters: {},
    code: "EUR_HAB",
    metric: {
      key: "economy.gdp_per_head",
      label: {
        en: "GDP per inhabitant (euro)",
        de: "BIP je Einwohner (Euro)",
        fr: "PIB par habitant (euros)",
        it: "PIL per abitante (euro)",
        ru: "ВВП на жителя (евро)",
      },
      valueType: "number",
      unit: "none",
      plausible: { min: 0, max: 1_000_000 },
      statistic: {
        definition: {
          en: "Gross domestic product at current market prices per inhabitant, in euro, as Eurostat's regional accounts (ESA 2010) publish it.",
          de: "Bruttoinlandprodukt zu laufenden Marktpreisen je Einwohner, in Euro, wie Eurostats regionale Gesamtrechnungen (ESVG 2010) es veröffentlichen.",
          fr: "Produit intérieur brut aux prix courants du marché par habitant, en euros, tel que les comptes régionaux d'Eurostat (SEC 2010) le publient.",
          it: "Prodotto interno lordo a prezzi di mercato correnti per abitante, in euro, come lo pubblicano i conti regionali di Eurostat (SEC 2010).",
          ru: "Валовой внутренний продукт в текущих рыночных ценах на жителя, в евро, по региональным счетам Евростата (ЕСС 2010).",
        },
        scope: OUTPUT_TERRITORY,
        series: {
          publisher: EUROSTAT_REGIONAL_PUBLISHER,
          code: "nama_10r_3gdp",
          url: browser("nama_10r_3gdp"),
          match: { unit: "EUR_HAB" },
          read: "eurostat_json",
        },
      },
    },
  },
];

export const REGIONAL_METRICS: readonly MetricInput[] = REGIONAL_SERIES.map((s) => s.metric);

/** One request a dataset, every series read from it: what a source that reads them asks for. */
export const REGIONAL_REQUESTS = [...new Set(REGIONAL_SERIES.map((s) => s.dataset))].map(
  (dataset) => {
    const series = REGIONAL_SERIES.filter((s) => s.dataset === dataset);
    return {
      dataset,
      dimension: series[0]!.dimension,
      filters: series[0]!.filters,
      series: series.map((s) => ({ code: s.code, metric: s.metric.key, divideBy: 1 })),
    };
  },
);
