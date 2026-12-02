import type { CountryPackInput } from "../schema";

/**
 * The Republic of Austria, by Statistik Austria's regional classification: the nine Länder; the
 * political districts (politische Bezirke) in each; the Statutarstädte, each a Gemeinde that is
 * its own district (B-VG Art. 116 para. 3), held once in its Land under the Gemeinde's name with
 * both codes; the Gemeinden, each in its district; and Vienna, a Land that is also a district and
 * a Gemeinde, with its 23 districts (Gemeindebezirke). 2,092 Gemeinden and 94 districts, as
 * Statistik Austria counts them. Each Land keeps the ISO 3166-2 code the world pack held it by.
 * The Croatian and Hungarian names of the Burgenland Gemeinden the Volksgruppengesetz names whole
 * are official names beside the German. The financial year is the calendar year
 * (Bundeshaushaltsgesetz 2013, § 4). Sources: `at-statistik-units`.
 */
export const austria: CountryPackInput = {
  key: "austria",
  names: {
    de: "Österreich",
    en: "Austria",
    fr: "Autriche",
    it: "Austria",
    ru: "Австрия",
    zh: "奥地利",
    ja: "オーストリア",
    ko: "오스트리아",
  },
  currency: "EUR",
  region: "AT",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["de"],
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
        zh: "共和国",
        ja: "共和国",
        ko: "공화국",
      },
    },
    {
      key: "land",
      parent: "nation",
      names: {
        en: "State (Land)",
        de: "Bundesland",
        fr: "Land",
        it: "Land",
        ru: "федеральная земля",
        zh: "联邦州",
        ja: "州",
        ko: "주",
      },
    },
    {
      // Vienna has none: it is its own district.
      key: "district",
      parent: "land",
      coverage: "partial",
      names: {
        en: "District",
        de: "Politischer Bezirk",
        fr: "district",
        it: "distretto",
        ru: "округ",
        zh: "县",
        ja: "郡",
        ko: "군",
      },
    },
    {
      // A Gemeinde with its own statute that is also its district (Innsbruck, Graz).
      key: "statutory_city",
      parent: "land",
      coverage: "partial",
      names: {
        en: "Statutory city",
        de: "Statutarstadt",
        fr: "ville statutaire",
        it: "città statutaria",
        ru: "статутарный город",
        zh: "法定城市",
        ja: "憲章都市",
        ko: "법정도시",
      },
    },
    {
      key: "municipality",
      parent: "district",
      names: {
        en: "Municipality",
        de: "Gemeinde",
        fr: "commune",
        it: "comune",
        ru: "община",
        zh: "市镇",
        ja: "基礎自治体",
        ko: "기초자치단체",
      },
    },
    {
      // Vienna's 23 districts (Gemeindebezirke).
      key: "city_district",
      parent: "land",
      coverage: "partial",
      names: {
        en: "District of Vienna",
        de: "Wiener Gemeindebezirk",
        fr: "arrondissement de Vienne",
        it: "distretto di Vienna",
        ru: "район Вены",
        zh: "维也纳区",
        ja: "ウィーンの区",
        ko: "빈의 구",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "at_gkz", "at_district_code", "wikidata"],
  instrumentKinds: [],
};
