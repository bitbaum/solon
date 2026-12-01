import type { CountryPackInput } from "../schema";

/**
 * Israel's places as its Central Bureau of Statistics lists them in its locality file
 * (`il-cbs-localities`): the nation, the seven districts of the file, and every locality the file
 * gives an English name. The file's seventh district is its "Judea and Samaria Area" (אזור יהודה
 * ושומרון), the localities Israel lists in the West Bank; its Golan subdistrict lies in the
 * Northern District. That is Israel's own hierarchy, stated as Israel states it (places design
 * §4.5: each authority's `part_of` is its own); who governs or claims the same land, and on what
 * basis, is quoted in the contests of the West Bank and the Golan Heights
 * (`src/lib/config/places/contests/levant.ts`), never said by this pack.
 *
 * The file's subdistricts (נפה) are not a level yet: Wikidata, the only source of their names in
 * other languages, lacks several of them (ROADMAP). A locality's own name is the file's Hebrew;
 * its English name is the file's own English form, which paths are read from (Hebrew is not
 * transliterated).
 */
export const israel: CountryPackInput = {
  key: "israel",
  names: {
    he: "ישראל",
    en: "Israel",
    de: "Israel",
    fr: "Israël",
    it: "Israele",
    ru: "Израиль",
  },
  currency: "ILS",
  region: "IL",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["he"],
  slug: { strategy: "official-name", transliterate: true, locale: "en" },
  levels: [
    {
      key: "nation",
      parent: null,
      names: { en: "State", he: "מדינה", de: "Staat", fr: "État", it: "Stato", ru: "Государство" },
    },
    {
      key: "district",
      parent: "nation",
      names: {
        en: "District",
        he: "מחוז",
        de: "Bezirk",
        fr: "district",
        it: "distretto",
        ru: "округ",
      },
    },
    {
      key: "locality",
      parent: "district",
      names: {
        en: "Locality",
        he: "יישוב",
        de: "Ortschaft",
        fr: "localité",
        it: "località",
        ru: "населённый пункт",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "il_cbs_district", "il_cbs_locality", "wikidata"],
  instrumentKinds: [],
};
