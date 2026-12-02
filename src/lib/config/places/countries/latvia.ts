import type { CountryPackInput } from "../schema";

/**
 * The Republic of Latvia, by its Classification of Administrative Territories and Territorial
 * Units (ATVK), kept by the Central Statistical Bureau: since the reform of 1 July 2021, seven
 * state cities with an administrative territory of their own and the municipalities (novadi),
 * as the annex to the Law on Administrative Territories and Populated Areas lists them; within
 * a municipality, its towns, its parishes (pagasti), and the three state cities that lie in one.
 */
export const latvia: CountryPackInput = {
  key: "latvia",
  names: {
    lv: "Latvija",
    en: "Latvia",
    de: "Lettland",
    fr: "Lettonie",
    it: "Lettonia",
    ru: "Латвия",
  },
  currency: "EUR",
  region: "LV",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["lv"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        lv: "Republika",
        de: "Republik",
        fr: "République",
        it: "Repubblica",
        ru: "Республика",
      },
    },
    {
      key: "state_city",
      parent: "nation",
      names: {
        en: "State city",
        lv: "valstspilsēta",
        de: "Republikstadt",
        fr: "ville d’État",
        it: "città statale",
        ru: "государственный город",
      },
    },
    {
      key: "municipality",
      parent: "nation",
      names: {
        en: "Municipality",
        lv: "novads",
        de: "Bezirk",
        fr: "municipalité",
        it: "comune",
        ru: "край",
      },
    },
    {
      // Jēkabpils, Ogre and Valmiera: state cities within a municipality's territory.
      key: "state_city_in_municipality",
      parent: "municipality",
      coverage: "partial",
      names: {
        en: "State city within a municipality",
        lv: "valstspilsēta novadā",
        de: "Republikstadt im Bezirk",
        fr: "ville d’État dans une municipalité",
        it: "città statale nel comune",
        ru: "государственный город в крае",
      },
    },
    {
      key: "municipal_town",
      parent: "municipality",
      coverage: "partial",
      names: {
        en: "Town",
        lv: "novada pilsēta",
        de: "Stadt",
        fr: "ville",
        it: "città",
        ru: "город края",
      },
    },
    {
      key: "pagasts",
      parent: "municipality",
      coverage: "partial",
      names: {
        en: "Parish",
        lv: "pagasts",
        de: "Gemeinde",
        fr: "paroisse",
        it: "parrocchia",
        ru: "волость",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "lv_atvk", "wikidata"],
  instrumentKinds: [],
};
