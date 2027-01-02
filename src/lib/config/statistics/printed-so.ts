/**
 * South Ossetia's State Statistics Office prints a compendium a year and keeps no database: which
 * books Solon reads and which row of which table each series is (read by
 * src/lib/statistics/printed, run by `pnpm run statistics:printed`). The rows are named by the
 * office's own words, so a table that moves to another page or takes another number is still found.
 *
 * All nine yearly books on the office's site were read on 2027-01-02: 2015 and 2018 to 2025. The
 * site has none for 2016 or 2017; both years are printed in the later ones.
 */
import { bodySite } from "@/lib/config/bodies";
import type { PrintedEdition, PrintedSeries } from "@/lib/statistics/printed/collect";
import type { RowAddress } from "@/lib/statistics/printed/table";

const UPLOADS = `${bodySite("rso.statistics")}/wp-content/uploads`;
const book = (year: number, path: string, pages: number, sha256: string): PrintedEdition => ({
  year,
  url: `${UPLOADS}/${path}`,
  pages,
  sha256,
});

export const SO_BOOKS_READ = "2027-01-02";
export const SO_BOOKS: readonly PrintedEdition[] = [
  // prettier-ignore
  book(2025, "2026/06/spravochnik-za-2025-g.pdf", 180, "9b5fd4e60622fabdbe6eef83ee025fa6b47b63debaeaa1bf384fc64f2ef56dd2"),
  // prettier-ignore
  book(2024, "2025/07/spravochnik-za-2024-g.pdf", 185, "8b5c9852c8bba112fa56de90ceaad3f2f3c3dcfbe30ddfd1d236c0c8f637a23f"),
  // prettier-ignore
  book(2023, "2024/06/yanvar-dekabr-2023-g.pdf", 185, "12c89f013b21a207ef465b2bfb834651fe2190d5a47af58b4a4a430eb25464e2"),
  // prettier-ignore
  book(2022, "2023/04/spravochnik-yanvar-dekabr-2022.pdf", 179, "7838b551e603bc075ae35672251eab50f9be76d16c9e621b7ae853f7b1b53b00"),
  // prettier-ignore
  book(2021, "2022/03/spravochnik-yanvar-dekabr-2021.pdf", 181, "3ccad56dea8cf65d1fda4521a8f2bda31396beff4451b3f364ac4ea5b56fc141"),
  // prettier-ignore
  book(2020, "2021/03/godovoj-2020.pdf", 181, "ee4d1e1262271a4fca133fecddb7cf40a1dd921f6964ccd04c3eb50558881cb3"),
  // prettier-ignore
  book(2019, "2020/10/1-12-2019.pdf", 185, "3ddb4f2e35d7f1f87b9bd129edb181b83d81bbb3b175901e56e05dee9023f13d"),
  // prettier-ignore
  book(2018, "2019/09/2018.pdf", 186, "b955b7704a4e350957f5adf9bdeeb3c6d205e6d659060b06c00e93417ef0eea2"),
  // prettier-ignore
  book(2015, "2019/09/2015.pdf", 188, "eb56fceccf87908f15a9b833742cc24a852c7767572ed7140ce6cb5c7e36c9b9"),
];

const SUMMARY = /^СВОДНЫЕ ПОКАЗАТЕЛИ/;
const RESIDENTS = /^1\.2\. ?Численность мужчин и женщин/;
const VITAL = /^1\.\d+\. ?Рождаемость, смертность, естественный/;
const MIGRATION = /^1\.\d+\. ?Сведения о миграционных/;
const WORK = /^2\.1\. ?Численность занятого/;
const JOBLESS = /^2\.[34] ?\.? ?Численность (?:безработных по|и структура зарегистрированных)/;
const WAGES = /^3\.1\. ?Среднемесячная заработная/;
const PENSIONS = /^3\.2\. ?Численность пенсионеров/;
const HOUSING = /^3\.3\. ?Жилищный фонд РЮО/;
const SCHOOLING = /^4\.1\. ?Основные показатели образования/;
const SCHOOLING_CITY = /^4\.2\. ?Основные показатели образования/;
const SCHOOLING_DISTRICTS = /^4\.3\. ?Основные показатели образования/;
const UNIVERSITY = /^4\.4\. ?Основные статистические/;
const HEALTH = /^6\.1\. ?Основные показатели здравоохранения/;
const CRIME = /^7\.1\. ?Число зарегистрированных/;
const GDP = /^9\. ?ВАЛОВОЙ ВНУТРЕННИЙ/;
const BUDGET = /^17\.1\. ?Государственный бюджет Южной/;
const HERD = /^11\.\d+\. ?Поголовье скота, птицы и число пчелосемей$/;

const row = (table: RegExp, ...path: RegExp[]): RowAddress => ({ table, path });
/** Net migration: the years are the rows, and arrivals less departures must give it. */
const migration = (...path: RegExp[]): RowAddress => ({
  table: MIGRATION,
  path,
  yearRows: { cell: 3, difference: [1, 2] },
});
/** The table of residents is for one day, 1 January after the book's year: that year's end. */
const ofBookYear = (unit: RegExp): RowAddress => ({
  table: RESIDENTS,
  path: [unit],
  ofBookYear: true,
});
const REVENUE = row(BUDGET, /^Доходы - всего/);

export const SO_TERRITORY = "Q23427";
const ofTerritory = (
  column: string,
  address: RowAddress,
  more: Partial<PrintedSeries> = {},
): PrintedSeries => ({ column, place: SO_TERRITORY, row: address, ...more });

/** The territory's yearly series, in the order of the file's columns. */
export const SO_PRINTED: readonly PrintedSeries[] = [
  ofTerritory("present_population", row(SUMMARY, /^Численность наличного населения/)),
  ofTerritory("live_births", row(VITAL, /^Родившихся/)),
  ofTerritory("deaths", row(VITAL, /^Умерших/)),
  ofTerritory("net_migration", migration(/^Все население/)),
  ofTerritory("employed", row(WORK, /^Всего занято/)),
  ofTerritory("registered_unemployed", row(JOBLESS, /^Численность безработных|^зарегистрир/)),
  ofTerritory("mean_monthly_wage_rub", row(WAGES, /^Средняя зарплата/)),
  ofTerritory("gdp_thousand_rub", row(GDP, /^Валовой внутренний продукт, ?тыс/)),
  ofTerritory("budget_revenue_thousand_rub", REVENUE),
  ofTerritory("budget_aid_russia_thousand_rub", row(BUDGET, /^Финансовая помощь/), {
    within: REVENUE,
  }),
  ofTerritory("budget_expenditure_thousand_rub", row(BUDGET, /^Расходы – всего/)),
  ofTerritory("registered_crimes", row(CRIME, /^Зарегистрировано преступлений/)),
  ofTerritory("physicians", row(HEALTH, /^Численность врачей/)),
  ofTerritory("pensioners", row(PENSIONS, /^Количество пенсионеров/)),
  ofTerritory("mean_monthly_pension_rub", row(PENSIONS, /^Средний размер пенсий/)),
  ofTerritory("hospital_beds", row(HEALTH, /^Численность больничных/, /^в них коек/)),
  ofTerritory("marriages", row(VITAL, /^Браков/)),
  ofTerritory("divorces", row(VITAL, /^Разводов/)),
  ofTerritory("housing_thousand_m2", row(HOUSING, /^Жилищный фонд по РЮО/), {
    sumOf: [
      row(HOUSING, /^Количество индивидуальных/, /^Их площадь/),
      row(HOUSING, /^Количество многоквартирных/, /^Их площадь/),
    ],
  }),
  ofTerritory("preschool_children", row(SCHOOLING, /^Численность детей в постоянных/)),
  ofTerritory("schools", row(SCHOOLING, /^Число общеобразовательных школ, ед/)),
  ofTerritory("pupils", row(SCHOOLING, /^Число учащихся в/)),
  ofTerritory("teachers", row(SCHOOLING, /^Число (?:преподавателей|учителей) в/)),
  ofTerritory("school_leavers", row(SCHOOLING, /^Число выпущенных школьников/)),
  ofTerritory("vocational_students", row(SCHOOLING, /^Численность студентов в средних/)),
  // The university's own table, whose two forms of study add up; the table above it printed 4,831
  // for 2025 where this one prints 3,621.
  ofTerritory("university_students", row(UNIVERSITY, /^Численность студентов,? ?всего/i), {
    sumOf: [row(UNIVERSITY, /^на дневном отделении/), row(UNIVERSITY, /^на заочном отделении/)],
  }),
  ofTerritory("cows", row(HERD, /^Республика|^по Республике/, /^Коров/i)),
];

interface Unit {
  place: string;
  /** The unit's own heading in a table that lists units one after the other. */
  heading: RegExp;
  /** The unit's line under a measure, in the tables on schooling; the city has a table of its own. */
  inSchooling: RegExp | null;
  herd: RegExp;
  /** Its line in the table of residents. In the book for 2022 a name there has run into the next. */
  residents: RegExp;
}
const UNITS: readonly Unit[] = [
  {
    place: "Q79863",
    heading: /^г\. ?Цхинвал/,
    inSchooling: null,
    herd: /^по г\. ?Цхинвал/,
    residents: /^г\. ?Цхинвал/,
  },
  {
    place: "Q12870952",
    heading: /^Цхинвальский район/,
    inSchooling: /^в Цхинвальском/,
    herd: /^по Цхинвальскому/,
    residents: /^Цхинвальский район/,
  },
  {
    place: "Q2995277",
    heading: /^Дзауский район/,
    inSchooling: /^в Дзауском/,
    herd: /^по Дзаускому/,
    residents: /^Дзауский район/,
  },
  {
    place: "Q1815665",
    heading: /^Знаурский район/,
    inSchooling: /^в Знаурском/,
    herd: /^по Знаурскому/,
    residents: /Знаурский район/,
  },
  {
    place: "Q1472064",
    heading: /^Ленингорский район/,
    inSchooling: /^в Ленингорском/,
    herd: /^по Ленингорскому/,
    residents: /^Ленингорский район/,
  },
];
const DZAU = "Q2995277";
/** The town of Kvaisa stands on a line of its own beside "Dzau district (without Kvaisa)". */
const KVAISA = /^г\. ?Квайса/;

const schooling = (unit: Unit, measure: RegExp): RowAddress =>
  unit.inSchooling
    ? row(SCHOOLING_DISTRICTS, measure, unit.inSchooling)
    : row(SCHOOLING_CITY, measure);

const ofUnit = (unit: Unit): PrintedSeries[] => {
  const one = (
    column: string,
    address: RowAddress,
    more: Partial<PrintedSeries> = {},
  ): PrintedSeries => ({
    column,
    place: unit.place,
    row: address,
    partOf: {
      place: SO_TERRITORY,
      column: column === "residents" ? "present_population" : column,
    },
    ...more,
  });
  const dzau = unit.place === DZAU;
  return [
    one("residents", ofBookYear(unit.residents), dzau ? { plus: { row: ofBookYear(KVAISA) } } : {}),
    one("live_births", row(VITAL, unit.heading, /^Родившихся/)),
    one("deaths", row(VITAL, unit.heading, /^Умерших/)),
    one("net_migration", migration(unit.heading)),
    one(
      "pensioners",
      row(PENSIONS, unit.heading),
      dzau ? { plus: { row: row(PENSIONS, KVAISA) } } : {},
    ),
    one("marriages", row(VITAL, unit.heading, /^Браков/)),
    one("divorces", row(VITAL, unit.heading, /^Разводов/)),
    // From 2019 on the district's line holds Kvaisa's stock as well: only then do the lines add
    // up to the territory's.
    one("housing_thousand_m2", row(HOUSING, unit.heading, /^Жилищный фонд/), {
      sumOf: [
        row(HOUSING, unit.heading, /^Количество индивидуальных/, /^Их площадь/),
        row(HOUSING, unit.heading, /^Количество многоквартирных/, /^Их площадь/),
      ],
      ...(dzau ? { plus: { row: row(HOUSING, KVAISA, /^Жилищный фонд/), through: 2018 } } : {}),
    }),
    one("preschool_children", schooling(unit, /^Численность детей в постоянных/)),
    one("schools", schooling(unit, /^Число общеобразовательных школ, ед/)),
    one("pupils", schooling(unit, /^Число учащихся в/)),
    one("teachers", schooling(unit, /^Число (?:преподавателей|учителей) в/)),
    one("school_leavers", schooling(unit, /^Число выпущенных школьников/)),
    one("cows", row(HERD, unit.herd, /^Коров/i)),
  ];
};

/** The same for the city of Tskhinval and the four districts. */
export const SO_PRINTED_UNITS: readonly PrintedSeries[] = UNITS.flatMap(ofUnit);
