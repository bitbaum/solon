import type { CountryPackInput } from "../schema";

/**
 * The Democratic People's Republic of Korea: its provinces (도) and the cities at the same level
 * (시), the thirteen places ISO 3166-2 lists for it, read from Wikidata. No register of the
 * Republic's own answered Solon's reader on 2026-12-01 (naenara.com.kp, kcna.kp), nor the
 * Republic of Korea's Ministry of Unification portal about it; a place's Korean name is
 * Wikidata's label until one does (ROADMAP, `places-kp-register`).
 */
export const northKorea: CountryPackInput = {
  key: "north_korea",
  names: {
    ko: "조선민주주의인민공화국",
    en: "North Korea",
    de: "Nordkorea",
    fr: "Corée du Nord",
    it: "Corea del Nord",
    ru: "КНДР",
  },
  currency: "KPW",
  region: "KP",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["ko"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        ko: "공화국",
        de: "Republik",
        fr: "République",
        it: "Repubblica",
        ru: "Республика",
      },
    },
    {
      key: "province",
      parent: "nation",
      names: {
        en: "Province",
        ko: "도",
        de: "Provinz",
        fr: "province",
        it: "provincia",
        ru: "провинция",
      },
    },
    {
      key: "city",
      parent: "nation",
      names: { en: "City", ko: "시", de: "Stadt", fr: "ville", it: "città", ru: "город" },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "wikidata"],
  instrumentKinds: [],
};
