/**
 * The themes /statistics groups its series under, so a reader finds a measure
 * by what it is about instead of scrolling every ranking. A series belongs to
 * the first theme whose prefix its key starts with; every statistic must land
 * in exactly one (tested in __tests__/themes.test.ts), so a new series either
 * fits a theme or the test says which one is missing.
 */
import type { LocalizedText } from "@/lib/config/places/schema";

export interface StatisticTheme {
  key: string;
  label: LocalizedText;
  /** Metric key prefixes, most specific first within the list of themes. */
  prefixes: readonly string[];
}

export const STATISTIC_THEMES: readonly StatisticTheme[] = [
  {
    key: "size",
    label: {
      en: "Size of government",
      de: "Grösse des Staates",
      fr: "Taille de l'État",
      it: "Dimensione dello Stato",
      ru: "Размер государства",
    },
    prefixes: [
      "economy.government.",
      "budget.gg.expenditure.total",
      "budget.gg.revenue.total",
      "budget.gg.balance",
    ],
  },
  {
    key: "tax",
    label: {
      en: "Taxes",
      de: "Steuern",
      fr: "Impôts",
      it: "Imposte",
      ru: "Налоги",
    },
    prefixes: ["tax."],
  },
  {
    key: "spending",
    label: {
      en: "What government spends on",
      de: "Wofür der Staat ausgibt",
      fr: "Ce que l'État dépense",
      it: "In cosa spende lo Stato",
      ru: "На что тратит государство",
    },
    prefixes: ["budget.gg.expenditure."],
  },
  {
    key: "revenue",
    label: {
      en: "Where government revenue comes from",
      de: "Woher die Einnahmen des Staates kommen",
      fr: "D'où viennent les recettes de l'État",
      it: "Da dove vengono le entrate dello Stato",
      ru: "Откуда доходы государства",
    },
    prefixes: ["budget.gg.revenue."],
  },
  {
    key: "governance",
    label: {
      en: "How governance is rated",
      de: "Wie die Regierungsführung bewertet wird",
      fr: "Comment la gouvernance est évaluée",
      it: "Come viene valutata la governance",
      ru: "Как оценивается управление",
    },
    prefixes: ["governance."],
  },
  {
    key: "safety",
    label: {
      en: "Safety",
      de: "Sicherheit",
      fr: "Sécurité",
      it: "Sicurezza",
      ru: "Безопасность",
    },
    prefixes: ["crime."],
  },
  {
    key: "people",
    label: {
      en: "Population, area and output",
      de: "Bevölkerung, Fläche und Wirtschaftsleistung",
      fr: "Population, superficie et production",
      it: "Popolazione, superficie e produzione",
      ru: "Население, площадь и экономика",
    },
    prefixes: ["population.on_1_january", "geography.", "economy.gdp"],
  },
];

/** The theme a metric belongs to: the first whose prefix its key starts with. */
export function themeOf(metricKey: string): StatisticTheme | undefined {
  return STATISTIC_THEMES.find((theme) => theme.prefixes.some((p) => metricKey.startsWith(p)));
}
