/**
 * What South Ossetia's State Statistics Office does not publish, or only in part
 * (src/lib/statistics/gaps.ts): each line says what the office's compendium for 2025 prints, in
 * its own terms, and rests on words read in it on 2026-12-28. The topics another place already
 * has a line for (prices, real GDP, living conditions, crime by background) are reused, not
 * rewritten; the others are new and open to any place. A proposal is this site's own and says so. Written
 * in English and in Russian, the language the office publishes in.
 */
import { brand } from "@/lib/brand/brand";
import { bodyPublisher } from "@/lib/config/bodies";
import type { LocalizedText } from "@/lib/config/places/schema";
import { SO_COMPENDIUM } from "@/lib/config/places/so-series";
import { GEOSTAT_ON_THE_TERRITORY } from "./series-notes-so";

const READ = "2026-12-28";
const PLACE = { scheme: "wikidata", value: "Q23427" };
const OFFICE = "so.state-statistics-office";
const PUBLISHER = `${bodyPublisher("rso.statistics", undefined, "ru")} (${bodyPublisher("rso.statistics")})`;
const AUTHOR = `${brand.name}'s configuration (2026-12-28).`;
const PROPOSED = `${brand.name}'s configuration (2026-12-28). A possibility stated for discussion; not a recommendation to the Office and not a finding about it.`;

/** The pension and hospital lines, added after the series they are about, were read on this day. */
const READ_LATER = "2027-01-01";
const later = <T extends { author: string }>(stated: T): T => ({
  ...stated,
  author: stated.author.replace(READ, READ_LATER),
});

const ev = (publisher: string, url: string, expect: string[], read = READ) => ({
  publisher,
  url,
  read,
  expect,
});
/** The compendium, with the words a line relies on. */
const compendiumOn = (read: string, ...expect: string[]) =>
  ev(
    "Управление государственной статистики РЮО: Статистический сборник за 2025 год",
    SO_COMPENDIUM,
    expect,
    read,
  );
export const compendium = (...expect: string[]) => compendiumOn(READ, ...expect);

interface TopicText {
  key: string;
  label: LocalizedText;
  question: LocalizedText;
  purposes: LocalizedText[];
  measured: { key: string; label: LocalizedText };
  cautions: LocalizedText[];
  risks: { risk: LocalizedText; safeguard: LocalizedText }[];
  companions: LocalizedText[];
}
const topic = ({ measured, ...t }: TopicText) => ({ ...t, variants: [measured], author: AUTHOR });

/** What a small population does to any table of persons. */
const SMALL_NUMBERS = {
  risk: {
    en: "Where under 60,000 people live, a detailed table can point to one person, and a yearly figure moves by chance.",
    ru: "Там, где живёт меньше 60 000 человек, подробная таблица может указать на конкретного человека, а годовой показатель меняется случайно.",
  },
  safeguard: {
    en: "Publish for the whole place, leave out cells with few cases, and join several years where one holds too few.",
    ru: "Публиковать данные по всей территории, не показывать ячейки с малым числом случаев и объединять несколько лет, если одного года недостаточно.",
  },
};

export const SO_TOPICS = [
  topic({
    key: "population.census",
    label: {
      en: "A count of the people that others can check",
      ru: "Перепись населения, которую могут проверить другие",
    },
    question: {
      en: "How many people live in the place, by a census whose method and results people outside the office could check?",
      ru: "Сколько людей живёт на территории по переписи, метод и итоги которой могут проверить те, кто не работает в статистической службе?",
    },
    purposes: [
      {
        en: "Every rate rests on it: births, deaths, crime, doctors and money per person are all divided by the population.",
        ru: "На этом числе держится любой коэффициент: рождаемость, смертность, преступность, число врачей и деньги на человека делятся на численность населения.",
      },
      {
        en: "Seats, budgets and aid are shared out by head count, so a count nobody else can check is doubted by whoever loses from it.",
        ru: "Места в представительных органах, бюджеты и помощь распределяются по числу жителей, поэтому подсчёт, который никто не может проверить, оспаривает тот, кому он невыгоден.",
      },
    ],
    measured: {
      key: "observed_census",
      label: {
        en: "A census held under outside observation, with its method published",
        ru: "Перепись, проведённая при внешнем наблюдении, с опубликованной методикой",
      },
    },
    cautions: [
      {
        en: "A census counts who is found on one day. People who live part of the year elsewhere are counted or not by a rule the census must state.",
        ru: "Перепись учитывает тех, кого застали в определённый день. Тех, кто часть года живёт в другом месте, учитывают или нет по правилу, которое перепись должна назвать.",
      },
    ],
    risks: [
      {
        risk: {
          en: "Where who governs a territory is disputed, a census is read as a political act, and observers may decline to come.",
          ru: "Там, где оспаривается, кто управляет территорией, перепись воспринимают как политический акт, и наблюдатели могут отказаться приехать.",
        },
        safeguard: {
          en: "Publish the questionnaire, the instructions and a check of the count done after it, so the method can be judged even by those who did not attend.",
          ru: "Опубликовать переписной лист, инструкции и результаты контрольной проверки после переписи, чтобы о методе могли судить и те, кто не присутствовал.",
        },
      },
      SMALL_NUMBERS,
    ],
    companions: [
      {
        en: "The people present and the people who usually live there, side by side.",
        ru: "Наличное и постоянное население рядом.",
      },
      {
        en: "How people who also live elsewhere were counted.",
        ru: "Как учитывали тех, кто живёт и в другом месте.",
      },
    ],
  }),
  topic({
    key: "work.labour_force",
    label: { en: "Who is without work", ru: "Кто остаётся без работы" },
    question: {
      en: "How many people want work and cannot find it, found by asking households, not by who registers?",
      ru: "Сколько людей хотят работать и не могут найти работу — по опросу домохозяйств, а не по числу вставших на учёт?",
    },
    purposes: [
      {
        en: "Registration shows who applied for a benefit. Where registering brings little, almost nobody does, and the figure says nothing about work.",
        ru: "Регистрация показывает, кто обратился за пособием. Там, где она мало что даёт, на учёт почти никто не встаёт, и показатель ничего не говорит о занятости.",
      },
      {
        en: "To see who works informally, seasonally or outside the place, which reports from organisations cannot show.",
        ru: "Чтобы увидеть неформальную, сезонную занятость и работу за пределами территории, которых не показывают отчёты организаций.",
      },
    ],
    measured: {
      key: "labour_force_survey",
      label: {
        en: "A survey of households on work, by the international definitions",
        ru: "Обследование домохозяйств о занятости по международным определениям",
      },
    },
    cautions: [
      {
        en: "A survey of a few hundred households has a wide margin of error; a small change between two years may be chance.",
        ru: "У обследования нескольких сотен домохозяйств широкая погрешность; небольшое изменение между двумя годами может быть случайным.",
      },
    ],
    risks: [SMALL_NUMBERS],
    companions: [
      {
        en: "The margin of error, and the number of households asked.",
        ru: "Погрешность и число опрошенных домохозяйств.",
      },
      {
        en: "Work outside the place, shown apart.",
        ru: "Работа за пределами территории — отдельной строкой.",
      },
    ],
  }),
  topic({
    key: "health.life_expectancy",
    label: { en: "How long people live", ru: "Сколько живут люди" },
    question: {
      en: "How many years can a newborn expect to live, for men and for women?",
      ru: "Сколько лет может прожить новорождённый — отдельно для мужчин и для женщин?",
    },
    purposes: [
      {
        en: "It sums up health in one figure that compares across places of any size, which a count of deaths does not.",
        ru: "Это один показатель, который обобщает состояние здоровья и сопоставим между территориями любого размера, в отличие от числа умерших.",
      },
      {
        en: "To see whether health care and living conditions are getting better or worse over the years.",
        ru: "Чтобы видеть, улучшаются или ухудшаются с годами медицинская помощь и условия жизни.",
      },
    ],
    measured: {
      key: "life_table",
      label: {
        en: "Life expectancy at birth, from a life table",
        ru: "Ожидаемая продолжительность жизни при рождении по таблице смертности",
      },
    },
    cautions: [
      {
        en: "It is only as good as the population it divides by: an estimate that is too high makes people seem to live longer.",
        ru: "Показатель не точнее численности населения, на которую делят: завышенная оценка создаёт впечатление, что люди живут дольше.",
      },
    ],
    risks: [SMALL_NUMBERS],
    companions: [
      { en: "The years joined, and the margin of error.", ru: "Объединённые годы и погрешность." },
      {
        en: "Deaths of residents outside the place, counted or not.",
        ru: "Учтены ли смерти жителей за пределами территории.",
      },
    ],
  }),
  later(
    topic({
      key: "income.pensions_by_kind",
      label: { en: "What a pension is paid for", ru: "За что выплачивается пенсия" },
      question: {
        en: "How many people are paid a pension for age, for disability and for the loss of a provider, and how many of them are also paid by another state?",
        ru: "Сколько людей получает пенсию по старости, по инвалидности и по потере кормильца и скольким из них платит также другое государство?",
      },
      purposes: [
        {
          en: "Pensions for age, for disability and for survivors grow for different reasons. One total cannot say whether people are living longer or falling ill.",
          ru: "Число пенсий по старости, по инвалидности и по потере кормильца растёт по разным причинам. По одному итогу не видно, стали ли люди дольше жить или чаще болеть.",
        },
        {
          en: "An average says what pensioners live on only when it is known who also has a second pension.",
          ru: "Средний размер показывает, на что живут пенсионеры, только если известно, у кого есть вторая пенсия.",
        },
      ],
      measured: {
        key: "by_reason",
        label: {
          en: "People paid by the pension system, by the reason they are paid",
          ru: "Получатели пенсий и социальных выплат по основанию назначения",
        },
      },
      cautions: [
        {
          en: "Systems draw the line differently: what one calls a disability pension another pays as a benefit under another name.",
          ru: "Системы проводят границу по-разному: то, что в одной называется пенсией по инвалидности, в другой выплачивается как пособие под другим названием.",
        },
      ],
      risks: [SMALL_NUMBERS],
      companions: [
        {
          en: "The average amount for each kind, and the subsistence minimum of a pensioner.",
          ru: "Средний размер по каждому виду и прожиточный минимум пенсионера.",
        },
        {
          en: "The number of people above working age.",
          ru: "Число людей старше трудоспособного возраста.",
        },
      ],
    }),
  ),
  later(
    topic({
      key: "health.hospital_use",
      label: { en: "How far hospitals are used", ru: "Насколько загружены больницы" },
      question: {
        en: "How many people are treated in hospital in a year, how long do they stay, and what share of the beds is in use?",
        ru: "Сколько людей за год лечится в больницах, как долго они там находятся и какая доля коек занята?",
      },
      purposes: [
        {
          en: "A number of beds says what could be used, not what is. Too many empty beds and too few free ones look the same in it.",
          ru: "Число коек показывает, чем можно пользоваться, а не чем пользуются. По нему не отличить избыток пустых коек от нехватки свободных.",
        },
        {
          en: "To decide where doctors, equipment and money are needed, and which treatment people travel away for.",
          ru: "Чтобы решать, где нужны врачи, оборудование и деньги и за каким лечением люди уезжают.",
        },
      ],
      measured: {
        key: "stays_and_occupancy",
        label: {
          en: "Patients treated, average length of stay and the share of beds in use",
          ru: "Число пролеченных, средняя длительность пребывания и доля занятых коек",
        },
      },
      cautions: [
        {
          en: "It counts stays, not people: someone admitted twice is counted twice. Treatment outside the place is not in it.",
          ru: "Учитываются случаи, а не люди: поступивший дважды учтён дважды. Лечение за пределами территории сюда не входит.",
        },
      ],
      risks: [SMALL_NUMBERS],
      companions: [
        {
          en: "Day treatment and round-the-clock beds, shown apart.",
          ru: "Дневной и круглосуточный стационар — раздельно.",
        },
        {
          en: "People sent for treatment outside the place.",
          ru: "Число направленных на лечение за пределы территории.",
        },
      ],
    }),
  ),
];

const line = (
  topicKey: string,
  variant: string,
  status: "partial" | "not_collected",
  summary: LocalizedText,
  evidence: object[],
  unread: string[],
  collect: LocalizedText,
  accompany: LocalizedText[],
) => ({
  topic: topicKey,
  place: PLACE,
  variant,
  status,
  office: OFFICE,
  publisher: PUBLISHER,
  summary,
  unread,
  evidence,
  proposal: { collect, accompany, office: OFFICE, author: PROPOSED },
});

/** A line read on the later day, its proposal signed with that day. */
const laterLine = (...args: Parameters<typeof line>) => {
  const stated = line(...args);
  return { ...stated, proposal: later(stated.proposal) };
};

export const SO_COVERAGE = [
  line(
    "population.census",
    "observed_census",
    "partial",
    {
      en: "The authorities that administer the territory held a census in 2015 (53,532 people). The compendium calls the census the first source on the population and works out every later year from it. Georgia's statistics office says its own data have not covered the territory since 1994, so no second count exists to compare with.",
      ru: "Власти, управляющие территорией, провели перепись в 2015 году (53 532 человека). В сборнике перепись названа первоисточником сведений о населении, и численность за каждый следующий год рассчитывается от неё. Статистическая служба Грузии сообщает, что её данные не охватывают территорию с 1994 года, поэтому второго подсчёта для сравнения нет.",
    },
    [
      compendium(
        "Первоисточником получения сведений о населении является Перепись населения",
        "Национальный состав наличного населения по данным Переписи населения РЮО 2015 года",
      ),
      ...GEOSTAT_ON_THE_TERRITORY.evidence,
    ],
    [
      "Whether observers from outside took part in the census of 2015 (the office's own pages on the census were not read for it)",
      "When the next census is planned",
    ],
    {
      en: "Hold the next census with observers invited from outside the office, and publish the questionnaire, the instructions to enumerators and a check of the count done afterwards.",
      ru: "Провести следующую перепись с приглашёнными внешними наблюдателями и опубликовать переписной лист, инструкции переписчикам и результаты контрольной проверки после переписи.",
    },
    [
      {
        en: "The people present and the people who usually live there, side by side.",
        ru: "Наличное и постоянное население рядом.",
      },
    ],
  ),
  line(
    "work.labour_force",
    "labour_force_survey",
    "not_collected",
    {
      en: "The compendium defines employed and unemployed people the way a survey would, and describes no survey. Its table 2.3 calls 26,214 people unemployed (55.5%): a labour force of 47,251 less the 21,037 jobs that organisations report. Eleven people were registered as unemployed at the end of 2025.",
      ru: "В сборнике занятые и безработные определены так, как в обследовании, но само обследование не описано. В таблице 2.3 безработными названы 26 214 человек (55,5%): рабочая сила в 47 251 человек минус 21 037 занятых по отчётам организаций. На конец 2025 года зарегистрировано 11 безработных.",
    },
    [
      compendium(
        "Основные показатели рынка труда",
        "Уровень безработицы – отношение численности безработных к численности рабочей силы",
      ),
    ],
    ["How the labour force of 47,251 was arrived at"],
    {
      en: "Add a few questions on work to the survey of households the office already runs (343 households in 2025): whether each adult worked for pay last week, looked for work, and whether the work was inside or outside the territory.",
      ru: "Добавить несколько вопросов о занятости в обследование домохозяйств, которое Управление уже проводит (343 домохозяйства в 2025 году): работал ли каждый взрослый за плату на прошлой неделе, искал ли работу и где находится работа — на территории или за её пределами.",
    },
    [
      {
        en: "The margin of error, which is wide for a few hundred households.",
        ru: "Погрешность, которая при нескольких сотнях домохозяйств велика.",
      },
    ],
  ),
  line(
    "health.life_expectancy",
    "life_table",
    "not_collected",
    {
      en: "The compendium prints deaths by main classes of causes and death rates by age group for the year. It prints no life expectancy.",
      ru: "В сборнике приведены смертность по основным классам причин смерти и возрастные коэффициенты смертности за год. Ожидаемая продолжительность жизни не приводится.",
    },
    [
      compendium(
        "Смертность населения по основным классам причин смерти",
        "Возрастные коэффициенты смертности",
      ),
    ],
    ["Whether the Ministry of Health publishes a life expectancy elsewhere"],
    {
      en: "Work out a short life table from what the office already prints (deaths by age and sex, population by age and sex), joining five years because a single year holds only 400 to 600 deaths.",
      ru: "Рассчитать краткую таблицу смертности по тому, что Управление уже публикует (умершие по возрасту и полу, население по возрасту и полу), объединив пять лет, так как за один год умирает всего 400–600 человек.",
    },
    [
      {
        en: "That it rests on the population estimate, with that estimate's limits.",
        ru: "Что расчёт опирается на оценку численности населения со всеми её ограничениями.",
      },
    ],
  ),
  line(
    "prices.consumer_index",
    "own_index",
    "partial",
    {
      en: "The office records the actual prices of goods on sale and prints average prices of chosen foods, other goods and services, each with its change on the quarter before. It prints no index for a basket of them.",
      ru: "Управление регистрирует фактические цены на товары в свободной продаже и приводит средние цены на отдельные продовольственные и непродовольственные товары и услуги с изменением к предыдущему кварталу. Индекс по корзине товаров не публикуется.",
    },
    [
      compendium(
        "Мониторингу и регистрации цен подлежат фактические потребительские цены на товары",
        "Средние потребительские цены на отдельные виды",
      ),
    ],
    ["How many shops and places the prices are collected in"],
    {
      en: "Weight the prices already collected by what the surveyed households spend on each kind of good, and publish the result as a quarterly index with its basket.",
      ru: "Взвесить уже собираемые цены по тому, сколько обследуемые домохозяйства тратят на каждый вид товаров, и публиковать результат как квартальный индекс с указанием корзины.",
    },
    [
      {
        en: "What the basket holds and how each part is weighted.",
        ru: "Что входит в корзину и каков вес каждой части.",
      },
    ],
  ),
  line(
    "economy.real_gdp",
    "price_adjusted",
    "not_collected",
    {
      en: "GDP is printed at each year's prices only, and the office says it is an approximation by sources of income because it lacks the data for a full calculation. No figure with price changes taken out is printed.",
      ru: "ВВП приводится только в ценах каждого года, и, по словам Управления, это приближённый расчёт по источникам образования доходов, так как данных для полного расчёта нет. Показатель с исключённым изменением цен не публикуется.",
    },
    [
      compendium(
        "нет необходимых статистических сведений для полного расчёта ВВП, применяется метод приближённого расчета (по источникам образования доходов)",
      ),
    ],
    [],
    {
      en: "Once a price index exists, print the same approximation with price changes taken out beside the current-price figure, marked as experimental.",
      ru: "Когда появится индекс цен, публиковать рядом с показателем в текущих ценах тот же приближённый расчёт с исключённым изменением цен, с пометкой «экспериментальный».",
    },
    [
      {
        en: "The unadjusted figure beside it, and the prices used.",
        ru: "Рядом — показатель без поправки и использованные цены.",
      },
    ],
  ),
  line(
    "income.living_conditions",
    "household_survey",
    "partial",
    {
      en: "The office surveys 343 households on their money income and spending and prints averages per person. It also sets a subsistence minimum (19,280 roubles a person in the fourth quarter of 2025). It prints neither the share of people below that minimum nor what households go without.",
      ru: "Управление обследует 343 домохозяйства по денежным доходам и расходам и публикует средние на душу населения. Оно также определяет величину прожиточного минимума (19 280 рублей на душу населения в четвёртом квартале 2025 года). Доля людей с доходом ниже этого минимума и сведения о том, от чего домохозяйствам приходится отказываться, не публикуются.",
    },
    [compendium("по обследованию 343 домашних хозяйств", "Величина прожиточного минимума")],
    ["How the 343 households are chosen"],
    {
      en: "From the same 343 households, print the share of people whose income is below the subsistence minimum, with its margin of error, and add the usual questions on what a household cannot afford.",
      ru: "По тем же 343 домохозяйствам публиковать долю людей с доходом ниже прожиточного минимума с погрешностью и добавить стандартные вопросы о том, чего домохозяйство не может себе позволить.",
    },
    [
      {
        en: "Household size and the margin of error beside every figure.",
        ru: "Размер домохозяйства и погрешность при каждой цифре.",
      },
    ],
  ),
  laterLine(
    "income.pensions_by_kind",
    "by_reason",
    "partial",
    {
      en: "The compendium prints how many people are paid a pension of the Republic (6,675 at the end of 2025), by city and district, with the average and the minimum pension. It does not split them by the reason the pension is paid for, and does not say how many are also paid a pension by another state.",
      ru: "В сборнике приведено число получателей пенсий РЮО (6 675 на конец 2025 года), по городам и районам, средний и минимальный размер пенсии. Разбивки по основанию назначения нет, и не сказано, сколько из них получает также пенсию другого государства.",
    },
    [
      compendiumOn(
        READ_LATER,
        "Численность пенсионеров по городам и районам",
        "Минимальный размер пенсий, руб.",
      ),
    ],
    ["Whether the body that pays the pensions publishes them by kind elsewhere"],
    {
      en: "Print the same table 3.2 by kind of pension (age, disability, loss of a provider, other), from the records the pensions are already paid on, with the average for each kind.",
      ru: "Публиковать ту же таблицу 3.2 по видам пенсий (по старости, по инвалидности, по потере кормильца, прочие) по тем же данным, на основании которых пенсии уже выплачиваются, со средним размером по каждому виду.",
    },
    [
      {
        en: "How many of the people counted are also paid a pension by another state, as a number or as “not known”.",
        ru: "Сколько из учтённых получает также пенсию другого государства — числом или с пометкой «неизвестно».",
      },
    ],
  ),
  laterLine(
    "health.hospital_use",
    "stays_and_occupancy",
    "not_collected",
    {
      en: "The compendium prints the beds of each hospital by specialisation (535 in 2025, unchanged since 2022) and the operations done (801 in round-the-clock wards in 2025). It prints no number of patients admitted, no length of stay and no share of beds in use.",
      ru: "В сборнике приведены койки каждой больницы по специализации (535 в 2025 году, без изменений с 2022 года) и число операций (801 в круглосуточном стационаре в 2025 году). Число поступивших больных, длительность пребывания и доля занятых коек не приводятся.",
    },
    [
      compendiumOn(
        READ_LATER,
        "Всего больничных коек в РЮО",
        "Хирургическая работа в больничных учреждениях",
      ),
    ],
    ["Whether the Ministry of Health publishes admissions elsewhere"],
    {
      en: "Ask each of the eight hospitals for two numbers a year, patients discharged and days they stayed, and print them beside the beds: length of stay and the share of beds in use follow from them.",
      ru: "Запрашивать у каждой из восьми больниц два числа в год — выписанных больных и проведённых ими койко-дней — и публиковать их рядом с числом коек: из них получаются длительность пребывания и доля занятых коек.",
    },
    [
      {
        en: "Whether the beds for old people (35) are counted in.",
        ru: "Учтены ли койки для престарелых (35).",
      },
    ],
  ),
];

const GEOSTAT = "National Statistics Office of Georgia (Geostat)";
const KAS = "Kosovo Agency of Statistics";
const KAS_YEARBOOK = "https://askapi.rks-gov.net/Custom/4bd04f76-1e2b-444c-8dc1-86d3edf20225.pdf";

const published = (
  topicKey: string,
  variant: string,
  place: string,
  publisher: string,
  summary: LocalizedText,
  evidence: ReturnType<typeof ev>,
) => ({
  topic: topicKey,
  place: { scheme: "iso_3166_1", value: place },
  variant,
  status: "published",
  publisher,
  summary,
  evidence: [evidence],
});

/**
 * Places that publish what the lines above lack, each from its own office's page: Georgia, whose
 * office works next door under the international standards, and Kosovo, a small place not every
 * state recognises whose office is held to the European ones. Naming a place here says only that
 * its office publishes the measure.
 */
export const SO_COMPARATORS = [
  published(
    "population.census",
    "observed_census",
    "XK",
    KAS,
    {
      en: "Kosovo's census of 2011 was watched by an International Monitoring Operation that the Council of Europe and the European Commission set up, as its statistics agency's yearbook records.",
      ru: "За переписью 2011 года в Косове наблюдала Международная операция по мониторингу, созданная Советом Европы и Европейской комиссией, как указано в ежегоднике статистического агентства.",
    },
    ev(
      "Kosovo Agency of Statistics: Statistical Yearbook of the Republic of Kosovo 2021",
      KAS_YEARBOOK,
      [
        "Census in Kosovo was monitored by the international community",
        "The International Monitoring Operation (IMO) established in 2006 by the Council of Europe and the European Commission",
      ],
    ),
  ),
  published(
    "work.labour_force",
    "labour_force_survey",
    "GE",
    GEOSTAT,
    {
      en: "Georgia's office asks households in a Labour Force Survey by the International Labour Organization's definitions and publishes an unemployment rate every quarter. The survey does not cover South Ossetia.",
      ru: "Статистическая служба Грузии опрашивает домохозяйства в обследовании рабочей силы по определениям Международной организации труда и каждый квартал публикует уровень безработицы. Южную Осетию обследование не охватывает.",
    },
    ev(
      "Geostat: Labour Force Survey, methodology",
      "https://geostat.ge/media/80099/geostat_labour_force_survey_en.html",
      ["International Labour Organization (ILO)"],
    ),
  ),
  published(
    "work.labour_force",
    "labour_force_survey",
    "XK",
    KAS,
    {
      en: "Kosovo's agency has run its Labour Force Survey without a break since 2012, by Eurostat's method.",
      ru: "Статистическое агентство Косова с 2012 года непрерывно проводит обследование рабочей силы по методике Евростата.",
    },
    ev(
      "Kosovo Agency of Statistics: Labour Force Survey 2024",
      "https://askapi.rks-gov.net/Custom/da2c388e-d969-4e3f-a67a-c74a6eff81f8.pdf",
      [
        "Since 2012, the LFS has been conducted as a continuous survey",
        "according to the Eurostat methodology",
      ],
    ),
  ),
  published(
    "health.life_expectancy",
    "life_table",
    "GE",
    GEOSTAT,
    {
      en: "Georgia's office publishes life expectancy at birth by sex, and deaths by cause under the international classification. Its figures do not cover South Ossetia.",
      ru: "Статистическая служба Грузии публикует ожидаемую продолжительность жизни при рождении по полу и число умерших по причинам смерти по международной классификации. Южную Осетию её данные не охватывают.",
    },
    ev("Geostat: Deaths", "https://www.geostat.ge/en/modules/categories/320/deaths", [
      "Life expectancy at births by sex",
      "Number of deaths by chapters of ICD-10",
    ]),
  ),
  published(
    "prices.consumer_index",
    "own_index",
    "GE",
    GEOSTAT,
    {
      en: "Georgia's office publishes a consumer price index every month, with the weights of its basket.",
      ru: "Статистическая служба Грузии ежемесячно публикует индекс потребительских цен и веса потребительской корзины.",
    },
    ev(
      "Geostat: Consumer Price Index",
      "https://www.geostat.ge/en/modules/categories/26/cpi-inflation",
      ["Consumer Price Index over the previous month", "Consumer Basket Weights"],
    ),
  ),
  published(
    "economy.real_gdp",
    "price_adjusted",
    "XK",
    KAS,
    {
      en: "Kosovo's agency works out GDP two ways, from production and from spending, at current and at constant prices, every year and every quarter.",
      ru: "Статистическое агентство Косова рассчитывает ВВП двумя методами — производственным и по расходам — в текущих и постоянных ценах, за год и за квартал.",
    },
    ev(
      "Eurostat: National accounts (ESA 2010), reference metadata for Kosovo, compiled by the Kosovo Agency of Statistics",
      "https://ec.europa.eu/eurostat/cache/metadata/EN/na10_esms_xk.htm",
      [
        "Compiling agency: Kosovo Agency of Statistics - KAS",
        "GDP by production and Expenditure approach in current and constant prices in annual and quarterly bases",
      ],
    ),
  ),
  published(
    "income.living_conditions",
    "household_survey",
    "GE",
    GEOSTAT,
    {
      en: "Georgia's office publishes each year the share of the population under the absolute poverty line.",
      ru: "Статистическая служба Грузии ежегодно публикует долю населения за чертой абсолютной бедности.",
    },
    ev(
      "Geostat: Living conditions",
      "https://www.geostat.ge/en/modules/categories/192/living-conditions",
      ["Share of population under absolute poverty line, %"],
    ),
  ),
  published(
    "income.pensions_by_kind",
    "by_reason",
    "GE",
    GEOSTAT,
    {
      en: "Georgia's office counts people paid the pension for age apart (888.5 thousand in 2025) and prints what the other payments, its “social package”, are awarded for: disability, loss of a provider, war veteran status.",
      ru: "Статистическая служба Грузии отдельно считает получателей пенсии по старости (888,5 тысячи в 2025 году) и указывает, за что назначены остальные выплаты, «социальный пакет»: инвалидность, потеря кормильца, статус ветерана войны.",
    },
    ev(
      "Geostat: Indicators of Social Protection (2025), 6 February 2026",
      "https://geostat.ge/media/76698/INDICATORS-OF-SOCIAL-PROTECTION---%282025%29.pdf",
      [
        "the number of persons receiving pension was 888.5 thousand",
        "percent are due to disability",
      ],
      READ_LATER,
    ),
  ),
  published(
    "health.hospital_use",
    "stays_and_occupancy",
    "DE",
    "Federal Statistical Office of Germany (Destatis)",
    {
      en: "Germany's office publishes, for every year, the cases treated in hospitals, the average length of stay and the bed occupancy rate, beside the number of beds.",
      ru: "Федеральное статистическое управление Германии публикует за каждый год число случаев лечения в больницах, среднюю длительность пребывания и долю занятых коек рядом с числом коек.",
    },
    ev(
      "Destatis: Hospitals, hospital beds and movement of patients",
      "https://www.destatis.de/EN/Themes/Society-Environment/Health/Hospitals/Tables/gd-hospitals-years.html",
      ["average length of stay", "bed occupancy rate"],
      READ_LATER,
    ),
  ),
];
