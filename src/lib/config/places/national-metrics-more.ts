/**
 * More measures national statistical offices publish (national-metrics.ts holds the first ones and
 * says how a place joins one): marriages and divorces, housing, schooling and livestock. Each is
 * defined by the international standard named on it, whose page was opened on 2027-01-02. Where an
 * office prints the same count for its districts, the district's is a measure of its own.
 */
import type { LocalizedText, MetricInput } from "./schema";
import { national, ONE_UNIT } from "./national-metric";

/** Principles and Recommendations for a Vital Statistics System, Revision 3 (United Nations). */
const VITAL_STATISTICS =
  "https://unstats.un.org/unsd/demographic/standmeth/principles/M19Rev3en.pdf";
/** Principles and Recommendations for Population and Housing Censuses, Revision 3 (United Nations). */
const CENSUSES =
  "https://unstats.un.org/unsd/demographic-social/Standards-and-Methods/files/Principles_and_Recommendations/Population-and-Housing-Censuses/Series_M67rev3-E.pdf";
/** World Programme for the Census of Agriculture 2020 (FAO). */
const AGRICULTURE_CENSUS = "https://www.fao.org/3/i4913e/i4913e.pdf";
/** A series of the UNESCO Institute for Statistics, as the World Bank states its definition. */
const unesco = (series: string) => `https://api.worldbank.org/v2/indicator/${series}?format=json`;

interface Measure {
  key: string;
  unit: MetricInput["unit"];
  plausible: { min: number; max: number };
  standard: { code: string; url: string };
  label: LocalizedText;
  /** The name of the same count for one unit of a place's own division, where an office prints it. */
  unitLabel?: LocalizedText;
  definition: LocalizedText;
}

/** A measure's key for one unit of a place: `education.schools` → `education.unit.schools`. */
const unitKey = (key: string) => key.replace(".", ".unit.");

const MEASURES: readonly Measure[] = [
  {
    key: "population.marriages",
    unit: "count",
    plausible: { min: 0, max: 50_000_000 },
    standard: {
      code: "UN Principles for a Vital Statistics System, marriage",
      url: VITAL_STATISTICS,
    },
    label: {
      en: "Marriages in a year",
      de: "Eheschliessungen pro Jahr",
      fr: "Mariages par an",
      it: "Matrimoni all'anno",
      ru: "Браки за год",
    },
    unitLabel: {
      en: "Marriages in a district or city in a year",
      de: "Eheschliessungen in einem Bezirk oder einer Stadt pro Jahr",
      fr: "Mariages dans un district ou une ville par an",
      it: "Matrimoni in un distretto o in una città all'anno",
      ru: "Браки в районе или городе за год",
    },
    definition: {
      en: "Marriages entered in the civil register during the year, as the statistical office counts them.",
      de: "Im Lauf des Jahres im Zivilstandsregister eingetragene Eheschliessungen, wie das Statistikamt sie zählt.",
      fr: "Mariages inscrits à l'état civil au cours de l'année, tels que l'office statistique les compte.",
      it: "Matrimoni iscritti nello stato civile nel corso dell'anno, come li conta l'ufficio di statistica.",
      ru: "Браки, зарегистрированные органами записи актов гражданского состояния за год, по подсчёту статистической службы.",
    },
  },
  {
    key: "population.divorces",
    unit: "count",
    plausible: { min: 0, max: 50_000_000 },
    standard: {
      code: "UN Principles for a Vital Statistics System, divorce",
      url: VITAL_STATISTICS,
    },
    label: {
      en: "Divorces in a year",
      de: "Ehescheidungen pro Jahr",
      fr: "Divorces par an",
      it: "Divorzi all'anno",
      ru: "Разводы за год",
    },
    unitLabel: {
      en: "Divorces in a district or city in a year",
      de: "Ehescheidungen in einem Bezirk oder einer Stadt pro Jahr",
      fr: "Divorces dans un district ou une ville par an",
      it: "Divorzi in un distretto o in una città all'anno",
      ru: "Разводы в районе или городе за год",
    },
    definition: {
      en: "Marriages legally dissolved during the year, as the statistical office counts them.",
      de: "Im Lauf des Jahres rechtlich aufgelöste Ehen, wie das Statistikamt sie zählt.",
      fr: "Mariages légalement dissous au cours de l'année, tels que l'office statistique les compte.",
      it: "Matrimoni sciolti legalmente nel corso dell'anno, come li conta l'ufficio di statistica.",
      ru: "Браки, юридически расторгнутые за год, по подсчёту статистической службы.",
    },
  },
  {
    key: "housing.floor_space",
    unit: "none",
    plausible: { min: 0, max: 100_000_000 },
    standard: {
      code: "UN Principles for Population and Housing Censuses, Rev. 3, para. 4.487",
      url: CENSUSES,
    },
    label: {
      en: "Housing floor space (thousand square metres)",
      de: "Wohnfläche (tausend Quadratmeter)",
      fr: "Surface des logements (milliers de mètres carrés)",
      it: "Superficie delle abitazioni (migliaia di metri quadrati)",
      ru: "Площадь жилищного фонда (тыс. кв. метров)",
    },
    unitLabel: {
      en: "Housing floor space in a district or city (thousand square metres)",
      de: "Wohnfläche in einem Bezirk oder einer Stadt (tausend Quadratmeter)",
      fr: "Surface des logements dans un district ou une ville (milliers de mètres carrés)",
      it: "Superficie delle abitazioni in un distretto o in una città (migliaia di metri quadrati)",
      ru: "Площадь жилищного фонда района или города (тыс. кв. метров)",
    },
    definition: {
      en: "Floor space of all dwellings at the end of the year, in houses and in blocks of flats, as the statistical office counts it.",
      de: "Fläche aller Wohnungen am Jahresende, in Einfamilien- und in Mehrfamilienhäusern, wie das Statistikamt sie zählt.",
      fr: "Surface de tous les logements en fin d'année, en maisons individuelles et en immeubles, telle que l'office statistique la compte.",
      it: "Superficie di tutte le abitazioni a fine anno, in case individuali e in condomini, come la conta l'ufficio di statistica.",
      ru: "Площадь всех жилых помещений на конец года, в индивидуальных и многоквартирных домах, по подсчёту статистической службы.",
    },
  },
  {
    key: "education.preschool_children",
    unit: "count",
    plausible: { min: 0, max: 200_000_000 },
    standard: {
      code: "UNESCO series SE.PRE.ENRL, enrolment in pre-primary education",
      url: unesco("SE.PRE.ENRL"),
    },
    label: {
      en: "Children in preschools",
      de: "Kinder in Vorschuleinrichtungen",
      fr: "Enfants dans les établissements préscolaires",
      it: "Bambini nelle scuole dell'infanzia",
      ru: "Дети в дошкольных учреждениях",
    },
    unitLabel: {
      en: "Children in preschools in a district or city",
      de: "Kinder in Vorschuleinrichtungen in einem Bezirk oder einer Stadt",
      fr: "Enfants dans les établissements préscolaires d'un district ou d'une ville",
      it: "Bambini nelle scuole dell'infanzia di un distretto o di una città",
      ru: "Дети в дошкольных учреждениях района или города",
    },
    definition: {
      en: "Children enrolled in preschool institutions at the end of the year, as the statistical office counts them.",
      de: "Am Jahresende in Vorschuleinrichtungen angemeldete Kinder, wie das Statistikamt sie zählt.",
      fr: "Enfants inscrits dans des établissements préscolaires en fin d'année, tels que l'office statistique les compte.",
      it: "Bambini iscritti nelle scuole dell'infanzia a fine anno, come li conta l'ufficio di statistica.",
      ru: "Дети, числящиеся в дошкольных учреждениях на конец года, по подсчёту статистической службы.",
    },
  },
  {
    key: "education.schools",
    unit: "count",
    plausible: { min: 0, max: 5_000_000 },
    standard: {
      code: "UN Principles for Population and Housing Censuses, Rev. 3, para. 4.265",
      url: CENSUSES,
    },
    label: {
      en: "Schools",
      de: "Schulen",
      fr: "Écoles",
      it: "Scuole",
      ru: "Общеобразовательные школы",
    },
    unitLabel: {
      en: "Schools in a district or city",
      de: "Schulen in einem Bezirk oder einer Stadt",
      fr: "Écoles dans un district ou une ville",
      it: "Scuole in un distretto o in una città",
      ru: "Общеобразовательные школы района или города",
    },
    definition: {
      en: "Institutions of general education open at the end of the year, from primary to upper secondary, as the statistical office counts them.",
      de: "Am Jahresende bestehende allgemeinbildende Schulen, von der Primar- bis zur oberen Sekundarstufe, wie das Statistikamt sie zählt.",
      fr: "Établissements d'enseignement général ouverts en fin d'année, du primaire au secondaire supérieur, tels que l'office statistique les compte.",
      it: "Istituti di istruzione generale aperti a fine anno, dalla scuola primaria alla secondaria superiore, come li conta l'ufficio di statistica.",
      ru: "Общеобразовательные учреждения, действующие на конец года, от начальных до полных средних, по подсчёту статистической службы.",
    },
  },
  {
    key: "education.pupils",
    unit: "count",
    plausible: { min: 0, max: 500_000_000 },
    standard: {
      code: "UNESCO series SE.SEC.ENRL, pupils in public and private schools",
      url: unesco("SE.SEC.ENRL"),
    },
    label: {
      en: "Pupils in schools",
      de: "Schülerinnen und Schüler",
      fr: "Élèves des écoles",
      it: "Alunni delle scuole",
      ru: "Учащиеся общеобразовательных школ",
    },
    unitLabel: {
      en: "Pupils in schools in a district or city",
      de: "Schülerinnen und Schüler in einem Bezirk oder einer Stadt",
      fr: "Élèves des écoles d'un district ou d'une ville",
      it: "Alunni delle scuole di un distretto o di una città",
      ru: "Учащиеся общеобразовательных школ района или города",
    },
    definition: {
      en: "Pupils of every grade in schools of general education at the end of the year, in public and private schools, as the statistical office counts them.",
      de: "Kinder und Jugendliche aller Klassen in öffentlichen und privaten allgemeinbildenden Schulen am Jahresende, wie das Statistikamt sie zählt.",
      fr: "Élèves de toutes les classes des écoles d'enseignement général en fin d'année, publiques et privées, tels que l'office statistique les compte.",
      it: "Alunni di tutte le classi delle scuole di istruzione generale a fine anno, pubbliche e private, come li conta l'ufficio di statistica.",
      ru: "Учащиеся всех классов государственных и негосударственных общеобразовательных школ на конец года, по подсчёту статистической службы.",
    },
  },
  {
    key: "education.teachers",
    unit: "count",
    plausible: { min: 0, max: 50_000_000 },
    standard: {
      code: "UNESCO series SE.SEC.TCHR, full-time and part-time teachers",
      url: unesco("SE.SEC.TCHR"),
    },
    label: {
      en: "Teachers in schools",
      de: "Lehrpersonen an Schulen",
      fr: "Enseignants des écoles",
      it: "Insegnanti delle scuole",
      ru: "Учителя общеобразовательных школ",
    },
    unitLabel: {
      en: "Teachers in schools in a district or city",
      de: "Lehrpersonen an Schulen in einem Bezirk oder einer Stadt",
      fr: "Enseignants des écoles d'un district ou d'une ville",
      it: "Insegnanti delle scuole di un distretto o di una città",
      ru: "Учителя общеобразовательных школ района или города",
    },
    definition: {
      en: "Teachers in schools of general education at the end of the year, as the statistical office counts them.",
      de: "Lehrpersonen an allgemeinbildenden Schulen am Jahresende, wie das Statistikamt sie zählt.",
      fr: "Enseignants des écoles d'enseignement général en fin d'année, tels que l'office statistique les compte.",
      it: "Insegnanti delle scuole di istruzione generale a fine anno, come li conta l'ufficio di statistica.",
      ru: "Преподаватели общеобразовательных школ на конец года, по подсчёту статистической службы.",
    },
  },
  {
    key: "education.school_leavers",
    unit: "count",
    plausible: { min: 0, max: 50_000_000 },
    standard: {
      code: "UN Principles for Population and Housing Censuses, Rev. 3, para. 4.273",
      url: CENSUSES,
    },
    label: {
      en: "Pupils who finished secondary school in a year",
      de: "Abschlüsse der Sekundarschule pro Jahr",
      fr: "Élèves ayant terminé l'école secondaire dans l'année",
      it: "Alunni che hanno terminato la scuola secondaria nell'anno",
      ru: "Выпускники средних школ за год",
    },
    unitLabel: {
      en: "Pupils who finished secondary school in a district or city in a year",
      de: "Abschlüsse der Sekundarschule in einem Bezirk oder einer Stadt pro Jahr",
      fr: "Élèves ayant terminé l'école secondaire dans un district ou une ville dans l'année",
      it: "Alunni che hanno terminato la scuola secondaria in un distretto o in una città nell'anno",
      ru: "Выпускники средних школ района или города за год",
    },
    definition: {
      en: "Pupils who completed secondary school during the year, as the statistical office counts them.",
      de: "Jugendliche, die im Lauf des Jahres die Sekundarschule abgeschlossen haben, wie das Statistikamt sie zählt.",
      fr: "Élèves ayant achevé l'école secondaire au cours de l'année, tels que l'office statistique les compte.",
      it: "Alunni che hanno completato la scuola secondaria nel corso dell'anno, come li conta l'ufficio di statistica.",
      ru: "Учащиеся, окончившие среднюю школу за год, по подсчёту статистической службы.",
    },
  },
  {
    key: "education.vocational_students",
    unit: "count",
    plausible: { min: 0, max: 100_000_000 },
    standard: {
      code: "UNESCO series SE.SEC.ENRL.VO, vocational pupils",
      url: unesco("SE.SEC.ENRL.VO"),
    },
    label: {
      en: "Students in vocational colleges",
      de: "Lernende an Berufsfachschulen",
      fr: "Élèves des écoles professionnelles",
      it: "Studenti degli istituti professionali",
      ru: "Студенты средних специальных учебных заведений",
    },
    definition: {
      en: "Students of specialised secondary institutions (vocational colleges) at the end of the year, as the statistical office counts them.",
      de: "Lernende an berufsbildenden Schulen der Sekundarstufe am Jahresende, wie das Statistikamt sie zählt.",
      fr: "Élèves des établissements secondaires spécialisés (écoles professionnelles) en fin d'année, tels que l'office statistique les compte.",
      it: "Studenti degli istituti secondari specializzati (istituti professionali) a fine anno, come li conta l'ufficio di statistica.",
      ru: "Учащиеся средних специальных учебных заведений на конец года, по подсчёту статистической службы.",
    },
  },
  {
    key: "education.university_students",
    unit: "count",
    plausible: { min: 0, max: 200_000_000 },
    standard: {
      code: "UNESCO series SE.TER.ENRL, enrolment in tertiary education",
      url: unesco("SE.TER.ENRL"),
    },
    label: {
      en: "University students",
      de: "Studierende an Hochschulen",
      fr: "Étudiants des universités",
      it: "Studenti universitari",
      ru: "Студенты высших учебных заведений",
    },
    definition: {
      en: "Students enrolled at the country's universities at the end of the year, in every form of study, as the statistical office counts them.",
      de: "Am Jahresende an den Hochschulen des Landes eingeschriebene Studierende aller Studienformen, wie das Statistikamt sie zählt.",
      fr: "Étudiants inscrits dans les universités du pays en fin d'année, toutes formes d'études comprises, tels que l'office statistique les compte.",
      it: "Studenti iscritti alle università del paese a fine anno, in ogni forma di studio, come li conta l'ufficio di statistica.",
      ru: "Студенты вузов страны на конец года, всех форм обучения, по подсчёту статистической службы.",
    },
  },
  {
    key: "agriculture.cows",
    unit: "count",
    plausible: { min: 0, max: 500_000_000 },
    standard: {
      code: "FAO World Programme for the Census of Agriculture 2020, para. 8.5.8",
      url: AGRICULTURE_CENSUS,
    },
    label: { en: "Cows", de: "Kühe", fr: "Vaches", it: "Vacche", ru: "Коровы" },
    unitLabel: {
      en: "Cows in a district or city",
      de: "Kühe in einem Bezirk oder einer Stadt",
      fr: "Vaches dans un district ou une ville",
      it: "Vacche in un distretto o in una città",
      ru: "Коровы в районе или городе",
    },
    definition: {
      en: "Cows kept on farms of every kind, households included, as the statistical office counts them in the year.",
      de: "Auf Betrieben jeder Art, auch in Haushalten, gehaltene Kühe, wie das Statistikamt sie im Jahr zählt.",
      fr: "Vaches détenues dans tous les types d'exploitations, ménages compris, telles que l'office statistique les compte dans l'année.",
      it: "Vacche tenute in ogni tipo di azienda, famiglie comprese, come le conta l'ufficio di statistica nell'anno.",
      ru: "Коровы в хозяйствах всех видов, включая хозяйства населения, по подсчёту статистической службы за год.",
    },
  },
];

export const MORE_NATIONAL_METRICS: readonly MetricInput[] = MEASURES.flatMap((m) => [
  national(m.key, m.unit, m.plausible, m.standard, m.label, m.definition),
  ...(m.unitLabel
    ? [
        national(
          unitKey(m.key),
          m.unit,
          m.plausible,
          m.standard,
          m.unitLabel,
          m.definition,
          ONE_UNIT,
        ),
      ]
    : []),
]);
