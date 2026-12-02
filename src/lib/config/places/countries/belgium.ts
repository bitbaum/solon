import type { CountryPackInput } from "../schema";

/**
 * The Kingdom of Belgium, as Statistics Belgium (Statbel) nests it on be.STAT: three regions
 * (Constitution Art. 3); the ten provinces of the Flemish and Walloon Regions (Art. 5); the
 * administrative arrondissements; and the 565 municipalities of 1 January 2025, by the NIS codes
 * of Eurostat's LAU 2026 list (delivered by Statbel). Every level holds one parent level, and the
 * Brussels-Capital Region has no province, so its arrondissement and its 19 municipalities are
 * levels of their own, under the region.
 *
 * The three communities (Art. 2) lie beside that hierarchy: each overlaps the municipalities of
 * its language area, where its decrees have force (Art. 127, 128 and 130). The Flemish Community,
 * the Flemish Region's municipalities (vlaanderen.be: the Dutch language area is all of them); the
 * French Community, the Walloon Region's less the German language area
 * (federation-wallonie-bruxelles.be); the German-speaking Community, the nine municipalities of
 * Eurostat's NUTS 3 region BE336 ("Bezirk Verviers — Deutschsprachige Gemeinschaft"). In
 * Brussels the Flemish and French Communities' decrees reach institutions, not the territory, so
 * no community overlaps its municipalities. Sources: `be-statbel-units`.
 */
export const belgium: CountryPackInput = {
  key: "belgium",
  names: {
    nl: "België",
    fr: "Belgique",
    de: "Belgien",
    en: "Belgium",
    it: "Belgio",
    ru: "Бельгия",
  },
  currency: "EUR",
  region: "BE",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["nl", "fr", "de"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Kingdom",
        nl: "Koninkrijk",
        fr: "Royaume",
        de: "Königreich",
        it: "Regno",
        ru: "Королевство",
      },
    },
    {
      key: "federated_region",
      parent: "nation",
      names: {
        en: "Region",
        nl: "gewest",
        fr: "région",
        de: "Region",
        it: "regione",
        ru: "регион",
      },
    },
    {
      key: "province",
      parent: "federated_region",
      coverage: "partial",
      names: {
        en: "Province",
        nl: "provincie",
        fr: "province",
        de: "Provinz",
        it: "provincia",
        ru: "провинция",
      },
    },
    {
      key: "arrondissement",
      parent: "province",
      names: {
        en: "Administrative arrondissement",
        nl: "arrondissement",
        fr: "arrondissement administratif",
        de: "Verwaltungsbezirk",
        it: "arrondissement amministrativo",
        ru: "административный округ",
      },
    },
    {
      key: "municipality",
      parent: "arrondissement",
      names: {
        en: "Municipality",
        nl: "gemeente",
        fr: "commune",
        de: "Gemeinde",
        it: "comune",
        ru: "коммуна",
      },
    },
    {
      // The administrative arrondissement of Brussels-Capital: in no province.
      key: "capital_arrondissement",
      parent: "federated_region",
      coverage: "partial",
      names: {
        en: "Administrative arrondissement of Brussels-Capital",
        nl: "arrondissement Brussel-Hoofdstad",
        fr: "arrondissement administratif de Bruxelles-Capitale",
        de: "Verwaltungsbezirk Brüssel-Hauptstadt",
        it: "arrondissement amministrativo di Bruxelles-Capitale",
        ru: "административный округ Брюссель-Столица",
      },
    },
    {
      key: "capital_municipality",
      parent: "capital_arrondissement",
      names: {
        en: "Municipality of the Brussels-Capital Region",
        nl: "gemeente van het Brussels Hoofdstedelijk Gewest",
        fr: "commune de la Région de Bruxelles-Capitale",
        de: "Gemeinde der Region Brüssel-Hauptstadt",
        it: "comune della Regione di Bruxelles-Capitale",
        ru: "коммуна Брюссельского столичного региона",
      },
    },
    {
      key: "community",
      parent: null,
      overlaps: "municipality",
      names: {
        en: "Community",
        nl: "gemeenschap",
        fr: "communauté",
        de: "Gemeinschaft",
        it: "comunità",
        ru: "сообщество",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "be_nis_code", "wikidata"],
  instrumentKinds: [],
};
