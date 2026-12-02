import type { CountryPackInput } from "../schema";

/**
 * The Italian Republic, made up of "Comuni, ... Province, ... Città metropolitane, ... Regioni e
 * ... Stato" (Constitution, Art. 114), by ISTAT's statistical codes as its SITUAS system lists them
 * at the current date: the 20 regions, five of them with a special statute (Art. 116: Friuli
 * Venezia Giulia, Sardinia, Sicily, Trentino-Alto Adige/Südtirol, made up of the autonomous
 * provinces of Trento and Bolzano, and Valle d'Aosta/Vallée d'Aoste); the 110 supra-municipal units
 * ISTAT counts (unità territoriali sovracomunali): 83 provinces, 15 metropolitan cities, 6 free
 * municipal consortia in Sicily, the 2 autonomous provinces and the 4 units of Friuli-Venezia
 * Giulia, which ISTAT lists as "Unità non amministrativa", the territories of its former provinces
 * kept for statistics; and the 7,894 comuni, each in its unit. Sardinia's units are those of its
 * reform in force since 1 January 2026, as ISTAT lists them. Each region keeps the ISO 3166-2 code
 * the world pack held it by, and so does each unit Wikidata gives the same code; ISTAT's code is
 * beside it. The financial year is the calendar year ("l'anno finanziario che comincia il 1°
 * gennaio e termina il 31 dicembre", Law 196/2009, Art. 20). Sources: `it-istat-units`.
 */
export const italy: CountryPackInput = {
  key: "italy",
  names: {
    it: "Italia",
    en: "Italy",
    de: "Italien",
    fr: "Italie",
    ru: "Италия",
    zh: "意大利",
    ja: "イタリア",
    ko: "이탈리아",
  },
  currency: "EUR",
  region: "IT",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["it"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        it: "Repubblica",
        de: "Republik",
        fr: "République",
        ru: "Республика",
        zh: "共和国",
        ja: "共和国",
        ko: "공화국",
      },
    },
    {
      key: "regione",
      parent: "nation",
      names: {
        en: "Region",
        it: "regione",
        de: "Region",
        fr: "région",
        ru: "область",
        zh: "大区",
        ja: "州",
        ko: "주",
      },
    },
    {
      // ISTAT's "unità territoriale sovracomunale": a province, metropolitan city, free municipal
      // consortium or autonomous province, or one of Friuli-Venezia Giulia's statistical units.
      key: "supra_municipal",
      parent: "regione",
      names: {
        en: "Province or equivalent",
        it: "unità territoriale sovracomunale",
        de: "Provinz oder entsprechende Einheit",
        fr: "province ou équivalent",
        ru: "провинция или равнозначная единица",
        zh: "省级单位",
        ja: "県相当の単位",
        ko: "도급 단위",
      },
    },
    {
      key: "comune",
      parent: "supra_municipal",
      names: {
        en: "Comune",
        it: "comune",
        de: "Gemeinde",
        fr: "commune",
        ru: "коммуна",
        zh: "市镇",
        ja: "コムーネ",
        ko: "코무네",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "it_istat_code", "it_cadastral_code", "wikidata"],
  instrumentKinds: [],
};
