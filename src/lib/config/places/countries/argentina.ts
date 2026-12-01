import type { CountryPackInput } from "../schema";

/**
 * The Argentine Republic, by the Instituto Geográfico Nacional's territorial units as the
 * government's Georef API serves them: the 23 provinces and the Autonomous City of Buenos Aires;
 * the provinces' departments (partidos in the Province of Buenos Aires) and the City's 15 comunas;
 * and the provinces' local governments (municipios, comunas, comisiones and juntas), each in its
 * province, since IGN places them in no department. In the City, the Province of Buenos Aires, La
 * Rioja, Mendoza and San Juan, IGN lists one local government for each department, under the
 * department's name but for the capital, so the department's page is the only one; IGN lists none
 * for Santa Cruz or Santiago del Estero. Of Tierra del Fuego's departments, those of the main
 * island are held: Antarctica and the South Atlantic islands are places of their own in Solon's
 * world list. Each province keeps the ISO 3166-2 code the world pack held it by; IGN's code is
 * beside it. The financial year is the calendar year (Ley 24.156, Art. 10). Sources:
 * `ar-ign-units`.
 */
export const argentina: CountryPackInput = {
  key: "argentina",
  names: {
    es: "Argentina",
    en: "Argentina",
    de: "Argentinien",
    fr: "Argentine",
    it: "Argentina",
    ru: "Аргентина",
    zh: "阿根廷",
    ja: "アルゼンチン",
    ko: "아르헨티나",
  },
  currency: "ARS",
  region: "AR",
  fiscalYear: { startMonthDay: "01-01" },
  defaultLocales: ["es"],
  slug: { strategy: "official-name", transliterate: true },
  levels: [
    {
      key: "nation",
      parent: null,
      names: {
        en: "Republic",
        es: "República",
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
      key: "province",
      parent: "nation",
      names: {
        en: "Province",
        es: "provincia",
        de: "Provinz",
        fr: "province",
        it: "provincia",
        ru: "провинция",
        zh: "省",
        ja: "州",
        ko: "주",
      },
    },
    {
      // The Ciudad Autónoma de Buenos Aires: in no province.
      key: "autonomous_city",
      parent: "nation",
      coverage: "partial",
      names: {
        en: "Autonomous City",
        es: "Ciudad Autónoma",
        de: "Autonome Stadt",
        fr: "ville autonome",
        it: "città autonoma",
        ru: "автономный город",
        zh: "自治市",
        ja: "自治市",
        ko: "자치시",
      },
    },
    {
      key: "department",
      parent: "province",
      names: {
        en: "Department or partido",
        es: "departamento o partido",
        de: "Departamento oder Partido",
        fr: "département ou partido",
        it: "dipartimento o partido",
        ru: "департамент или партидо",
        zh: "省辖区（部或县）",
        ja: "県・郡",
        ko: "주 하위 행정구역",
      },
    },
    {
      // The City's 15 comunas.
      key: "comuna",
      parent: "autonomous_city",
      names: {
        en: "Comuna of the City",
        es: "comuna",
        de: "Comuna der Stadt",
        fr: "comuna de la Ville",
        it: "comuna della Città",
        ru: "коммуна города",
        zh: "市辖区",
        ja: "市の区",
        ko: "시의 구",
      },
    },
    {
      key: "local_government",
      parent: "province",
      coverage: "partial",
      names: {
        en: "Local government",
        es: "gobierno local",
        de: "Gemeinde",
        fr: "collectivité locale",
        it: "ente locale",
        ru: "местное самоуправление",
        zh: "地方政府",
        ja: "地方自治体",
        ko: "지방자치단체",
      },
    },
  ],
  identifierSchemes: ["iso_3166_1", "iso_3166_2", "ar_georef_code", "wikidata"],
  instrumentKinds: [],
};
