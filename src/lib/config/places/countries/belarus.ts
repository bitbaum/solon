import type { CountryPackInput } from "../schema";

/**
 * The Republic of Belarus: its six regions (voblasts) and the city of Minsk, and the districts
 * (raions) within each region. Read from Wikidata, because none of Belarus's own registers
 * (Belstat's SOATO, the National Cadastral Agency's register of administrative-territorial
 * units) answered Solon's reader on 2026-12-01; their codes are added when one does (ROADMAP,
 * `places-by-register`). Belarusian and Russian are both state languages (Constitution,
 * Art. 17), so a place has its own name in each.
 */
export const belarus: CountryPackInput = {
  key: "belarus",
  names: {
    be: "Беларусь",
    ru: "Беларусь",
    en: "Belarus",
    de: "Belarus",
    fr: "Biélorussie",
    it: "Bielorussia",
  },
  currency: "BYN",
  region: "BY",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["be", "ru"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        be: "Рэспубліка",
        ru: "Республика",
        de: "Republik",
        fr: "République",
        it: "Repubblica",
      },
    },
    {
      // A voblast, or the city of Minsk.
      key: "voblast",
      parent: "nation",
      names: {
        en: "Region",
        be: "рэгіён",
        ru: "регион",
        de: "Region",
        fr: "région",
        it: "regione",
      },
    },
    {
      key: "raion",
      parent: "voblast",
      coverage: "partial",
      names: { en: "District", be: "раён", ru: "район", de: "Rajon", fr: "raïon", it: "distretto" },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "wikidata"],
  instrumentKinds: [],
};
