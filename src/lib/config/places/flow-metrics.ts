import type { MetricInput } from "./schema";

/**
 * What is counted moving between two places (`flows`). A key says what is
 * counted and from which records, so another publisher's count of the same
 * kind of thing is another metric and the two never share a row. `flow.counts`
 * is the kind a reader chooses on a place's moves page.
 */
export const FLOW_METRICS: readonly MetricInput[] = [
  {
    // Returns filed: the tax agency's stand-in for households.
    key: "migration.tax_returns.returns",
    label: {
      en: "Households that moved, as income tax returns",
      de: "Umgezogene Haushalte, gezählt als Steuererklärungen",
      fr: "Ménages ayant déménagé, comptés en déclarations d’impôt",
      it: "Nuclei familiari trasferiti, contati come dichiarazioni dei redditi",
      ru: "Переехавшие домохозяйства, по числу налоговых деклараций",
      zh: "迁移的家庭，按所得税申报表计",
      ja: "転居した世帯（所得税申告書の数）",
      ko: "이주한 가구(소득세 신고서 기준)",
    },
    valueType: "number",
    unit: "count",
    flow: { counts: "households" },
  },
  {
    // Exemptions claimed on those returns (individuals in newer files): close to a head count.
    key: "migration.tax_returns.exemptions",
    label: {
      en: "People who moved, as exemptions on income tax returns",
      de: "Umgezogene Personen, gezählt als Abzüge auf Steuererklärungen",
      fr: "Personnes ayant déménagé, comptées en exemptions sur les déclarations d’impôt",
      it: "Persone trasferite, contate come esenzioni sulle dichiarazioni dei redditi",
      ru: "Переехавшие люди, по числу вычетов в налоговых декларациях",
      zh: "迁移的人口，按所得税申报表上的免税额人数计",
      ja: "転居した人（所得税申告書の人的控除の数）",
      ko: "이주한 사람(소득세 신고서의 인적공제 수 기준)",
    },
    valueType: "number",
    unit: "count",
    flow: { counts: "people" },
  },
  {
    // Adjusted gross income on the second year's return: earned the year before.
    key: "migration.tax_returns.income",
    label: {
      en: "Income of those who moved, as reported on their tax returns",
      de: "Einkommen der Umgezogenen laut ihren Steuererklärungen",
      fr: "Revenu des personnes ayant déménagé, selon leurs déclarations d’impôt",
      it: "Reddito di chi si è trasferito, secondo le dichiarazioni dei redditi",
      ru: "Доход переехавших по их налоговым декларациям",
      zh: "迁移者在纳税申报表上申报的收入",
      ja: "転居した人の所得（申告書の記載額）",
      ko: "이주한 사람의 소득(신고서 기재액)",
    },
    valueType: "number",
    unit: "currency",
    flow: { counts: "income", earnedBefore: 1 },
  },
];
