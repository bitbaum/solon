import type { CountryPackInput } from "../schema";

/**
 * The Republic of Chile, by its Códigos Únicos Territoriales as the Library of the National
 * Congress (BCN) maps them: 16 regions, 56 provinces and 345 communes, each in its province. The
 * commune of Antártica is not in BCN's layer and is not added: Antarctica is a place of its own in
 * Solon's world list. Each region keeps the ISO 3166-2 code the world pack held it by; its CUT is
 * beside it. The financial year is the calendar year (Decreto Ley 1.263 of 1975, Art. 12).
 * Sources: `cl-bcn-units`.
 */
export const chile: CountryPackInput = {
  key: "chile",
  names: {
    es: "Chile",
    en: "Chile",
    de: "Chile",
    fr: "Chili",
    it: "Cile",
    ru: "Чили",
    zh: "智利",
    ja: "チリ",
    ko: "칠레",
  },
  currency: "CLP",
  region: "CL",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["es"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        es: "República",
        de: "Republik",
        fr: "République",
        it: "Repubblica",
        ru: "Республика",
        zh: "共和国",
        ja: "共和国",
        ko: "공화국",
      },
    },
    {
      key: "administrative_region",
      parent: "nation",
      names: {
        en: "Region",
        es: "región",
        de: "Region",
        fr: "région",
        it: "regione",
        ru: "область",
        zh: "大区",
        ja: "州",
        ko: "주",
      },
    },
    {
      key: "province",
      parent: "administrative_region",
      names: {
        en: "Province",
        es: "provincia",
        de: "Provinz",
        fr: "province",
        it: "provincia",
        ru: "провинция",
        zh: "省",
        ja: "県",
        ko: "도",
      },
    },
    {
      key: "commune",
      parent: "province",
      names: {
        en: "Commune",
        es: "comuna",
        de: "Gemeinde",
        fr: "commune",
        it: "comune",
        ru: "коммуна",
        zh: "市镇",
        ja: "コムーナ",
        ko: "코무나",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "cl_cut", "wikidata"],
  instrumentKinds: [],
};
