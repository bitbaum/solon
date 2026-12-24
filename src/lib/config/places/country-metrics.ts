/**
 * The basic figures of every country: people, area, output, work and length of life, from the
 * World Bank's World Development Indicators. Each is its own measure with its own definition: a
 * mid-year estimate is not Eurostat's count on 1 January (regional-metrics.ts), and dollars are
 * not euros. Definitions follow the World Bank's own notes on each indicator
 * (https://api.worldbank.org/v2/indicator/<code>), and the bands its published values from 1990
 * on, both read 2026-12-24.
 *
 * GDP growth and inflation are not here yet: they are often negative, and the check for a lone
 * figure of the opposite sign (@bitbaum/datakit) would hold back a real recession.
 */
import type { LocalizedText, MetricInput } from "./schema";

const WHOLE_COUNTRY: LocalizedText = {
  en: "The whole country, every region included. It says nothing about how the figure differs inside it.",
  de: "Das ganze Land, alle Regionen eingeschlossen. Wie sich die Zahl innerhalb des Landes unterscheidet, sagt sie nicht.",
  fr: "Le pays entier, toutes régions comprises. Il ne dit rien des différences à l'intérieur du pays.",
  it: "L'intero paese, tutte le regioni comprese. Non dice nulla delle differenze al suo interno.",
  ru: "Вся страна, включая все регионы. О различиях внутри страны показатель ничего не говорит.",
};

export const COUNTRY_METRICS: readonly MetricInput[] = [
  {
    key: "population.mid_year",
    label: {
      en: "Population (mid-year estimate)",
      de: "Bevölkerung (Schätzung zur Jahresmitte)",
      fr: "Population (estimation au milieu de l'année)",
      it: "Popolazione (stima a metà anno)",
      ru: "Население (оценка на середину года)",
    },
    valueType: "number",
    unit: "count",
    plausible: { min: 100, max: 2_000_000_000 },
    statistic: {
      definition: {
        en: "All residents of the country, whatever their legal status or citizenship. The values are mid-year estimates, as the World Bank publishes them.",
        de: "Alle Einwohnerinnen und Einwohner des Landes, unabhängig von Rechtsstatus und Staatsangehörigkeit. Die Werte sind Schätzungen zur Jahresmitte, wie die Weltbank sie veröffentlicht.",
        fr: "Tous les résidents du pays, quels que soient leur statut juridique et leur nationalité. Les valeurs sont des estimations au milieu de l'année, telles que la Banque mondiale les publie.",
        it: "Tutti i residenti del paese, qualunque sia il loro stato giuridico o la cittadinanza. I valori sono stime a metà anno, come li pubblica la Banca mondiale.",
        ru: "Все жители страны независимо от правового статуса и гражданства. Значения — оценки на середину года, как их публикует Всемирный банк.",
      },
      scope: WHOLE_COUNTRY,
      series: {
        publisher: "World Bank, World Development Indicators",
        code: "SP.POP.TOTL",
        url: "https://data.worldbank.org/indicator/SP.POP.TOTL",
        read: "worldbank_indicators",
      },
    },
  },
  {
    key: "geography.surface_area",
    label: {
      en: "Surface area (km²)",
      de: "Gesamtfläche (km²)",
      fr: "Superficie totale (km²)",
      it: "Superficie totale (km²)",
      ru: "Общая площадь (км²)",
    },
    valueType: "number",
    unit: "none",
    plausible: { min: 0.1, max: 20_000_000 },
    statistic: {
      definition: {
        en: "The country's total area in square kilometres, including inland waters and some coastal waterways, as the FAO reports it and the World Bank publishes it.",
        de: "Die Gesamtfläche des Landes in Quadratkilometern, einschliesslich der Binnengewässer und einiger Küstengewässer, wie die FAO sie meldet und die Weltbank sie veröffentlicht.",
        fr: "La superficie totale du pays en kilomètres carrés, eaux intérieures et certaines voies d'eau côtières comprises, telle que la FAO la communique et que la Banque mondiale la publie.",
        it: "La superficie totale del paese in chilometri quadrati, comprese le acque interne e alcune vie d'acqua costiere, come la comunica la FAO e la pubblica la Banca mondiale.",
        ru: "Общая площадь страны в квадратных километрах, включая внутренние воды и некоторые прибрежные водные пути, по данным ФАО в публикации Всемирного банка.",
      },
      scope: WHOLE_COUNTRY,
      series: {
        publisher: "World Bank, World Development Indicators",
        code: "AG.SRF.TOTL.K2",
        url: "https://data.worldbank.org/indicator/AG.SRF.TOTL.K2",
        read: "worldbank_indicators",
      },
      fixedByLaw: true,
    },
  },
  {
    key: "economy.gdp_usd",
    label: {
      en: "Gross domestic product (million US dollars)",
      de: "Bruttoinlandprodukt (Millionen US-Dollar)",
      fr: "Produit intérieur brut (millions de dollars américains)",
      it: "Prodotto interno lordo (milioni di dollari USA)",
      ru: "Валовой внутренний продукт (млн долларов США)",
    },
    valueType: "number",
    unit: "none",
    plausible: { min: 1, max: 100_000_000 },
    statistic: {
      definition: {
        en: "The total income earned through the production of goods and services in the country in a year, at that year's prices, in million US dollars.",
        de: "Das gesamte Einkommen, das in einem Jahr durch die Produktion von Gütern und Dienstleistungen im Land erzielt wird, zu den Preisen dieses Jahres, in Millionen US-Dollar.",
        fr: "Le revenu total tiré de la production de biens et de services dans le pays en une année, aux prix de cette année, en millions de dollars américains.",
        it: "Il reddito totale ottenuto dalla produzione di beni e servizi nel paese in un anno, ai prezzi di quell'anno, in milioni di dollari USA.",
        ru: "Совокупный доход от производства товаров и услуг в стране за год в ценах этого года, в млн долларов США.",
      },
      scope: WHOLE_COUNTRY,
      series: {
        publisher: "World Bank, World Development Indicators",
        code: "NY.GDP.MKTP.CD",
        url: "https://data.worldbank.org/indicator/NY.GDP.MKTP.CD",
        read: "worldbank_indicators",
        divideBy: 1_000_000,
      },
    },
  },
  {
    key: "economy.gdp_per_head_usd",
    label: {
      en: "GDP per inhabitant (US dollars)",
      de: "BIP je Einwohner (US-Dollar)",
      fr: "PIB par habitant (dollars américains)",
      it: "PIL per abitante (dollari USA)",
      ru: "ВВП на жителя (доллары США)",
    },
    valueType: "number",
    unit: "none",
    plausible: { min: 10, max: 1_000_000 },
    statistic: {
      definition: {
        en: "Gross domestic product divided by the population, at each year's prices, in US dollars.",
        de: "Bruttoinlandprodukt geteilt durch die Bevölkerung, zu den Preisen des jeweiligen Jahres, in US-Dollar.",
        fr: "Produit intérieur brut divisé par la population, aux prix de chaque année, en dollars américains.",
        it: "Prodotto interno lordo diviso per la popolazione, ai prezzi di ogni anno, in dollari USA.",
        ru: "Валовой внутренний продукт, делённый на население, в ценах каждого года, в долларах США.",
      },
      scope: WHOLE_COUNTRY,
      series: {
        publisher: "World Bank, World Development Indicators",
        code: "NY.GDP.PCAP.CD",
        url: "https://data.worldbank.org/indicator/NY.GDP.PCAP.CD",
        read: "worldbank_indicators",
      },
    },
  },
  {
    key: "economy.unemployment",
    label: {
      en: "Unemployment (share of the labour force, ILO estimate)",
      de: "Arbeitslosigkeit (Anteil an den Erwerbspersonen, Schätzung der ILO)",
      fr: "Chômage (part de la population active, estimation de l'OIT)",
      it: "Disoccupazione (quota della forza lavoro, stima dell'OIL)",
      ru: "Безработица (доля рабочей силы, оценка МОТ)",
    },
    valueType: "number",
    unit: "ratio",
    plausible: { min: 0, max: 1 },
    statistic: {
      definition: {
        en: "The share of the labour force that is without work but available for and seeking employment, as the International Labour Organization models it.",
        de: "Der Anteil der Erwerbspersonen, die ohne Arbeit, aber verfügbar und auf Arbeitssuche sind, wie die Internationale Arbeitsorganisation ihn modelliert.",
        fr: "La part de la population active sans travail, mais disponible et à la recherche d'un emploi, telle que l'Organisation internationale du travail la modélise.",
        it: "La quota della forza lavoro che è senza lavoro, ma disponibile e in cerca di impiego, come la modella l'Organizzazione internazionale del lavoro.",
        ru: "Доля рабочей силы, которая не имеет работы, но готова работать и ищет её, по модели Международной организации труда.",
      },
      scope: WHOLE_COUNTRY,
      series: {
        publisher: "World Bank, World Development Indicators",
        code: "SL.UEM.TOTL.ZS",
        url: "https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS",
        read: "worldbank_indicators",
      },
    },
  },
  {
    key: "population.life_expectancy",
    label: {
      en: "Life expectancy at birth (years)",
      de: "Lebenserwartung bei Geburt (Jahre)",
      fr: "Espérance de vie à la naissance (années)",
      it: "Speranza di vita alla nascita (anni)",
      ru: "Ожидаемая продолжительность жизни при рождении (лет)",
    },
    valueType: "number",
    unit: "none",
    plausible: { min: 5, max: 100 },
    statistic: {
      definition: {
        en: "The number of years a newborn would live if the patterns of mortality at the time of its birth stayed the same throughout its life.",
        de: "Die Zahl der Jahre, die ein Neugeborenes leben würde, wenn die Sterblichkeit zur Zeit seiner Geburt sein Leben lang gleich bliebe.",
        fr: "Le nombre d'années que vivrait un nouveau-né si la mortalité au moment de sa naissance restait la même toute sa vie.",
        it: "Il numero di anni che vivrebbe un neonato se la mortalità al momento della nascita restasse la stessa per tutta la vita.",
        ru: "Число лет, которое прожил бы новорождённый, если бы смертность на момент его рождения оставалась неизменной всю его жизнь.",
      },
      scope: WHOLE_COUNTRY,
      series: {
        publisher: "World Bank, World Development Indicators",
        code: "SP.DYN.LE00.IN",
        url: "https://data.worldbank.org/indicator/SP.DYN.LE00.IN",
        read: "worldbank_indicators",
      },
    },
  },
];
