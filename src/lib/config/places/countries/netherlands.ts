import type { CountryPackInput } from "../schema";

/**
 * The Netherlands, by Statistics Netherlands' (CBS) "Gebieden in Nederland 2026" (table 86247NED,
 * modified 17 November 2026): its twelve provinces and the 342 municipalities (gemeenten) of 2026,
 * each in the province CBS places it in; and the three public bodies (openbare lichamen) of the
 * Caribbean Netherlands, Bonaire, Sint Eustatius and Saba, which CBS lists as GM9001 to GM9003
 * (table 83698NED) and describes as public bodies of the Netherlands since 10 October 2010.
 * Names in other languages from Wikidata (CC0), matched by CBS code. Sources: `nl-cbs-units`.
 */
export const netherlands: CountryPackInput = {
  key: "netherlands",
  names: {
    nl: "Nederland",
    en: "Netherlands",
    de: "Niederlande",
    fr: "Pays-Bas",
    it: "Paesi Bassi",
    ru: "Нидерланды",
  },
  currency: "EUR",
  region: "NL",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["nl"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: { en: "Country", nl: "land", de: "Land", fr: "pays", it: "paese", ru: "страна" },
    },
    {
      key: "province",
      parent: "nation",
      names: {
        en: "Province",
        nl: "provincie",
        de: "Provinz",
        fr: "province",
        it: "provincia",
        ru: "провинция",
      },
    },
    {
      // Bonaire, Sint Eustatius and Saba: in no province.
      key: "public_body",
      parent: "nation",
      coverage: "partial",
      names: {
        en: "Public body",
        nl: "openbaar lichaam",
        de: "öffentliche Körperschaft",
        fr: "entité publique",
        it: "ente pubblico",
        ru: "публичное образование",
      },
    },
    {
      key: "municipality",
      parent: "province",
      names: {
        en: "Municipality",
        nl: "gemeente",
        de: "Gemeinde",
        fr: "commune",
        it: "comune",
        ru: "община",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "nl_cbs_code", "wikidata"],
  instrumentKinds: [],
};
