/**
 * How South Ossetia's State Statistics Office counts each series Solon holds from it, and what
 * limits each (src/lib/statistics/series-notes.ts). Everything is the office's own wording in
 * its compendium for 2025, read on 2026-12-28; a share or a sum worked out here says so. The
 * office is the statistics body of the authorities that administer the territory, which Georgia
 * and most states regard as part of Georgia: each note says whose account a figure is, and what
 * another publisher says about the same quantity stands beside it under that publisher's name.
 * Written in English and in Russian, the language the office publishes in.
 */
import { bodyPublisher } from "@/lib/config/bodies";
import { SO_BUDGET_2023_LAW } from "@/lib/config/budgets/documents/south-ossetia";
import {
  SO_COMPENDIUM,
  SO_DISTRICT_SERIES_KEY,
  SO_PART_YEAR_COMPENDIA,
  SO_PART_YEAR_SERIES_KEY,
  SO_SERIES_KEY,
} from "@/lib/config/places/so-series";

const READ = "2026-12-28";
const OFFICE = "Управление государственной статистики РЮО";

/** The compendium, with the words a note relies on (its text layer is read by `statistics:verify`). */
const compendium = (...expect: string[]) => ({
  publisher: `${OFFICE}: Статистический сборник за 2025 год`,
  url: SO_COMPENDIUM,
  read: READ,
  expect,
});

/** The law on the 2023 budget's execution, as the Parliament publishes it: the same totals. */
const EXECUTION_LAW = {
  publisher: SO_BUDGET_2023_LAW.publisher,
  url: SO_BUDGET_2023_LAW.url,
  read: SO_BUDGET_2023_LAW.read,
  expect: ["по доходам в сумме 9 108 338,6 тыс. рублей", "9 234 425,6 тыс. рублей"],
};

/** What Georgia's statistics office says about the same territory (see `others` in the model). */
export const GEOSTAT_ON_THE_TERRITORY = {
  publisher: "National Statistics Office of Georgia (Geostat)",
  says: {
    en: "Geostat publishes no figure for the territory. Its report on vital statistics says that from 1994 its data do not cover what it calls the occupied territories of the Autonomous Republic of Abkhazia and the Tskhinvali region.",
    ru: "Грузстат не публикует данных по этой территории. В его отчёте о естественном движении населения сказано, что с 1994 года данные не охватывают территории, которые он называет оккупированными: Автономную Республику Абхазия и Цхинвальский регион.",
  },
  evidence: [
    {
      publisher: "National Statistics Office of Georgia (Geostat): Vital Statistics 2024",
      url: "https://www.geostat.ge/media/73533/2024-VS-Report-(eng).pdf",
      read: READ,
      expect: ["data do not cover the occupied territories"],
    },
  ],
};

/** What the World Bank says its series for Georgia cover; it lists no series for South Ossetia. */
const WORLD_BANK_ON_THE_TERRITORY = {
  publisher: "World Bank, World Development Indicators",
  says: {
    en: "The World Bank has no series for South Ossetia. Its note on Georgia says those figures include self-governed areas only, which mostly exclude Abkhazia and South Ossetia.",
    ru: "У Всемирного банка нет рядов по Южной Осетии. В его примечании к данным по Грузии сказано, что они включают только территории под собственным управлением, то есть в основном без Абхазии и Южной Осетии.",
  },
  evidence: [
    {
      publisher: "World Bank: World Development Indicators, country notes for Georgia",
      url: "https://api.worldbank.org/v2/sources/2/country/GEO/metadata?format=json",
      read: READ,
      expect: [
        "Includes self-governed areas only, which mostly exclude Abkhazia and South Ossetia",
      ],
    },
  ],
};

/** What the United Nations says about its own access, in the Secretary-General's yearly report. */
const UN_ON_ACCESS = {
  publisher: "United Nations Secretary-General",
  says: {
    en: "The Secretary-General's report of 4 May 2026 on displaced persons says the United Nations has lacked operational access to South Ossetia. It gives no population figure for the territory.",
    ru: "В докладе Генерального секретаря от 4 мая 2026 года о перемещённых лицах сказано, что у Организации Объединённых Наций нет оперативного доступа в Южную Осетию. Численность населения территории в докладе не приводится.",
  },
  evidence: [
    {
      publisher: "United Nations: report of the Secretary-General A/80/729 (copy held by ecoi.net)",
      url: "https://www.ecoi.net/en/file/local/2141384/n2610384.pdf",
      read: READ,
      expect: ["A/80/729", "the United Nations has lacked operational access to South Ossetia"],
    },
  ],
};

/** The plan the Parliament voted for the same year, beside the office's outturn. */
const PARLIAMENT_BUDGET_2025 = {
  publisher: bodyPublisher("rso.parliament"),
  says: {
    en: "The law on the State Budget for 2025, as the Parliament amended it on 14 November 2025, planned revenue of 9,262,286.38 thousand roubles, of it 7,319,686.80 in financial aid from the Russian Federation. That is the plan; the series here is what the statistics office reports as received.",
    ru: "Закон о Государственном бюджете на 2025 год в редакции, принятой Парламентом 14 ноября 2025 года, предусматривал доходы в сумме 9 262 286,38 тыс. рублей, из них 7 319 686,80 — финансовая помощь Российской Федерации. Это план; ряд здесь — фактические поступления по данным статистического управления.",
  },
  evidence: [
    {
      publisher: bodyPublisher(
        "rso.parliament",
        "Law on amendments to the State Budget for 2025 (14 November 2025)",
      ),
      url: "https://parliamentrso.org/node/5378",
      read: READ,
      expect: [
        "на 2025 год в сумме 9 262 286,38 тыс.рублей",
        "с учетом финансовой помощи Российской Федерации в сумме 7 319 686,80 тыс.рублей",
      ],
    },
  ],
};

const note = (
  metric: string | undefined,
  methodology: { en: string; ru: string },
  reliability: { en: string; ru: string },
  expect: string[],
  more: { evidence?: object[]; others?: object[]; source?: string } = {},
) => ({
  source: more.source ?? SO_SERIES_KEY,
  ...(metric ? { metric } : {}),
  methodology,
  reliability,
  evidence: [compendium(...expect), ...(more.evidence ?? [])],
  others: more.others ?? [],
});

/** A note on the districts' figures: the same compendium, the tables by city and district. */
const districtNote = (
  metric: string | undefined,
  methodology: { en: string; ru: string },
  reliability: { en: string; ru: string },
  expect: string[],
) => note(metric, methodology, reliability, expect, { source: SO_DISTRICT_SERIES_KEY });

const READ_PART_YEAR = "2026-12-29";
/** One of the compendia the office publishes within the year, with the words a note relies on. */
const partYearCompendium = (
  period: keyof typeof SO_PART_YEAR_COMPENDIA,
  title: string,
  ...expect: string[]
) => ({
  publisher: `${OFFICE}: ${title}`,
  url: SO_PART_YEAR_COMPENDIA[period],
  read: READ_PART_YEAR,
  expect,
});

export const SO_SERIES_NOTES = [
  note(
    undefined,
    {
      en: "From the yearly compendium of the State Statistics Office, the statistics body of the authorities that administer South Ossetia. Its preface says it rests on reports from enterprises, organisations, ministries and agencies, on censuses and on sample surveys.",
      ru: "Из ежегодного сборника Управления государственной статистики — статистического органа властей, которые управляют Южной Осетией. В предисловии сказано, что сборник основан на данных предприятий, организаций, министерств и ведомств, переписей и выборочных обследований.",
    },
    {
      en: "This is the administering authorities' own account. Georgia and most states regard the territory as part of Georgia, and no audit or outside review of these figures was found. The office says figures for earlier years were revised against earlier editions. They are copied here as printed.",
      ru: "Это собственные данные властей, управляющих территорией. Грузия и большинство государств считают территорию частью Грузии; аудита или внешней проверки этих данных не найдено. Управление сообщает, что данные за предыдущие годы уточнены по сравнению с прежними изданиями. Здесь они приведены так, как напечатаны.",
    },
    [
      "от предприятий, организаций, Министерств и ведомств Республики, от населения в ходе переписей, выборочных обследований",
      "По отдельным показателям данные за предыдущие годы уточнены",
    ],
  ),
  note(
    "population.on_31_december",
    {
      en: "The office's “present population” (наличное население) at the end of the year: everyone on the territory, people staying temporarily included. Between censuses it is an estimate: the census of 2015, plus each year's births and arrivals, minus deaths and departures.",
      ru: "«Наличное население» на конец года по данным Управления: все находящиеся на территории, включая временно проживающих. В межпереписной период это расчётная величина: итоги переписи 2015 года плюс родившиеся и прибывшие за каждый год, минус умершие и выбывшие.",
    },
    {
      en: "An estimate carried forward from a census the same authorities held in 2015 (53,532 people); no census of the territory held under outside observation was found. It is the present population, not the usually resident one, so it is wider than the shared definition. Most of the growth since 2022 comes from registered arrivals, not from births.",
      ru: "Оценка, продолженная от переписи, которую те же власти провели в 2015 году (53 532 человека); переписи территории под внешним наблюдением не найдено. Это наличное, а не постоянное население, то есть показатель шире общего определения. Рост с 2022 года в основном даёт зарегистрированное прибытие, а не рождаемость.",
    },
    [
      "в межпереписной период являются расчетными, основанными на итогах Всеобщей переписи населения 2015 года",
      "Текущая оценка численности населения на 1 января рассчитывается на основании итогов Переписи населения",
      "К наличному населению относятся лица, находившиеся на момент Переписи населения на данной территории, включая временно проживающих",
    ],
    { others: [GEOSTAT_ON_THE_TERRITORY, WORLD_BANK_ON_THE_TERRITORY, UN_ON_ACCESS] },
  ),
  note(
    "population.births",
    {
      en: "Children born alive in the year. The section says births come from civil-registry records; the table's own note gives the Ministry of Health's count for 2025 instead: 308, of them 220 in the maternity hospital in South Ossetia and 88 outside it.",
      ru: "Родившиеся живыми за год. В разделе сказано, что сведения о рождениях получают из актовых записей органов ЗАГС; в примечании к таблице за 2025 год приведены данные Министерства здравоохранения: 308, из них 220 в роддоме в Южной Осетии и 88 за её пределами.",
    },
    {
      en: "The two sources the compendium names do not agree: the same note says the civil registry recorded 40 births in 2025, against the 308 printed. The figure includes births outside the territory. With a few hundred a year it moves by chance.",
      ru: "Два источника, названные в сборнике, расходятся: в том же примечании сказано, что по данным органов ЗАГС в 2025 году родилось 40 человек, тогда как напечатано 308. В число входят рождения за пределами территории. При нескольких сотнях в год показатель колеблется случайно.",
    },
    [
      "В число родившихся включены только родившиеся живыми",
      "в роддоме РЮО родилось 220 чел., а за пределами Республики - 88 чел.",
    ],
    { others: [GEOSTAT_ON_THE_TERRITORY] },
  ),
  note(
    "population.deaths",
    {
      en: "Deaths in the year, from the records of death that the civil-registry offices draw up.",
      ru: "Умершие за год, по актовым записям о смерти, которые составляют органы ЗАГС.",
    },
    {
      en: "Whether deaths of residents outside the territory are counted is not stated. With a few hundred a year it moves by chance; deaths have outnumbered births in every year from 2021 to 2025.",
      ru: "Учитываются ли смерти жителей за пределами территории, не указано. При нескольких сотнях в год показатель колеблется случайно; в каждом году с 2021 по 2025 умерших больше, чем родившихся.",
    },
    ["составляемых органами записи актов гражданского состояния"],
    { others: [GEOSTAT_ON_THE_TERRITORY] },
  ),
  note(
    "population.net_migration",
    {
      en: "Arrivals minus departures, from the interior bodies' records of people registering and deregistering at a place of residence.",
      ru: "Прибывшие минус выбывшие, по документам органов внутренних дел о регистрации и снятии с учёта по месту жительства.",
    },
    {
      en: "It counts registrations, not movements: someone who leaves without deregistering is not counted, and departures are between 129 and 244 in every year. The cell for 2021 is printed as −129 beside 768 arrivals and 129 departures, which do not give that balance, so that year is left out here. This balance is what lifts the population estimate.",
      ru: "Учитываются регистрации, а не перемещения: уехавший без снятия с учёта не попадает в счёт, а выбывших в каждом году от 129 до 244. За 2021 год напечатано −129 при 768 прибывших и 129 выбывших, что не даёт такого сальдо, поэтому этот год здесь не приводится. Именно это сальдо увеличивает оценку численности населения.",
    },
    [
      "поступающих от органов внутренних дел первичных документов статистического учёта прибытия и убытия",
    ],
  ),
  note(
    "work.employed",
    {
      en: "People employed in the branches of the economy at the end of the year, by branch (table 2.1).",
      ru: "Численность занятых в отраслях экономики на конец года, по отраслям (таблица 2.1).",
    },
    {
      en: "About a quarter of the jobs are in “general state matters” (5,407 of 21,037 in 2025). Table 2.3 sets these 21,037 against a labour force of 47,251 and calls the other 26,214 unemployed (55.5%), while 11 people were registered as unemployed; the compendium describes no labour force survey. Read it as employment that organisations report, not as a measure of who works.",
      ru: "Около четверти занятых приходится на «общегосударственные вопросы» (5 407 из 21 037 в 2025 году). В таблице 2.3 эти 21 037 сопоставлены с рабочей силой в 47 251 человек, а остальные 26 214 названы безработными (55,5%), при этом зарегистрировано 11 безработных; обследование рабочей силы в сборнике не описано. Это занятость по отчётам организаций, а не мера того, кто работает.",
    },
    ["Всего занято по Южной Осетии, чел.", "Основные показатели рынка труда"],
  ),
  note(
    "work.registered_unemployed",
    {
      en: "Unemployed people registered with the employment service at the end of the year (table 2.4): from the Office for Labour and Employment up to 2023, from the Ministry of Labour and Social Protection for 2025.",
      ru: "Безработные, зарегистрированные в службе занятости на конец года (таблица 2.4): до 2023 года по данным Управления по труду и занятости населения, за 2025 год по данным Министерства труда и соцзащиты.",
    },
    {
      en: "The series breaks: 1,530 at the end of 2023, no figure for 2024, 11 at the end of 2025. The table's note says the ministry gave no information for 2024 for lack of a legal basis in this field. The fall shows a change in who registers and who counts them, not in how many are without work. The summary table prints 1,903 for 2022; table 2.4 prints 1,902, used here.",
      ru: "Ряд прерывается: 1 530 на конец 2023 года, за 2024 год данных нет, 11 на конец 2025 года. В примечании к таблице сказано, что за 2024 год министерство не представило информацию из-за отсутствия нормативно-правовой базы. Снижение показывает изменение в том, кто встаёт на учёт и кто его ведёт, а не в числе людей без работы. В сводной таблице за 2022 год напечатано 1 903; в таблице 2.4 — 1 902, это значение и взято.",
    },
    [
      "Безработные, зарегистрированные в органах службы занятости населения",
      "Министерством труда и соцзащиты не представлена информация по причине отсутствия нормативно- правовой базы",
    ],
  ),
  note(
    "work.mean_wage_rub",
    {
      en: "The accrued wage fund divided by the average number of employees on the payroll and by the months of the period, for employees in the branches of the economy (table 3.1).",
      ru: "Начисленный фонд заработной платы, делённый на среднесписочную численность работников и на число месяцев в периоде, по работникам, занятым в отраслях экономики (таблица 3.1).",
    },
    {
      en: "A mean of what reporting organisations accrue, not a median. In 2025 the branch averages run from 19,366 roubles in housing, utilities and household services to 72,052 in credit and finance. Not adjusted for prices.",
      ru: "Среднее по начислениям отчитывающихся организаций, а не медиана. В 2025 году средние по отраслям составляют от 19 366 рублей в жилищно-коммунальном хозяйстве и бытовом обслуживании до 72 052 в кредитовании и финансах. Без поправки на цены.",
    },
    [
      "Начисленная среднемесячная заработная плата работников определена путём деления начисленного фонда заработной платы на среднесписочную численность работников",
    ],
  ),
  note(
    "economy.gdp_rub",
    {
      en: "Not a full GDP. The office says it lacks the data for one and approximates it by the sources of income: for each branch, the wage fund, profit or loss, and tax and non-tax revenue, added up.",
      ru: "Это не полный ВВП. Управление сообщает, что не располагает данными для полного расчёта и применяет приближённый метод по источникам образования доходов: по каждой отрасли складываются фонд оплаты труда, прибыль или убыток, налоговые и неналоговые доходы.",
    },
    {
      en: "By the office's own note, 2025 is not counted like the years before it: the wage fund now includes wages paid by individual entrepreneurs, and the tax column leaves out taxes on profit. General state matters, education and health make up 62% of the 2025 total (the sum of the table's lines, added up for this page), so the figure largely restates public spending. At each year's prices.",
      ru: "По примечанию самого Управления, 2025 год посчитан иначе, чем предыдущие: в фонд оплаты труда включена зарплата у индивидуальных предпринимателей, а в налоговые доходы не включены налоги на прибыль. Общегосударственные вопросы, образование и здравоохранение дают 62% итога за 2025 год (сумма строк таблицы, посчитанная для этой страницы), так что показатель во многом повторяет государственные расходы. В ценах каждого года.",
    },
    [
      "нет необходимых статистических сведений для полного расчёта ВВП, применяется метод приближённого расчета (по источникам образования доходов)",
      "В отчетном 2025 г. в ФЗП включена з/п ИП, а в налоговые доходы не включены налоги на прибыль (доходы)",
    ],
    { others: [WORLD_BANK_ON_THE_TERRITORY] },
  ),
  note(
    "economy.government.revenue_rub",
    {
      en: "Revenue of the State Budget, which the compendium says joins the republican and the local budgets: tax revenue, non-tax revenue and what was received without repayment (table 17.1), as it came in each year.",
      ru: "Доходы Государственного бюджета, который, как сказано в сборнике, объединяет республиканский и местные бюджеты: налоговые и неналоговые доходы и безвозмездные поступления (таблица 17.1), по исполнению за каждый год.",
    },
    {
      en: "The administering authorities' own account of their budget; no published audit was found. For 2023 it agrees with the law on the budget's execution that the Parliament published (9,108,338.6 thousand roubles there, 9,108,338.7 here). Without the aid from the Russian Federation, revenue in 2025 was 2,045,579.5 thousand roubles, as the table itself states.",
      ru: "Собственные данные управляющих властей о своём бюджете; опубликованного аудита не найдено. За 2023 год данные согласуются с законом об исполнении бюджета, который опубликовал Парламент (там 9 108 338,6 тыс. рублей, здесь 9 108 338,7). Без финансовой помощи Российской Федерации доходы в 2025 году составили 2 045 579,5 тыс. рублей, как указано в самой таблице.",
    },
    [
      "Государственный бюджет объединяет республиканский и местные бюджеты",
      "Всего доходов госбюджета без финансовой помощи",
    ],
    { evidence: [EXECUTION_LAW], others: [PARLIAMENT_BUDGET_2025] },
  ),
  note(
    "economy.government.aid_received_rub",
    {
      en: "The line “Financial aid to the Republic of South Ossetia from the Russian Federation” of table 17.1: what the State Budget received from the Russian Federation in the year.",
      ru: "Строка «Финансовая помощь РЮО Российской Федерацией» таблицы 17.1: сколько Государственный бюджет получил от Российской Федерации за год.",
    },
    {
      en: "By the table's own figures the aid was 78.5% of revenue in 2025 (7,490,310.7 of 9,535,890.2 thousand roubles) and 82.9% in 2021 (7,290,354.0 of 8,795,675.2); the shares are worked out from them for this page. It is the aid that passes through this budget: the compendium gives no figure for anything the Russian Federation spends on the territory directly.",
      ru: "По данным самой таблицы помощь составила 78,5% доходов в 2025 году (7 490 310,7 из 9 535 890,2 тыс. рублей) и 82,9% в 2021 году (7 290 354,0 из 8 795 675,2); доли посчитаны по ним для этой страницы. Это помощь, проходящая через данный бюджет: о том, что Российская Федерация расходует на территории напрямую, в сборнике данных нет.",
    },
    ["Финансовая помощь РЮО Российской Федерацией"],
    { others: [PARLIAMENT_BUDGET_2025] },
  ),
  note(
    "economy.government.expenditure_rub",
    {
      en: "Spending of the State Budget by section of the budget classification (table 17.1), as spent each year.",
      ru: "Расходы Государственного бюджета по разделам бюджетной классификации (таблица 17.1), по исполнению за каждый год.",
    },
    {
      en: "For 2023 it equals the figure in the law on the budget's execution (9,234,425.6 thousand roubles). For 2021 the table prints the same amount for revenue and for expenditure (8,795,675.2), which is copied as printed. no published audit was found. At each year's prices.",
      ru: "За 2023 год совпадает с суммой в законе об исполнении бюджета (9 234 425,6 тыс. рублей). За 2021 год в таблице напечатана одна и та же сумма доходов и расходов (8 795 675,2); она приведена так, как напечатана. Опубликованного аудита не найдено. В ценах каждого года.",
    },
    ["Государственный бюджет объединяет республиканский и местные бюджеты"],
    { evidence: [EXECUTION_LAW] },
  ),
  note(
    "crime.registered_offences",
    {
      en: "Offences detected and officially taken on record by the interior bodies, as the Ministry of Internal Affairs supplied them (table 7.1).",
      ru: "Выявленные и официально взятые на учёт органами внутренних дел преступления, по данным Министерства внутренних дел (таблица 7.1).",
    },
    {
      en: "The ministry that records the crimes is the only source, and the compendium holds no survey of victims. With about a hundred crimes a year one case moves the total by a per cent, and a single kind of crime by far more. The table of offenders gives sex, age and occupation, and nothing on citizenship or origin (see what is not measured, below).",
      ru: "Единственный источник — министерство, которое само ведёт учёт преступлений; опросов потерпевших в сборнике нет. При примерно ста преступлениях в год один случай меняет итог на процент, а отдельный вид преступлений намного сильнее. В таблице о лицах, совершивших преступления, есть пол, возраст и занятие, но нет гражданства или происхождения (см. ниже, что не измеряется).",
    },
    [
      "В разделе содержатся данные, представленные Министерством внутренних дел РЮО",
      "выявленное и официально взятое на учет органами внутренних дел общественно опасное деяние",
    ],
  ),
  note(
    "health.physicians",
    {
      en: "All physicians with higher medical education working in treatment and sanitary organisations, social care institutions and the health administration, and dentists with secondary specialised training (table 6.1).",
      ru: "Все врачи с высшим медицинским образованием, занятые в лечебных и санитарных организациях, учреждениях социального обслуживания и в аппарате органов здравоохранения, а также стоматологи и зубные врачи со средним специальным образованием (таблица 6.1).",
    },
    {
      en: "A head count that includes administrators and dentists, so it is wider than the practising physicians that international comparisons count.",
      ru: "Это число людей, включая работников аппарата и зубных врачей, то есть показатель шире, чем практикующие врачи в международных сравнениях.",
    },
    [
      "В общую численность врачей включаются все врачи с высшим медицинским образованием",
      "а также стоматологи и зубные врачи со средним специальным образованием",
    ],
  ),
  note(
    "income.pensioners",
    {
      en: "People who receive a pension of the Republic of South Ossetia at the end of the year (table 3.2, “Количество пенсионеров, получающих пенсии РЮО”). The table gives the same count for the city of Tskhinval, the town of Kvaisa and each district.",
      ru: "Число людей, получающих пенсии РЮО, на конец года (таблица 3.2, «Количество пенсионеров, получающих пенсии РЮО»). В той же таблице это число приведено по г. Цхинвал, г. Квайса и каждому району.",
    },
    {
      en: "It counts pensions of the Republic only. The compendium does not say whether people who receive a pension from another state are in it, which kinds of pension are counted, or where the table's figures come from. The same compendium counts 12,930 people above working age at the end of 2025, about twice the 6,675 pensioners. It is the administering authorities' own account; no outside review of it was found.",
      ru: "Учитываются только пенсии РЮО. В сборнике не сказано, входят ли сюда получатели пенсий другого государства, какие виды пенсий учтены и откуда взяты данные таблицы. В том же сборнике на конец 2025 года указано 12 930 человек старше трудоспособного возраста — примерно вдвое больше, чем 6 675 пенсионеров. Это собственные данные управляющих властей; внешней проверки не найдено.",
    },
    [
      "Количество пенсионеров, получающих пенсии РЮО, чел.",
      "Численность пенсионеров по городам и районам",
      "Старше трудоспособного - всего",
    ],
  ),
  note(
    "income.mean_pension_rub",
    {
      en: "The average pension of the Republic at the end of the year, in roubles (table 3.2, “Средний размер пенсий по Республике”). The same table gives the minimum pension: 4,304 roubles in 2023, 2024 and 2025.",
      ru: "Средний размер пенсии по Республике на конец года, в рублях (таблица 3.2, «Средний размер пенсий по Республике»). В той же таблице указан минимальный размер пенсии: 4 304 рубля в 2023, 2024 и 2025 годах.",
    },
    {
      en: "How the average is worked out is not stated, and it covers pensions of the Republic only: a second pension from another state is not in it. It fell from 9,745 roubles in 2023 to 9,681 in 2025; table 3.6 of the same compendium puts a pensioner's subsistence minimum for the fourth quarter of 2025 at 15,660 roubles. Not adjusted for prices. The administering authorities' own account; no outside review of it was found.",
      ru: "Как рассчитан средний размер, не указано, и он относится только к пенсиям РЮО: вторая пенсия от другого государства в него не входит. Он снизился с 9 745 рублей в 2023 году до 9 681 в 2025-м; в таблице 3.6 того же сборника прожиточный минимум пенсионера за 4-й квартал 2025 года составляет 15 660 рублей. Без поправки на цены. Это собственные данные управляющих властей; внешней проверки не найдено.",
    },
    [
      "Средний размер пенсий по Республике, руб.",
      "Минимальный размер пенсий, руб.",
      "Величина прожиточного минимума в Республике Южная Осетия",
    ],
  ),
  note(
    "health.hospital_beds",
    {
      en: "Beds in the hospitals of South Ossetia at the end of the year: table 6.1 counts 8 hospitals and the beds in them, and table 6.4 splits the same total by specialisation and by hospital. Of the 535 beds of 2025, 475 are in the institutions the table calls of republican rank.",
      ru: "Число коек в больничных учреждениях Южной Осетии на конец года: в таблице 6.1 указано 8 больничных учреждений и число коек в них, в таблице 6.4 тот же итог разбит по специализации и по учреждениям. Из 535 коек 2025 года 475 приходятся на учреждения, которые в таблице названы учреждениями республиканского значения.",
    },
    {
      en: "The total has not moved since 2022 (535). It includes 35 beds for old people, which table 6.1 also lists as the beds of a social institution. A note under table 6.4 says beds for psychiatric patients are not included for 2021 to 2023, while the table prints 6 such beds for 2021. For the Dzau district hospital, table 6.1 prints 10 beds in 2025 and table 6.4 prints 15. Whether a bed is staffed or in use is not stated. The administering authorities' own account; no outside review of it was found.",
      ru: "Итог не менялся с 2022 года (535). В него входят 35 коек для престарелых, которые в таблице 6.1 указаны также как койки социального учреждения. В примечании к таблице 6.4 сказано, что за 2021–2023 годы койки для психиатрических больных не включены, хотя в таблице за 2021 год напечатано 6 таких коек. По Дзауской районной больнице в таблице 6.1 за 2025 год указано 10 коек, а в таблице 6.4 — 15. Укомплектована ли койка персоналом и используется ли она, не указано. Это собственные данные управляющих властей; внешней проверки не найдено.",
    },
    [
      "Всего больничных коек в РЮО",
      "Численность больничных учреждений",
      "с 2021 - 2023 гг. не включены койки для психиатрических больных",
    ],
  ),
  districtNote(
    undefined,
    {
      en: "From the tables by city and district of the State Statistics Office's compendium for 2025: the city of Tskhinval and the Tskhinval, Dzau, Znaur and Leningor districts, the five units the Constitution of the Republic of South Ossetia names. The office is the statistics body of the authorities that administer the territory.",
      ru: "Из таблиц по городам и районам сборника Управления государственной статистики за 2025 год: город Цхинвал и Цхинвальский, Дзауский, Знаурский и Ленингорский районы — пять единиц, названных в Конституции Республики Южная Осетия. Управление — статистический орган властей, которые управляют территорией.",
    },
    {
      en: "This is the administering authorities' own account, and their own division of the territory: Georgia and most states regard the territory as part of Georgia. No outside review of these figures was found. The districts are small (the Leningor district has 2,174 people), so a figure moves with a few events.",
      ru: "Это собственные данные управляющих властей и их собственное деление территории: Грузия и большинство государств считают территорию частью Грузии. Внешней проверки этих данных не найдено. Районы невелики (в Ленингорском районе 2 174 человека), поэтому число меняется от нескольких событий.",
    },
    ["Некоторые показатели приведены в разрезе городов и районов республики"],
  ),
  districtNote(
    "population.unit.residents",
    {
      en: "The estimated population of each unit on 1 January 2026, held as the end of 2025 (table 1.2). The office prints the town of Kvaisa on a line of its own and the Dzau district without it; the Dzau district's figure here is the two lines added (956 and 6,177), worked out for this page.",
      ru: "Расчётная численность населения каждой единицы на 1 января 2026 года, учтённая как конец 2025 года (таблица 1.2). Город Квайса напечатан отдельной строкой, а Дзауский район — без него; число по Дзаускому району здесь — сумма двух строк (956 и 6 177), посчитанная для этой страницы.",
    },
    {
      en: "The compendium prints the districts' population for this one day only, so there is no series. It is an estimate carried forward from the census the same authorities held in 2015. The five units add up to the 58,801 the office gives for the whole territory.",
      ru: "Численность по районам в сборнике приведена только на эту дату, поэтому ряда нет. Это оценка, продолженная от переписи, которую те же власти провели в 2015 году. Пять единиц в сумме дают 58 801 — число, которое Управление указывает по всей территории.",
    },
    ["Численность мужчин и женщин", "Дзауский район (без г.Квайса)"],
  ),
  districtNote(
    "population.unit.births",
    {
      en: "Children born alive in the year, by city and district (table 1.7).",
      ru: "Родившиеся живыми за год по городу и районам (таблица 1.7).",
    },
    {
      en: "Three quarters of the births of 2025 are counted for the city of Tskhinval (230 of 308); whether a birth is counted where the mother lives or where the child was born is not stated. The table's note says the total for 2025 is the Ministry of Health's count and includes 88 births outside the territory, while the civil registry recorded 40. For 2022 the five units add up to 438 and the table prints 439 for the whole territory.",
      ru: "Три четверти рождений 2025 года отнесены к городу Цхинвал (230 из 308); учитывается ли рождение по месту жительства матери или по месту рождения ребёнка, не указано. В примечании к таблице сказано, что итог за 2025 год — данные Министерства здравоохранения и включает 88 рождений за пределами территории, тогда как по данным органов ЗАГС родилось 40 человек. За 2022 год пять единиц в сумме дают 438, а по всей территории напечатано 439.",
    },
    [
      "Рождаемость, смертность, естественный прирост (убыль)",
      "по данным органов ЗАГСа в РЮО родилось 40 чел.",
    ],
  ),
  districtNote(
    "population.unit.deaths",
    {
      en: "Deaths in the year, by city and district (table 1.7), from the records of death that the civil-registry offices draw up.",
      ru: "Умершие за год по городу и районам (таблица 1.7), по актовым записям о смерти, которые составляют органы ЗАГС.",
    },
    {
      en: "Whether a death is counted where the person lived or where it was registered is not stated. In every year from 2021 to 2025 the five units add up to the figure for the whole territory. With a few dozen a year in a district it moves by chance.",
      ru: "Учитывается ли смерть по месту жительства или по месту регистрации, не указано. В каждом году с 2021 по 2025-й пять единиц в сумме дают число по всей территории. При нескольких десятках в год в районе показатель колеблется случайно.",
    },
    ["составляемых органами записи актов гражданского состояния"],
  ),
  districtNote(
    "population.unit.net_migration",
    {
      en: "The line “Миграционный прирост” of table 1.10 for each unit: arrivals minus departures, from the interior bodies' records of people registering and deregistering at a place of residence. The table prints the balance of moves between units of the territory in a column of its own, which is not this figure.",
      ru: "Строка «Миграционный прирост» таблицы 1.10 по каждой единице: прибывшие минус выбывшие, по документам органов внутренних дел о регистрации и снятии с учёта по месту жительства. Сальдо переездов между единицами территории напечатано в отдельном столбце и в это число не входит.",
    },
    {
      en: "It counts registrations, not movements. For 2021 the five units add up to 639, which is what 768 arrivals and 129 departures give, while the table prints −129 for the whole territory. In the Leningor district the table counts between one and seven arrivals a year.",
      ru: "Учитываются регистрации, а не перемещения. За 2021 год пять единиц в сумме дают 639 — столько же, сколько получается из 768 прибывших и 129 выбывших, тогда как по всей территории напечатано −129. По Ленингорскому району в таблице от одного до семи прибывших в год.",
    },
    ["Сведения о миграционных процессах", "Внутренний миграционный прирост"],
  ),
  districtNote(
    "income.unit.pensioners",
    {
      en: "People who receive a pension of the Republic at the end of the year, by city and district (table 3.2). The office prints the town of Kvaisa on a line of its own and the Dzau district without it; the Dzau district's figure here is the two lines added, worked out for this page.",
      ru: "Получатели пенсий РЮО на конец года по городу и районам (таблица 3.2). Город Квайса напечатан отдельной строкой, а Дзауский район — без него; число по Дзаускому району здесь — сумма двух строк, посчитанная для этой страницы.",
    },
    {
      en: "It counts pensions of the Republic only, and the compendium does not say whether a pensioner is counted where they live or where the pension is paid out. In every year from 2021 to 2025 the lines add up to the figure for the whole territory.",
      ru: "Учитываются только пенсии РЮО, и в сборнике не сказано, учтён ли пенсионер по месту жительства или по месту выплаты пенсии. В каждом году с 2021 по 2025-й строки в сумме дают число по всей территории.",
    },
    ["Численность пенсионеров по городам и районам", "Дзауский район, без г. Квайса"],
  ),
  {
    source: SO_PART_YEAR_SERIES_KEY,
    methodology: {
      en: "From the compendia the State Statistics Office publishes within the year, for January to March, January to June and January to September. Each counts from 1 January to the end of the period and prints the same period of the year before beside it. Births, deaths, net migration and registered crimes are the count so far in the year; people employed are those at the end of the period; the wage is the monthly average over the period.",
      ru: "Из сборников, которые Управление государственной статистики публикует в течение года: за январь–март, январь–июнь и январь–сентябрь. В каждом счёт ведётся с 1 января до конца периода, а рядом напечатан тот же период предыдущего года. Родившиеся, умершие, миграционный прирост и зарегистрированные преступления — число с начала года; занятые — на конец периода; заработная плата — среднемесячная за период.",
    },
    reliability: {
      en: "A part of a year is not a year: it cannot be set beside a yearly figure, only beside the same period of another year. The compendia's own title pages are marked “Для служебного пользования” (for official use); the office posts them on its public site. The parts do not lead up to the year's figure for births: 101 are printed for January to September 2025 and 308 for the whole of 2025, a count the yearly table's note takes from the Ministry of Health. For people employed on 1 October 2025 the summary table prints 21,100 and table 2.1 prints 21,000, which its branches add up to; the second is held. Figures for a period are not revised here when a later compendium prints another. The administering authorities' own account; no outside review of it was found.",
      ru: "Часть года — не год: её нельзя сопоставлять с годовым числом, только с тем же периодом другого года. На титульных листах самих сборников стоит пометка «Для служебного пользования»; Управление размещает их на своём общедоступном сайте. По рождениям части года не складываются в годовое число: за январь–сентябрь 2025 года напечатано 101, а за весь 2025 год — 308, причём в примечании к годовой таблице это число взято у Министерства здравоохранения. По числу занятых на 1 октября 2025 года в сводной таблице напечатано 21 100, а в таблице 2.1 — 21 000, и её отрасли в сумме дают это число; здесь взято второе. Число за период здесь не пересматривается, если в более позднем сборнике напечатано другое. Это собственные данные управляющих властей; внешней проверки не найдено.",
    },
    evidence: [
      partYearCompendium(
        "jan_mar",
        "Статистический сборник за январь-март 2026 г.",
        "за январь-март 2026 г.",
        "Для служебного пользования",
        "на 01.04. 2026 г.",
        "Сборник подготовлен на основе данных, получаемых Управлением государственной статистики от предприятий, организаций, Министерств и ведомств Республики",
      ),
      partYearCompendium(
        "jan_mar_before",
        "Статистический сборник за январь-март 2025 г.",
        "на 01.04. 2024 г.",
      ),
      partYearCompendium(
        "jan_jun",
        "Статистический сборник за январь-июнь 2025 г.",
        "на 01.07. 2025 г.",
      ),
      partYearCompendium(
        "jan_sep",
        "Статистический сборник за январь-сентябрь 2025 г.",
        "на 01.10. 2025 г.",
        "Численность родившихся, чел.",
      ),
      compendium(
        "по данным Министерства здравоохранения РЮО рождаемость в 2025г. составила 308 чел.",
      ),
    ],
    others: [],
  },
];
