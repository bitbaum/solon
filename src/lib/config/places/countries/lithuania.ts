import type { CountryPackInput } from "../schema";

/**
 * The Republic of Lithuania: its sixty municipalities (savivaldybės) and its ten counties
 * (apskritys), by the codes Statistics Lithuania gives them. The code lists Solon read state no
 * county for a municipality, so both stand directly under the nation until a source that
 * states the nesting is read (ROADMAP, `places-lt-nesting`).
 */
export const lithuania: CountryPackInput = {
  key: "lithuania",
  names: {
    lt: "Lietuva",
    en: "Lithuania",
    de: "Litauen",
    fr: "Lituanie",
    it: "Lituania",
    ru: "Литва",
  },
  currency: "EUR",
  region: "LT",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["lt"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        lt: "Respublika",
        de: "Republik",
        fr: "République",
        it: "Repubblica",
      },
    },
    {
      key: "county",
      parent: "nation",
      names: { en: "County", lt: "apskritis", de: "Bezirk", fr: "apskritis", it: "contea" },
    },
    {
      key: "municipality",
      parent: "nation",
      names: {
        en: "Municipality",
        lt: "savivaldybė",
        de: "Gemeinde",
        fr: "municipalité",
        it: "comune",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "lt_admin_code", "wikidata"],
  instrumentKinds: [],
};
