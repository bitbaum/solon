/**
 * Content the checks of a draft or a reform programme read
 * (design: docs/design/2026-12-reform-programme.md, "Checks are content";
 * the engine is src/lib/law/checks).
 *
 * Three lists, each empty for a place until somebody has read a source for
 * it. An empty list is shown as "not checked", never as "nothing found". No
 * line here comes from memory: each names the page it was read on, or the
 * document of this repository that already cites it.
 */
import { bodyPublisher } from "@/lib/config/bodies";
import type { TaskText } from "@/lib/config/services/types";
import { PARLIAMENTRSO, PRESIDENTRUO } from "./index";

export interface ReadSource {
  title: string;
  url: string;
  /** The day the page was read (ISO). */
  readOn: string;
}

/** Something outside a place that can undo what its law decides. */
export interface OutsideDependency {
  key: string;
  /** What it is: a currency arrangement, a treaty, another state's budget aid, a union's regime. */
  kind: "currency" | "treaty" | "aid" | "union";
  /** What the source says, with its figures as printed. */
  text: TaskText;
  sources: readonly ReadSource[];
  /**
   * The words of a draft this bears on, per language of the draft, in the
   * forms of the vocabulary (`budget*` also matches its endings). Without
   * them it bears on every draft for the place.
   */
  touches?: Readonly<Record<string, readonly string[]>>;
}

/** Outside dependencies, by authority key. */
export const OUTSIDE_DEPENDENCIES: Readonly<Record<string, readonly OutsideDependency[]>> = {
  // From the budget document this repository holds (src/lib/config/budgets/documents/south-ossetia.ts):
  // the two revenue lines the law itself names as aid provided by the Russian Federation, and the
  // revenue total its text states. src/lib/config/__tests__/law-reform.test.ts holds the figures
  // here to that document.
  rso: [
    {
      key: "budget-aid",
      kind: "aid",
      text: {
        en: "Its law on the execution of the 2023 State Budget lists two lines of financial aid provided by the Russian Federation: 6,226,347.2 and 1,164,146.6 thousand roubles, of 9,108,338.6 thousand roubles of revenue. That is 81 of every 100 roubles. A body or a duty this programme creates would be paid from a budget that another state provides most of.",
        de: "Sein Gesetz über den Vollzug des Staatshaushalts 2023 führt zwei Posten Finanzhilfe der Russischen Föderation auf: 6 226 347,2 und 1 164 146,6 Tausend Rubel, bei Einnahmen von 9 108 338,6 Tausend Rubel. Das sind 81 von 100 Rubeln. Eine Stelle oder eine Pflicht, die dieses Programm schafft, würde aus einem Haushalt bezahlt, den zum grössten Teil ein anderer Staat stellt.",
        fr: "Sa loi sur l’exécution du budget de l’État pour 2023 comporte deux lignes d’aide financière fournie par la Fédération de Russie : 6 226 347,2 et 1 164 146,6 milliers de roubles, sur 9 108 338,6 milliers de roubles de recettes. Soit 81 roubles sur 100. Un organe ou une obligation créés par ce programme seraient payés par un budget qu’un autre État fournit en majeure partie.",
        it: "La sua legge sull’esecuzione del bilancio dello Stato per il 2023 riporta due voci di aiuto finanziario fornito dalla Federazione Russa: 6 226 347,2 e 1 164 146,6 migliaia di rubli, su 9 108 338,6 migliaia di rubli di entrate. Sono 81 rubli su 100. Un organo o un obbligo creati da questo programma sarebbero pagati da un bilancio che in gran parte fornisce un altro Stato.",
        ru: "В её законе об исполнении Государственного бюджета за 2023 год две строки финансовой помощи, предоставляемой Российской Федерацией: 6 226 347,2 и 1 164 146,6 тыс. рублей при доходах 9 108 338,6 тыс. рублей. Это 81 рубль из каждых 100. Орган или обязанность, которые создаёт эта программа, оплачивались бы из бюджета, большую часть которого даёт другое государство.",
        zh: "其《2023 年国家预算执行法》列有两项由俄罗斯联邦提供的财政援助：6,226,347.2 千卢布和 1,164,146.6 千卢布，而收入总额为 9,108,338.6 千卢布。即每 100 卢布中有 81 卢布。本方案所设立的机构或义务，其经费将来自一份大部分由另一国提供的预算。",
        ja: "2023年国家予算執行法には、ロシア連邦が提供する財政援助が2項目あります。歳入9,108,338.6千ルーブルのうち、6,226,347.2千ルーブルと1,164,146.6千ルーブルです。100ルーブルのうち81ルーブルにあたります。このプログラムが設ける機関や義務の費用は、大部分を他国が出している予算から支払われることになります。",
        ko: "2023년 국가예산 집행법에는 러시아 연방이 제공하는 재정 지원이 두 항목 있습니다. 세입 9,108,338.6천 루블 가운데 6,226,347.2천 루블과 1,164,146.6천 루블입니다. 100루블 가운데 81루블입니다. 이 프로그램이 만드는 기관이나 의무의 비용은 대부분을 다른 나라가 대는 예산에서 지급됩니다.",
      },
      sources: [
        {
          title: bodyPublisher(
            "rso.parliament",
            "Law on the execution of the State Budget for 2023, with Appendix 1",
          ),
          url: "https://parliamentrso.org/node/4876",
          readOn: "2026-11-10",
        },
      ],
    },
  ],
};

/** What stands in the way of any reform in a place more than one authority holds to be its own. */
export interface StandingObstacle {
  key: string;
  text: TaskText;
  sources: readonly ReadSource[];
}

/**
 * Standing obstacles, by authority key, for places the atlas marks as claimed
 * by more than one authority (src/lib/config/places/contested.ts). What each
 * side's law can punish is not repeated here: the check reads it from
 * src/lib/config/places/serving.ts.
 */
export const STANDING_OBSTACLES: Readonly<Record<string, readonly StandingObstacle[]>> = {
  // Both lines restate what this repository already holds with its source: the constitution of
  // the claiming side as quoted in contested.ts, and what the two publishers' sites state about
  // an act's status (src/lib/config/law/index.ts, docs/research/2026-11-south-ossetia-sources.md).
  rso: [
    {
      key: "claimed",
      text: {
        en: "Georgia’s constitution names the former Autonomous Region of South Ossetia as part of Georgia’s territory (Art. 1) and prohibits giving territory up. A reform here is carried where two authorities each hold the place to be their own.",
        de: "Die Verfassung Georgiens nennt die frühere Autonome Region Südossetien als Teil des georgischen Staatsgebiets (Art. 1) und verbietet die Abtretung von Gebiet. Eine Reform wird hier dort vorangebracht, wo zwei Behörden den Ort je als den ihren betrachten.",
        fr: "La constitution de la Géorgie désigne l’ancienne Région autonome d’Ossétie du Sud comme une partie du territoire géorgien (art. 1) et interdit de céder du territoire. Une réforme est menée ici là où deux autorités tiennent chacune le lieu pour le leur.",
        it: "La costituzione della Georgia indica l’ex Regione autonoma dell’Ossezia del Sud come parte del territorio georgiano (art. 1) e vieta di cedere territorio. Una riforma qui è portata avanti dove due autorità considerano ciascuna il luogo come proprio.",
        ru: "Конституция Грузии называет бывшую Юго-Осетинскую автономную область частью территории Грузии (ст. 1) и запрещает отчуждение территории. Реформа здесь проводится там, где две власти считают это место своим.",
        zh: "格鲁吉亚宪法将前南奥塞梯自治州列为格鲁吉亚领土的一部分（第 1 条），并禁止割让领土。在这里推动改革，是在两个当局各自视此地为己有的地方进行。",
        ja: "ジョージア憲法は旧南オセチア自治州をジョージアの領土の一部と定め（第1条）、領土の譲渡を禁じています。ここでの改革は、二つの当局がそれぞれこの地を自らのものとしている場所で進められます。",
        ko: "조지아 헌법은 옛 남오세티야 자치주를 조지아 영토의 일부로 규정하고(제1조) 영토의 양도를 금지합니다. 이곳의 개혁은 두 당국이 저마다 이곳을 자기 것으로 여기는 곳에서 추진됩니다.",
      },
      sources: [
        {
          title:
            "Constitute Project: Georgia's Constitution of 1995 with Amendments through 2018, English translation",
          url: "https://www.constituteproject.org/constitution/Georgia_2018",
          readOn: "2026-11-10",
        },
      ],
    },
    {
      key: "status-not-stated",
      text: {
        en: "Neither site that publishes its law, the Parliament’s or the President’s, says which acts are in force. A change written against an act here is written against the text as published, with no statement that it is the text in force.",
        de: "Keine der beiden Websites, die sein Recht veröffentlichen, die des Parlaments und die des Präsidenten, sagt, welche Erlasse in Kraft sind. Eine Änderung, die hier gegen einen Erlass geschrieben wird, steht gegen den veröffentlichten Text, ohne Angabe, dass er der geltende ist.",
        fr: "Aucun des deux sites qui publient son droit, celui du Parlement et celui du Président, ne dit quels actes sont en vigueur. Une modification rédigée ici contre un acte l’est contre le texte publié, sans indication qu’il s’agit du texte en vigueur.",
        it: "Nessuno dei due siti che pubblicano il suo diritto, quello del Parlamento e quello del Presidente, dice quali atti sono in vigore. Una modifica scritta qui contro un atto è scritta contro il testo pubblicato, senza indicazione che sia il testo in vigore.",
        ru: "Ни один из двух сайтов, публикующих её право, — ни сайт Парламента, ни сайт Президента — не указывает, какие акты действуют. Изменение, написанное здесь к акту, написано к опубликованному тексту без указания, что это действующий текст.",
        zh: "发布其法律的两个网站，即议会网站和总统网站，都没有说明哪些法令现行有效。在这里针对某一法令撰写的修改，针对的是已公布的文本，并无其为现行文本的说明。",
        ja: "その法令を公表している議会と大統領の二つのサイトは、どの法令が施行中かを示していません。ここで法令に対して書かれる改正は、公表された条文に対するものであり、それが現行の条文であるとの表示はありません。",
        ko: "그 법을 게시하는 두 사이트, 곧 의회 사이트와 대통령 사이트는 어느 법령이 시행 중인지 밝히지 않습니다. 이곳에서 어떤 법령에 대해 쓰는 개정은 게시된 조문에 대한 것이며, 그것이 현행 조문이라는 표시는 없습니다.",
      },
      sources: [
        {
          title: bodyPublisher("rso.parliament", "legislation"),
          url: PARLIAMENTRSO.homepage,
          readOn: "2026-11-10",
        },
        {
          title: bodyPublisher("rso.president", "documents"),
          url: PRESIDENTRUO.homepage,
          readOn: "2026-11-10",
        },
      ],
    },
  ],
};

/** Something a draft can invite that a place must have enough of. */
export interface CapacitySignal {
  key: string;
  /** What the draft asks for, as a reader is told. */
  label: TaskText;
  /** The words that show a draft asks for it, per language of the draft, in the vocabulary's forms. */
  words: Readonly<Record<string, readonly string[]>>;
  /**
   * The statistics that say how much of it a place has, most direct first
   * (keys of the Places metrics). None when no held statistic measures it:
   * the check then says it was not checked.
   */
  metrics: readonly string[];
}

/** The same for every place: what is compared is the place's own held figure. */
export const CAPACITY_SIGNALS: readonly CapacitySignal[] = [
  {
    key: "staff",
    label: {
      en: "People to do the work: an authority, an office, inspectors",
      de: "Menschen, die die Arbeit tun: eine Behörde, ein Amt, Aufsicht",
      fr: "Des personnes pour faire le travail : une autorité, un office, des inspecteurs",
      it: "Persone che facciano il lavoro: un’autorità, un ufficio, ispettori",
      ru: "Люди, которые будут выполнять работу: орган, ведомство, инспекторы",
      zh: "做这项工作的人：主管机关、办事机构、检查人员",
      ja: "仕事を担う人：当局、官署、検査官",
      ko: "일을 맡을 사람: 당국, 관청, 감독관",
    },
    words: {
      en: ["authority", "authorities", "supervisory body", "office", "inspector*", "staff"],
      de: ["Behörde*", "Aufsichtsbehörde*", "Amt", "Amtes", "Aufsicht", "Personal"],
      ru: ["орган", "органа", "органом", "органы", "органов", "ведомств*", "инспектор*"],
    },
    metrics: ["work.employed"],
  },
  {
    key: "public-money",
    label: {
      en: "Public money: a budget line, a fund, a subsidy",
      de: "Öffentliches Geld: ein Budgetposten, ein Fonds, eine Subvention",
      fr: "De l’argent public : une ligne budgétaire, un fonds, une subvention",
      it: "Denaro pubblico: una voce di bilancio, un fondo, un sussidio",
      ru: "Государственные деньги: строка бюджета, фонд, субсидия",
      zh: "公共资金：一项预算、一个基金、一项补贴",
      ja: "公金：予算項目、基金、補助金",
      ko: "공공 자금: 예산 항목, 기금, 보조금",
    },
    words: {
      en: ["budget*", "fund", "funds", "subsid*", "grant", "grants"],
      de: ["Budget*", "Haushalt*", "Fonds", "Subvention*", "Beitrag", "Beiträge"],
      ru: ["бюджет*", "фонд", "фонда", "фонды", "субсиди*"],
    },
    metrics: ["economy.government.expenditure", "economy.government.expenditure_rub"],
  },
  {
    key: "courts",
    label: {
      en: "Courts: a way of appeal, judges who hear it",
      de: "Gerichte: ein Rechtsweg, Richterinnen und Richter",
      fr: "Des tribunaux : une voie de recours, des juges",
      it: "Tribunali: una via di ricorso, giudici",
      ru: "Суды: порядок обжалования, судьи",
      zh: "法院：上诉途径与审理的法官",
      ja: "裁判所：不服申立ての道と、それを審理する裁判官",
      ko: "법원: 불복 절차와 이를 심리할 법관",
    },
    words: {
      en: ["court", "courts", "judge", "judges", "appeal*", "tribunal*"],
      de: [
        "Gericht",
        "Gerichte",
        "Gerichten",
        "Gerichts",
        "Gerichtshof*",
        "Richter*",
        "Beschwerde*",
        "Rekurs*",
      ],
      ru: ["суд", "суда", "суде", "судом", "суды", "судов", "судь*", "обжалов*"],
    },
    metrics: [],
  },
  {
    key: "electricity",
    label: {
      en: "Electricity: a new large user of power",
      de: "Strom: ein neuer grosser Verbraucher",
      fr: "De l’électricité : un nouveau gros consommateur",
      it: "Elettricità: un nuovo grande consumatore",
      ru: "Электроэнергия: новый крупный потребитель",
      zh: "电力：新的用电大户",
      ja: "電力：新たな大口の需要",
      ko: "전력: 새로운 대규모 수요",
    },
    words: {
      en: ["electricity", "power supply", "mining", "data centre*", "data center*"],
      de: ["Strom", "Stromversorgung", "Mining", "Rechenzentr*"],
      ru: ["электроэнерги*", "электроснабжени*", "майнинг*", "дата-центр*"],
    },
    metrics: [],
  },
];
