import type { CountryPackInput } from "../schema";

/**
 * The Russian Federation, as its own Constitution lists it: the subjects named in Art. 65
 * part 1, 89 of them in the text as amended on 6 October 2022. A subject keeps the
 * ISO 3166-2 code the world pack held it by, where ISO lists it, so it keeps its row, its
 * figures and its photograph; the Federal Tax Service's two-digit subject code is beside it,
 * and is the key of a subject ISO does not list.
 *
 * Where another state claims the same land (Constitution of Ukraine, Art. 133), the claim is a
 * contest between the two packs' units (`src/lib/config/places/contested.ts`), not a word in
 * this pack.
 */
export const russia: CountryPackInput = {
  key: "russia",
  names: {
    ru: "Россия",
    en: "Russia",
    de: "Russland",
    fr: "Russie",
    it: "Russia",
  },
  currency: "RUB",
  region: "RU",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["ru"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Federation",
        ru: "Федерация",
        de: "Föderation",
        fr: "Fédération",
        it: "Federazione",
      },
    },
    {
      // A republic, krai, oblast, city of federal significance, autonomous oblast or
      // autonomous okrug (Constitution, Art. 5 part 1).
      key: "subject",
      parent: "nation",
      names: {
        en: "Federal subject",
        ru: "субъект Российской Федерации",
        de: "Föderationssubjekt",
        fr: "sujet fédéral",
        it: "soggetto federale",
      },
    },
    {
      // A city governed by its own charter and assembly of representatives. Added one at a
      // time, as its charter is read: Vladikavkaz first.
      key: "city",
      parent: "subject",
      names: {
        en: "City",
        ru: "город",
        de: "Stadt",
        fr: "ville",
        it: "città",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "ru_subject_code", "wikidata"],
  instrumentKinds: [],
};
