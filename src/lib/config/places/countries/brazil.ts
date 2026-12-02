import type { CountryPackInput } from "../schema";

/**
 * The Federative Republic of Brazil, as its Constitution organizes it (Art. 18: the Union, the
 * States, the Federal District and the Municipalities) and as IBGE's localities API lists the
 * units: the 26 states, the Federal District, which may not be divided into municipalities
 * (Art. 32), and the 5,569 municipalities, each in its state. Fernando de Noronha, which IBGE lists
 * among the municipalities, is Pernambuco's state district (Constitution of Pernambuco, Art. 75), a
 * level of its own. Each state keeps the ISO 3166-2 code the world pack held it by; IBGE's code is
 * beside it. The financial year is the calendar year (Lei 4.320/1964, Art. 34). Sources:
 * `br-ibge-units`.
 */
export const brazil: CountryPackInput = {
  key: "brazil",
  names: {
    pt: "Brasil",
    en: "Brazil",
    de: "Brasilien",
    fr: "Brésil",
    it: "Brasile",
    ru: "Бразилия",
    zh: "巴西",
    ja: "ブラジル",
    ko: "브라질",
  },
  currency: "BRL",
  region: "BR",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["pt"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Federative Republic",
        pt: "República Federativa",
        de: "Bundesrepublik",
        fr: "République fédérative",
        it: "Repubblica federale",
        ru: "Федеративная Республика",
        zh: "联邦共和国",
        ja: "連邦共和国",
        ko: "연방공화국",
      },
    },
    {
      key: "state",
      parent: "nation",
      names: {
        en: "State",
        pt: "estado",
        de: "Bundesstaat",
        fr: "État",
        it: "stato",
        ru: "штат",
        zh: "州",
        ja: "州",
        ko: "주",
      },
    },
    {
      // Brasília's Federal District: a federative unit of its own, with no municipalities.
      key: "federal_district",
      parent: "nation",
      coverage: "partial",
      names: {
        en: "Federal District",
        pt: "Distrito Federal",
        de: "Bundesdistrikt",
        fr: "District fédéral",
        it: "Distretto federale",
        ru: "федеральный округ",
        zh: "联邦区",
        ja: "連邦直轄区",
        ko: "연방구",
      },
    },
    {
      key: "municipality",
      parent: "state",
      names: {
        en: "Municipality",
        pt: "município",
        de: "Gemeinde",
        fr: "municipalité",
        it: "comune",
        ru: "муниципалитет",
        zh: "市",
        ja: "ムニシピオ",
        ko: "무니시피우",
      },
    },
    {
      // Fernando de Noronha: a state district of Pernambuco, in no municipality.
      key: "state_district",
      parent: "state",
      coverage: "partial",
      names: {
        en: "State district",
        pt: "distrito estadual",
        de: "Distrikt des Bundesstaates",
        fr: "district d’État",
        it: "distretto statale",
        ru: "округ штата",
        zh: "州辖区",
        ja: "州直轄区",
        ko: "주 직할구",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "br_ibge_code", "wikidata"],
  instrumentKinds: [],
};
