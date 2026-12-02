import type { CountryPackInput } from "../schema";

/**
 * Ukraine, as its own register states it: the Codifier of administrative-territorial
 * units and territories of territorial communities (KATOTTH), kept by the Ministry for
 * Communities and Territories Development. Its first level is the Autonomous Republic of
 * Crimea, the oblasts and the two cities with special status (Kyiv, Sevastopol); the second
 * the raions of the Autonomous Republic and the oblasts; the third the territorial
 * communities (hromadas). The two cities have no raions in the codifier, so the raion level
 * covers only part of the first.
 *
 * Every first-level unit keeps the ISO 3166-2 code the world pack held it by, so it keeps its
 * row, its figures and its photograph; KATOTTH's own code is beside it. Where another state
 * claims the same land (Constitution of the Russian Federation, Art. 65), the claim is a
 * contest between the two packs' units (`src/lib/config/places/contested.ts`), not a word in
 * this pack.
 */
export const ukraine: CountryPackInput = {
  key: "ukraine",
  names: {
    uk: "Україна",
    en: "Ukraine",
    de: "Ukraine",
    fr: "Ukraine",
    it: "Ucraina",
    ru: "Украина",
  },
  currency: "UAH",
  region: "UA",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["uk"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "State",
        uk: "держава",
        de: "Staat",
        fr: "État",
        it: "Stato",
        ru: "государство",
      },
    },
    {
      // KATOTTH's first level: the Autonomous Republic of Crimea, an oblast, a city with
      // special status.
      key: "oblast",
      parent: "nation",
      names: {
        en: "Region",
        uk: "регіон",
        de: "Region",
        fr: "région",
        it: "regione",
        ru: "регион",
      },
    },
    {
      key: "raion",
      parent: "oblast",
      coverage: "partial",
      names: { en: "Raion", uk: "район", de: "Rajon", fr: "raïon", it: "distretto", ru: "район" },
    },
    {
      key: "hromada",
      parent: "raion",
      names: {
        en: "Territorial community",
        uk: "територіальна громада",
        de: "Territoriale Gemeinde",
        fr: "communauté territoriale",
        it: "comunità territoriale",
        ru: "территориальная громада",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "ua_katotth", "wikidata"],
  instrumentKinds: [],
};
