import type { CountryPackInput } from "../schema";

/**
 * The Republic of Singapore: the five districts ISO 3166-2 lists for it, each the district of a
 * Community Development Council (Central Singapore, North East, North West, South East, South
 * West), as the People's Association and cdc.gov.sg name them; read from Wikidata. The Act and
 * the order that define the districts are on Singapore Statutes Online, which refused Solon's
 * reader on 2026-12-01 (ROADMAP, `places-sg-law`).
 */
export const singapore: CountryPackInput = {
  key: "singapore",
  names: {
    en: "Singapore",
    zh: "新加坡",
    ms: "Singapura",
    de: "Singapur",
    fr: "Singapour",
    it: "Singapore",
    ru: "Сингапур",
  },
  currency: "SGD",
  region: "SG",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["en"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        de: "Republik",
        fr: "République",
        it: "Repubblica",
        ru: "Республика",
      },
    },
    {
      key: "cdc_district",
      parent: "nation",
      names: {
        en: "Community Development Council district",
        de: "Bezirk eines Community Development Council",
        fr: "district de conseil de développement communautaire",
        it: "distretto di consiglio per lo sviluppo comunitario",
        ru: "округ совета по развитию общин",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "wikidata"],
  instrumentKinds: [],
};
