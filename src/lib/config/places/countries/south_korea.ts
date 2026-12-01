import type { CountryPackInput } from "../schema";

/**
 * The Republic of Korea, by the Ministry of the Interior and Safety's register of legal-dong
 * codes (법정동코드): its metropolitan and special cities and provinces (시·도), the cities,
 * counties and districts within them (시·군·구), and the districts within a city (구). On
 * 1 July 2026 the register ended Gwangju Metropolitan City and South Jeolla Province and began
 * 전남광주통합특별시 (code 12), so it lists sixteen first-level units. A unit keeps the
 * ISO 3166-2 code the world pack held it by, where ISO gives it one; the register's own code is
 * beside it, and is the key of a unit ISO does not list.
 */
export const southKorea: CountryPackInput = {
  key: "south_korea",
  names: {
    ko: "대한민국",
    en: "South Korea",
    de: "Südkorea",
    fr: "Corée du Sud",
    it: "Corea del Sud",
    ru: "Республика Корея",
  },
  currency: "KRW",
  region: "KR",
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
      key: "sido",
      parent: "nation",
      names: {
        en: "Province or metropolitan city",
        ko: "시·도",
        de: "Provinz oder Grossstadt",
        fr: "province ou ville métropolitaine",
        it: "provincia o città metropolitana",
        ru: "провинция или город",
      },
    },
    {
      key: "sigungu",
      parent: "sido",
      coverage: "partial",
      names: {
        en: "City, county or district",
        ko: "시·군·구",
        de: "Stadt, Landkreis oder Bezirk",
        fr: "ville, comté ou arrondissement",
        it: "città, contea o distretto",
        ru: "город, уезд или район",
      },
    },
    {
      // A district of a city that is not itself self-governing (일반구).
      key: "ilbangu",
      parent: "sigungu",
      coverage: "partial",
      names: {
        en: "District of a city",
        ko: "구",
        de: "Stadtbezirk",
        fr: "arrondissement de ville",
        it: "distretto di città",
        ru: "район города",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "kr_admin_code", "wikidata"],
  instrumentKinds: [],
};
