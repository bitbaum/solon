/**
 * The official routes by which a place's law is changed from outside its
 * legislature: who may start one, how many must sign, in what time, before
 * whom, and the provision that says so (design:
 * docs/design/2026-11-amending-the-law.md, "The official route").
 *
 * A route is shipped only with its source and the day it was read. An
 * amendment's page shows the route's bar beside Solon's own count and never
 * adds the two together: support on Solon is not an official signature.
 */
import type { Locale } from "@/i18n/routing";
import type { LetterTemplate } from "@/lib/law/amend/letter";
import { bodySite } from "@/lib/config/bodies";
import type { ActKind } from "./index";
import { CANTON_ROUTES } from "./routes-cantons";
import { EU_ROUTES } from "./routes-eu";
import { MIDDLE_EAST_ROUTES } from "./routes-middle-east";
import { SAUDI_ROUTES } from "./routes-sa";
import { WORLD_ROUTES } from "./routes-world";

export type { OfficialRoute, RouteOpenTo, RouteText, RouteVenue } from "./route-types";
import type { OfficialRoute, RouteText } from "./route-types";

const LV_DE = "Verfassung des Fürstentums Liechtenstein (LR 101)";
const LANDESBUERGER =
  "wahlberechtigten Landesbürgern; Unterschrift und Stimmberechtigung beglaubigt die Gemeindevorstehung des Wohnsitzes";

/** Art. 41 and 42 Gemeindegesetz apply the same way in every commune. */
const COMMUNE_DE: RouteText = {
  name: "Initiative oder Referendum in der Gemeindeversammlung",
  whoMaySign: "Stimmberechtigten der Gemeinde",
  signatureBase: "der Stimmberechtigten der Gemeinde (ein Sechstel)",
  alsoRequired: [
    "Durch begründetes schriftliches Begehren, auf die in Art. 41 beschriebene Weise",
    "Nur für Angelegenheiten, die nach Art. 41 dem Referendum unterstehen: Beschlüsse des Gemeinderates über dem in der Gemeindeordnung festgelegten Höchstbetrag (100 000 bis 300 000 Franken) und immer Voranschlag und Gemeindesteuerzuschlag, Zonenplan und Bauordnung sowie Verkauf und Tausch von Grundstücken",
  ],
  cannotChange:
    "Nicht in Angelegenheiten, in denen die Referendumsfrist ungenutzt abgelaufen ist oder ein Referendum zustande gekommen ist; bei Bauordnungen, Zonenplänen und anderen Gemeinderatsbeschlüssen genereller Natur erst zwei Jahre nach der Beschlussfassung",
  outcome:
    "Die Gemeindeversammlung behandelt die Angelegenheit; bei einem Referendum gegen einen Beschluss des Gemeinderates findet sie binnen vier Monaten nach Einreichung des Begehrens statt (Art. 41 Abs. 5).",
  sourceTitle: "Gemeindegesetz (LR 141.0)",
  provision: "Art. 41 und Art. 42",
};

/** The platform the Riigikogu's own page sends collective addresses to; it serves the councils too. */
const RAHVAALGATUS = { name: "rahvaalgatus.ee", url: "https://rahvaalgatus.ee/" };

/** Estonia's own law: 1,000 residents put a proposal before the Riigikogu. Read at the State Gazette. */
const ESTONIA: OfficialRoute = {
  key: "ee-collective-address",
  authority: "ee",
  name: "Collective address to the Riigikogu",
  appliesTo: ["statute", "regulation"],
  venue: "legislature",
  openTo: "residents",
  online: RAHVAALGATUS,
  whoMaySign:
    "Permanent residents of Estonia aged 16 or over: citizens of Estonia, citizens of the European Union and Switzerland with a permanent right of residence, and other foreigners holding a long-term resident's permit or a permanent right of residence",
  signatures: { count: 1000 },
  alsoRequired: [
    "A proposal on how to change the rules in force or arrange life in society better, with reasons of up to three pages",
    "A contact person, and an electronic list of the people who signed with their personal identification codes; signatures may be digital (§ 7¹)",
    "The same proposal can be made once in two years",
  ],
  cannotChange:
    "A proposal clearly at odds with the basic principles of the Constitution or with Estonia's treaty obligations is turned down (Riigikogu Rules of Procedure, § 152¹⁴)",
  window: null,
  outcome:
    "The Board of the Riigikogu decides within 30 days whether to take it up. The committee must then discuss it within three months, with the contact person invited, and decide within six: it may start a bill, hold a public sitting, pass it to the Government or the body responsible, or turn it down with reasons (§§ 152⁹ to 152¹⁴).",
  source: {
    title:
      "Response to Memoranda and Submission of Collective Addresses Act (Märgukirjale ja selgitustaotlusele vastamise ning kollektiivse pöördumise esitamise seadus)",
    provision: "§ 7¹ to § 7³",
    url: "https://www.riigiteataja.ee/akt/118122024006",
    readOn: "2026-12-24",
  },
  text: {
    de: {
      name: "Kollektive Eingabe an den Riigikogu",
      whoMaySign:
        "ständigen Einwohnern Estlands ab 16 Jahren: Staatsangehörigen Estlands, Staatsangehörigen der Europäischen Union und der Schweiz mit ständigem Aufenthaltsrecht sowie anderen Ausländern mit langfristiger Aufenthaltserlaubnis oder ständigem Aufenthaltsrecht",
      alsoRequired: [
        "Ein Vorschlag, wie geltende Regeln geändert oder das Zusammenleben besser geordnet werden soll, mit einer Begründung von höchstens drei Seiten",
        "Eine Kontaktperson und eine elektronische Liste der Unterzeichnenden mit ihren Personenkennzahlen; die Unterschriften dürfen digital sein (§ 7¹)",
        "Derselbe Vorschlag kann einmal in zwei Jahren eingereicht werden",
      ],
      cannotChange:
        "Ein Vorschlag, der den Grundprinzipien der Verfassung oder den völkerrechtlichen Verpflichtungen Estlands offensichtlich widerspricht, wird abgelehnt (Geschäftsordnung des Riigikogu, § 152¹⁴)",
      outcome:
        "Das Präsidium des Riigikogu entscheidet innert 30 Tagen, ob es darauf eintritt. Danach muss die Kommission den Vorschlag innert drei Monaten beraten, wozu sie die Kontaktperson einlädt, und innert sechs Monaten entscheiden: Sie kann einen Gesetzesentwurf einleiten, öffentlich tagen, ihn an die Regierung oder die zuständige Stelle weiterleiten oder ihn mit Begründung ablehnen (§§ 152⁹ bis 152¹⁴).",
      sourceTitle:
        "Gesetz über die Beantwortung von Eingaben und die Einreichung kollektiver Eingaben (Märgukirjale ja selgitustaotlusele vastamise ning kollektiivse pöördumise esitamise seadus)",
      provision: "§ 7¹ bis § 7³",
    },
    ru: {
      name: "Коллективное обращение в Рийгикогу",
      whoMaySign:
        "постоянные жители Эстонии не моложе 16 лет: граждане Эстонии, граждане Европейского союза и Швейцарии с постоянным правом на жительство и другие иностранцы с видом на жительство долговременного жителя или постоянным правом на жительство",
      alsoRequired: [
        "Предложение о том, как изменить действующие правила или лучше устроить жизнь общества, с обоснованием не более чем на трёх страницах",
        "Контактное лицо и электронный список подписавших с личными кодами; подписи могут быть цифровыми (§ 7¹)",
        "Одно и то же предложение можно подать один раз в два года",
      ],
      cannotChange:
        "Предложение, явно противоречащее основным принципам Конституции или международным обязательствам Эстонии, отклоняется (Закон о регламенте и внутреннем распорядке Рийгикогу, § 152¹⁴)",
      outcome:
        "Правление Рийгикогу в течение 30 дней решает, принять ли обращение в производство. Комиссия обязана обсудить его в течение трёх месяцев, пригласив контактное лицо, и принять решение в течение шести: она может инициировать законопроект, провести открытое заседание, передать предложение правительству или компетентному органу либо отклонить его с обоснованием (§§ 152⁹–152¹⁴).",
      sourceTitle:
        "Закон об ответах на обращения и о подаче коллективных обращений (Märgukirjale ja selgitustaotlusele vastamise ning kollektiivse pöördumise esitamise seadus)",
      provision: "§ 7¹–§ 7³",
    },
  },
};

/** Liechtenstein: a petition reaches the Landtag through one of its members (LV Art. 42). */
const LI_PETITION: OfficialRoute = {
  key: "li-petition",
  authority: "li",
  name: "Petition to the Landtag",
  appliesTo: ["constitution", "statute", "ordinance"],
  venue: "legislature",
  openTo: "everyone",
  whoMaySign:
    "Individuals affected in their rights or interests, and also communes and corporations",
  signatures: null,
  startedBy: ["legislature"],
  alsoRequired: ["A member of the Landtag brings it before the Landtag: ask one to do so"],
  window: null,
  outcome:
    "The member puts your request before the Landtag. The Constitution guarantees the right to petition; it sets no deadline for an answer.",
  source: {
    title: "Constitution of the Principality of Liechtenstein (LR 101)",
    provision: "Art. 42",
    url: "https://www.gesetze.li/konso/html/1921015000",
    readOn: "2026-12-24",
  },
  letter: {
    kind: "petition",
    lang: "de",
    addressees: [
      {
        key: "landtag",
        lines: [
          "Landtag des Fürstentums Liechtenstein",
          "Parlamentsdienst",
          "Peter-Kaiser-Platz 3",
          "Postfach 684",
          "9490 Vaduz",
        ],
        source: { url: bodySite("li.landtag"), readOn: "2026-12-24" },
      },
    ],
    opening:
      "Gestützt auf Art. 42 der Landesverfassung reiche ich folgende Petition an den Landtag ein. Sie ersucht den Landtag, {act} wie folgt zu ändern.",
    request:
      "Ich ersuche ein Mitglied des Landtages, diese Petition gemäss Art. 42 der Landesverfassung im Landtag vorzubringen, und bitte den Parlamentsdienst, sie den Abgeordneten zur Kenntnis zu bringen.",
  },
  text: {
    de: {
      name: "Petition an den Landtag",
      whoMaySign:
        "Einzelnen, die in ihren Rechten oder Interessen betroffen sind, sowie Gemeinden und Korporationen",
      alsoRequired: [
        "Ein Mitglied des Landtages bringt sie im Landtag vor: Bitten Sie eines darum",
      ],
      outcome:
        "Das Mitglied bringt Ihr Anliegen im Landtag vor. Die Verfassung gewährleistet das Petitionsrecht; eine Frist für die Antwort setzt sie nicht.",
      sourceTitle: LV_DE,
      provision: "Art. 42",
    },
  },
};

/** Vladikavkaz: its charter gives an initiative group of voters the right to submit a draft act. */
const VLADIKAVKAZ: OfficialRoute = {
  key: "ru-se-vladikavkaz-initiative",
  authority: "ru-se-vladikavkaz",
  name: "Citizens' law-making initiative to the city",
  appliesTo: ["communal_act", "regulation"],
  venue: "legislature",
  openTo: "voters",
  whoMaySign: "An initiative group of citizens entitled to vote in the city",
  signatures: null,
  barSetElsewhere: true,
  alsoRequired: [
    "The city's Assembly of Representatives sets how large the group must be; it may not ask for more than 3 percent of the city's voters",
    "The group submits a finished draft of the act, on a matter of local importance",
  ],
  window: null,
  outcome:
    "The city body competent to adopt the act must consider the draft within three months of its submission and give the group a written decision with reasons.",
  source: {
    title: "Charter of the city of Vladikavkaz",
    provision: "Art. 18",
    url: "https://vladikavkaz-osetia.ru/city/ustav.php",
    readOn: "2026-12-24",
  },
  quote: {
    text: "A draft […] submitted by citizens' initiative must be considered […] within three months of its submission.",
    original:
      "Проект муниципального правового акта, внесенный в порядке реализации правотворческой инициативы граждан, подлежит обязательному рассмотрению […] в течение трех месяцев со дня его внесения.",
  },
  text: {
    ru: {
      name: "Правотворческая инициатива граждан",
      whoMaySign: "Инициативная группа граждан, обладающих избирательным правом",
      alsoRequired: [
        "Минимальную численность группы устанавливает Собрание представителей; она не может превышать 3 процентов от числа жителей города, обладающих избирательным правом",
        "Группа вносит готовый проект правового акта по вопросу местного значения",
      ],
      outcome:
        "Орган, к компетенции которого относится принятие акта, обязан рассмотреть проект в течение трёх месяцев со дня внесения и письменно сообщить группе мотивированное решение.",
      sourceTitle: "Устав города Владикавказ",
      provision: "Статья 18",
    },
  },
};

/** KOKS § 32 applies the same way in every Estonian municipality; read at the State Gazette. */
const ESTONIAN_CITIES: readonly OfficialRoute[] = ["ee0784", "ee0511"].map(
  (authority): OfficialRoute => ({
    key: `${authority}-initiative`,
    authority,
    name: "Residents' initiative to the city",
    appliesTo: ["regulation"],
    venue: "legislature",
    openTo: "residents",
    online: RAHVAALGATUS,
    whoMaySign:
      "Residents of the city aged 16 or over: citizens of Estonia or of the European Union, and other foreigners holding a long-term resident's permit or a permanent right of residence",
    signatures: { percent: 1, of: "the city's residents, and never fewer than five people" },
    alsoRequired: [
      "In writing to the city government, with reasons, naming who represents the initiators",
      "With a list of the residents who signed and their personal identification codes",
      "The address in the population register must be in the city",
    ],
    window: null,
    outcome:
      "It is taken up within three months, which may be extended by up to three more for good reason. What is for the council to decide, the government passes on within one month with its opinion. The representative may take part in the discussion, and a rejection must give reasons.",
    source: {
      title: "Local Government Organisation Act (Kohaliku omavalitsuse korralduse seadus)",
      provision: "§ 32",
      url: "https://www.riigiteataja.ee/akt/130062026062#para32",
      readOn: "2026-12-24",
    },
    text: {
      de: {
        name: "Initiative der Einwohner an die Stadt",
        whoMaySign:
          "Einwohnern der Stadt ab 16 Jahren: Staatsangehörigen Estlands oder der Europäischen Union sowie anderen Ausländern mit langfristiger Aufenthaltserlaubnis oder ständigem Aufenthaltsrecht",
        signatureBase: "den Einwohnern der Stadt, nie weniger als fünf Personen",
        alsoRequired: [
          "Schriftlich und begründet an die Stadtregierung, mit Angabe, wer die Initianten vertritt",
          "Mit einer Liste der Unterzeichnenden und ihren Personenkennzahlen",
          "Die Adresse im Bevölkerungsregister muss in der Stadt liegen",
        ],
        outcome:
          "Sie wird innert drei Monaten behandelt; die Frist kann aus wichtigem Grund um bis zu drei Monate verlängert werden. Was der Rat entscheidet, leitet die Stadtregierung innert einem Monat mit ihrer Stellungnahme weiter. Die Vertretung darf an der Beratung teilnehmen, eine Ablehnung muss begründet werden.",
        sourceTitle:
          "Gesetz über die Organisation der Gemeinden (Kohaliku omavalitsuse korralduse seadus)",
        provision: "§ 32",
      },
      ru: {
        name: "Народная инициатива жителей города",
        whoMaySign:
          "жители города не моложе 16 лет: граждане Эстонии или Европейского союза и другие иностранцы с видом на жительство долговременного жителя или постоянным правом на жительство",
        signatureBase: "жителей города, но не менее пяти человек",
        alsoRequired: [
          "Письменно в городскую управу, с обоснованием и указанием представителя инициаторов",
          "Со списком подписавших жителей и их личными кодами",
          "Адрес в регистре народонаселения должен находиться в этом городе",
        ],
        outcome:
          "Инициатива рассматривается в течение трёх месяцев; срок может быть продлён по уважительной причине не более чем на три месяца. Вопрос, относящийся к компетенции собрания, управа передаёт ему в течение одного месяца со своим мнением. Представитель вправе участвовать в обсуждении, а отказ должен быть обоснован.",
        sourceTitle:
          "Закон об организации местного самоуправления (Kohaliku omavalitsuse korralduse seadus)",
        provision: "§ 32",
      },
    },
  }),
);

/** The City of Zürich (BFS 261), read 2026-11-24. */
const ZH_READ = "2026-11-24";
const ZH_GO_URL =
  "https://www.stadt-zuerich.ch/dam/web/de/politik-verwaltung/politik-recht/amtliche-sammlung/101/100/101.100-gemeindeordnung-2025.11-v31.pdf";
const ZH_GO_EN = "Gemeindeordnung der Stadt Zürich (AS 101.100)";
const ZH_GEMEINDERAT: LetterTemplate["addressees"][number] = {
  key: "gemeinderat",
  lines: [
    "Gemeinderat der Stadt Zürich",
    "Geschäftsleitung",
    "Parlamentsdienste",
    "Stadthausquai 17",
    "Postfach",
    "8022 Zürich",
  ],
  source: {
    url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/behoerden-und-organe/gemeinderat.html",
    readOn: ZH_READ,
  },
};
const ZH_STADTRAT: LetterTemplate["addressees"][number] = {
  key: "stadtrat",
  lines: ["Stadtrat von Zürich", "Stadtkanzlei", "Stadthaus", "Stadthausquai 17", "8001 Zürich"],
  source: {
    url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/skz.html",
    readOn: ZH_READ,
  },
};
/** Kinds of act the city's collection holds; an initiative is further limited by GO Art. 31. */
const ZH_KINDS: readonly ActKind[] = ["constitution", "ordinance", "decree", "regulation", "other"];

const ZURICH_CITY: readonly OfficialRoute[] = [
  {
    key: "bfs261-petition",
    authority: "bfs261",
    name: "Petition to the Gemeinderat or the Stadtrat",
    appliesTo: ZH_KINDS,
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "Every person capable of judgement, also without the right to vote in the City of Zürich",
    signatures: null,
    alsoRequired: [
      "Handed directly to the authority responsible (city of Zürich, political rights page)",
      "A petition to the Gemeinderat is answered by its Geschäftsleitung or passed to the committee or office responsible (GeschO GR, AS 171.100, Art. 22 lit. a)",
    ],
    window: null,
    outcome:
      "The authority must examine the petition and respond within six months (Art. 16 KV); nobody may be put at a disadvantage for it (Art. 33 BV).",
    source: {
      title: "Verfassung des Kantons Zürich (LS 101)",
      provision: "Art. 16; Art. 33 BV",
      url: "https://www.zh.ch/de/politik-staat/gesetze-beschluesse/gesetzessammlung/zhlex-ls/erlass-101-2005_02_27-2006_01_01-129.html",
      readOn: ZH_READ,
    },
    letter: {
      kind: "petition",
      lang: "de",
      addressees: [ZH_GEMEINDERAT, ZH_STADTRAT],
      opening:
        "Gestützt auf Art. 33 der Bundesverfassung und Art. 16 der Verfassung des Kantons Zürich reiche ich folgende Petition ein. Sie ersucht Sie, {act} wie folgt zu ändern.",
      request:
        "Ich bitte Sie, die Petition zu prüfen und innert sechs Monaten dazu Stellung zu nehmen (Art. 16 KV).",
    },
    text: {
      de: {
        name: "Petition an den Gemeinderat oder den Stadtrat",
        whoMaySign:
          "jeder urteilsfähigen Person, auch ohne Stimm- und Wahlrecht in der Stadt Zürich",
        alsoRequired: [
          "Direkt bei der zuständigen Behörde einzureichen (Stadt Zürich, Politische Rechte)",
          "Petitionen an den Gemeinderat beantwortet die Geschäftsleitung oder leitet sie an die zuständige Kommission oder Amtsstelle weiter (GeschO GR, AS 171.100, Art. 22 lit. a)",
        ],
        outcome:
          "Die Behörde muss die Petition prüfen und innert sechs Monaten dazu Stellung nehmen (Art. 16 KV); niemandem dürfen daraus Nachteile erwachsen (Art. 33 BV).",
        sourceTitle: "Verfassung des Kantons Zürich (LS 101)",
        provision: "Art. 16; Art. 33 BV",
      },
    },
  },
  {
    key: "bfs261-single-initiative",
    authority: "bfs261",
    name: "Einzelinitiative (individual initiative)",
    appliesTo: ZH_KINDS,
    venue: "legislature",
    openTo: "voters",
    whoMaySign:
      "One or more persons entitled to vote in the City of Zürich: Swiss citizens living there, aged 18 or over (Art. 22 KV)",
    signatures: null,
    alsoRequired: [
      "Filed with the Geschäftsleitung of the Gemeinderat (GO Art. 33)",
      "It goes further only if 42 members of the Gemeinderat support it provisionally (GO Art. 32 para. 3); the Gemeinderat decides on that within six months (GPR § 139 para. 2, applied by § 155)",
    ],
    cannotChange:
      "Only matters subject to the obligatory or optional referendum (GO Art. 31; GPR § 147 para. 2)",
    window: null,
    outcome:
      "Supported provisionally, it goes to the Stadtrat, which must present its report and proposal within 18 months; otherwise it is closed (GPR §§ 139, 139a, applied by § 155).",
    source: {
      title: ZH_GO_EN,
      provision: "Art. 31-33",
      url: ZH_GO_URL,
      readOn: ZH_READ,
    },
    letter: {
      kind: "single_initiative",
      lang: "de",
      addressees: [ZH_GEMEINDERAT],
      opening:
        "Gestützt auf Art. 31 bis 33 der Gemeindeordnung der Stadt Zürich reiche ich folgende Einzelinitiative ein. Sie verlangt, {act} wie folgt zu ändern.",
      request:
        "Ich ersuche die Geschäftsleitung, das Zustandekommen der Einzelinitiative festzustellen (Art. 22 lit. b GeschO GR), und den Gemeinderat, über ihre vorläufige Unterstützung zu entscheiden (Art. 32 Abs. 3 GO).",
      declaration: "Ich bestätige, dass ich in der Stadt Zürich stimmberechtigt bin.",
    },
    text: {
      de: {
        name: "Einzelinitiative",
        whoMaySign:
          "einer oder mehreren Stimmberechtigten der Stadt Zürich: Schweizerinnen und Schweizern, die dort wohnen und das 18. Lebensjahr zurückgelegt haben (Art. 22 KV)",
        alsoRequired: [
          "Bei der Geschäftsleitung des Gemeinderats einzureichen (Art. 33 GO)",
          "Sie geht nur weiter, wenn 42 Mitglieder des Gemeinderats sie vorläufig unterstützen (Art. 32 Abs. 3 GO); darüber entscheidet der Gemeinderat innert sechs Monaten (§ 139 Abs. 2 GPR, anwendbar nach § 155)",
        ],
        cannotChange:
          "Nur Gegenstände, die dem obligatorischen oder fakultativen Referendum unterstehen (Art. 31 GO; § 147 Abs. 2 GPR)",
        outcome:
          "Vorläufig unterstützt geht sie an den Stadtrat, der innert 18 Monaten Bericht und Antrag vorlegen muss; sonst ist sie erledigt (§§ 139, 139a GPR, anwendbar nach § 155).",
        sourceTitle: "Gemeindeordnung der Stadt Zürich (AS 101.100)",
        provision: "Art. 31-33",
      },
    },
  },
  {
    key: "bfs261-popular-initiative",
    authority: "bfs261",
    name: "Volksinitiative (popular initiative)",
    appliesTo: ZH_KINDS,
    venue: "voters",
    openTo: "voters",
    whoMaySign: "persons entitled to vote in the City of Zürich",
    signatures: { count: 3_000 },
    alsoRequired: [
      "Before collecting, the committee hands the signature list to the city's Rechtskonsulent for preliminary review, done within one month (city of Zürich, preliminary review page)",
      "The six months run from the publication of the initiative's title in the official gazette (GPR § 125, applied by § 155; Art. 27 KV)",
      "The request and the signatures go to the Stadtrat (GO Art. 33); the Stadtkanzlei receives them (city of Zürich, political rights page)",
      "With fewer than 3,000 valid signatures it is treated as an Einzelinitiative (GO Art. 32 para. 4)",
    ],
    cannotChange:
      "Only matters subject to the obligatory or optional referendum (GO Art. 31; GPR § 147 para. 2)",
    window: { months: 6 },
    outcome:
      "The Stadtrat has the signatures checked and states within three months whether the initiative has come about (GPR § 127 paras. 3-4, applied by § 155); the Gemeinderat then deals with it (GO Art. 57 lit. c).",
    source: {
      title: ZH_GO_EN,
      provision: "Art. 31-33; Art. 27 KV",
      url: ZH_GO_URL,
      readOn: ZH_READ,
    },
    text: {
      de: {
        name: "Volksinitiative",
        whoMaySign: "Stimmberechtigten der Stadt Zürich",
        alsoRequired: [
          "Vor der Sammlung reicht das Komitee die Unterschriftenliste dem Rechtskonsulenten der Stadt zur Vorprüfung ein; sie erfolgt innerhalb eines Monats (Stadt Zürich, Vorprüfung Volksinitiativen)",
          "Die sechs Monate laufen ab der Veröffentlichung des Titels im Amtsblatt (§ 125 GPR, anwendbar nach § 155; Art. 27 KV)",
          "Begehren und Unterschriften gehen an den Stadtrat (Art. 33 GO); entgegen nimmt sie die Stadtkanzlei (Stadt Zürich, Politische Rechte)",
          "Mit weniger als 3000 gültigen Unterschriften wird das Begehren als Einzelinitiative behandelt (Art. 32 Abs. 4 GO)",
        ],
        cannotChange:
          "Nur Gegenstände, die dem obligatorischen oder fakultativen Referendum unterstehen (Art. 31 GO; § 147 Abs. 2 GPR)",
        outcome:
          "Der Stadtrat lässt die Unterschriften prüfen und stellt innert drei Monaten fest, ob die Initiative zustande gekommen ist (§ 127 Abs. 3-4 GPR, anwendbar nach § 155); danach behandelt sie der Gemeinderat (Art. 57 lit. c GO).",
        sourceTitle: "Gemeindeordnung der Stadt Zürich (AS 101.100)",
        provision: "Art. 31-33; Art. 27 KV",
      },
    },
  },
  {
    key: "bfs261-motion",
    authority: "bfs261",
    name: "Motion or postulate in the Gemeinderat",
    appliesTo: ZH_KINDS,
    venue: "legislature",
    openTo: "members",
    whoMaySign: "Any member of the Gemeinderat",
    signatures: null,
    alsoRequired: [
      "A motion obliges the Stadtrat to present a draft that enacts, changes or repeals a decision within the competence of the commune or the Gemeinderat (GeschO GR Art. 126)",
      "A postulate asks the Stadtrat to examine whether to take a measure or a decision (GeschO GR Art. 132)",
    ],
    window: null,
    outcome:
      "A motion the Gemeinderat refers to the Stadtrat must come back as a proposal within 24 months (GeschO GR Art. 130 para. 1); for a postulate the Stadtrat says within three months whether it accepts it (GeschO GR Art. 133 para. 2).",
    source: {
      title: ZH_GO_EN,
      provision: "Art. 51",
      url: ZH_GO_URL,
      readOn: ZH_READ,
    },
    text: {
      de: {
        name: "Motion oder Postulat im Gemeinderat",
        whoMaySign: "jedem Mitglied des Gemeinderats",
        alsoRequired: [
          "Eine Motion verpflichtet den Stadtrat, einen Entwurf für den Erlass, die Änderung oder die Aufhebung eines Beschlusses vorzulegen, der in die Zuständigkeit der Gemeinde oder des Gemeinderats fällt (Art. 126 GeschO GR)",
          "Ein Postulat fordert den Stadtrat auf zu prüfen, ob eine Massnahme zu treffen oder ein Beschluss zu fassen sei (Art. 132 GeschO GR)",
        ],
        outcome:
          "Eine an den Stadtrat überwiesene Motion muss innert 24 Monaten als Vorlage zurückkommen (Art. 130 Abs. 1 GeschO GR); bei einem Postulat gibt der Stadtrat innert drei Monaten bekannt, ob er es entgegennimmt (Art. 133 Abs. 2 GeschO GR).",
        sourceTitle: "Gemeindeordnung der Stadt Zürich (AS 101.100)",
        provision: "Art. 51",
      },
    },
  },
  {
    key: "bfs261-fine",
    authority: "bfs261",
    name: "Contest your own fine",
    appliesTo: ["ordinance", "regulation", "decree"],
    venue: "authorities",
    purpose: "case",
    openTo: "person_concerned",
    whoMaySign: "The person fined, or the vehicle's holder for a parked car",
    signatures: null,
    alsoRequired: [
      "Before paying: an objection (Einwand) with reasons to the Stadtpolizei within the 30 days given to pay, online, at the counter of the Zentralstelle für Verkehrs- und Ordnungsbussen (Bahnhofquai 5, 8001 Zürich) or by post (Stadtpolizei Zürich, Bussenportal)",
      "A fine on a parked car goes to the vehicle's holder; unpaid within 30 days, the ordinary criminal procedure follows (OBG Art. 7 paras. 2-3)",
      "Against the Strafbefehl that follows: an Einsprache in writing within 10 days of receiving it, by post with your own signature, to the Stadtrichteramt, Eggbühlstrasse 23, Postfach, 8050 Zürich; you need not give reasons (StPO Art. 354, 357; Stadtrichteramt Zürich)",
      "The ordinary procedure at the Stadtrichteramt carries costs (Stadtrichteramt Zürich)",
    ],
    window: null,
    outcome:
      "The Stadtpolizei examines an objection and tells you the result. Without a valid Einsprache, a Strafbefehl becomes a final judgment (StPO Art. 354 para. 3).",
    source: {
      title: "Swiss Criminal Procedure Code (SR 312.0)",
      provision: "Art. 354 and 357",
      url: "https://www.fedlex.admin.ch/eli/cc/2010/267/de#art_354",
      readOn: ZH_READ,
    },
    text: {
      de: {
        name: "Gegen die eigene Busse vorgehen",
        whoMaySign:
          "der gebüssten Person, bei einem parkierten Fahrzeug der Halterin oder dem Halter",
        alsoRequired: [
          "Vor dem Bezahlen: ein begründeter Einwand bei der Stadtpolizei innerhalb der Zahlungsfrist von 30 Tagen, online, am Schalter der Zentralstelle für Verkehrs- und Ordnungsbussen (Bahnhofquai 5, 8001 Zürich) oder per Post (Stadtpolizei Zürich, Bussenportal)",
          "Eine Busse an einem parkierten Fahrzeug geht an die Halterin oder den Halter; wird sie nicht innert 30 Tagen bezahlt, folgt das ordentliche Strafverfahren (Art. 7 Abs. 2-3 OBG)",
          "Gegen den folgenden Strafbefehl: Einsprache schriftlich innert 10 Tagen ab Erhalt, per Post mit eigener Unterschrift, beim Stadtrichteramt, Eggbühlstrasse 23, Postfach, 8050 Zürich; eine Begründung ist nicht nötig (Art. 354, 357 StPO; Stadtrichteramt Zürich)",
          "Das ordentliche Strafverfahren beim Stadtrichteramt ist kostenpflichtig (Stadtrichteramt Zürich)",
        ],
        outcome:
          "Die Stadtpolizei prüft einen Einwand und teilt das Ergebnis mit. Ohne gültige Einsprache wird ein Strafbefehl zum rechtskräftigen Urteil (Art. 354 Abs. 3 StPO).",
        sourceTitle: "Schweizerische Strafprozessordnung (SR 312.0)",
        provision: "Art. 354 und 357",
      },
    },
  },
];

export const OFFICIAL_ROUTES: readonly OfficialRoute[] = [
  ...ZURICH_CITY,
  ...CANTON_ROUTES,
  {
    key: "ch-popular-initiative",
    authority: "ch",
    name: "Federal popular initiative",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "Swiss citizens eligible to vote",
    signatures: { count: 100_000 },
    window: { months: 18 },
    outcome:
      "A partial revision of the Federal Constitution is put to the vote of the People and the Cantons.",
    source: {
      title: "Federal Constitution of the Swiss Confederation (SR 101)",
      provision: "Art. 139",
      url: "https://www.fedlex.admin.ch/eli/cc/1999/404/en#art_139",
      readOn: "2026-11-06",
    },
  },
  {
    key: "ch-petition",
    authority: "ch",
    name: "Petition to the federal authorities",
    appliesTo: ["constitution", "statute", "ordinance", "decree", "regulation", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "Every person",
    signatures: null,
    window: null,
    outcome: "The authorities must take note of the petition; nobody may be disadvantaged for it.",
    source: {
      title: "Federal Constitution of the Swiss Confederation (SR 101)",
      provision: "Art. 33",
      url: "https://www.fedlex.admin.ch/eli/cc/1999/404/en#art_33",
      readOn: "2026-11-06",
    },
    letter: {
      kind: "petition",
      lang: "de",
      addressees: [
        {
          key: "bundesversammlung",
          lines: ["Bundesversammlung", "Parlamentsdienste", "Parlamentsgebäude", "3003 Bern"],
          source: {
            url: "https://www.parlament.ch/de/services/kontakt",
            readOn: "2026-12-24",
          },
        },
      ],
      opening:
        "Gestützt auf Art. 33 der Bundesverfassung reiche ich folgende Petition ein. Sie ersucht Sie, {act} wie folgt zu ändern.",
      request:
        "Ich bitte Sie, von der Petition Kenntnis zu nehmen und mir mitzuteilen, was Sie dazu beschliessen.",
    },
    text: {
      de: {
        name: "Petition an die Bundesbehörden",
        whoMaySign: "jeder Person",
        outcome:
          "Die Behörden haben von der Petition Kenntnis zu nehmen; niemandem dürfen daraus Nachteile erwachsen.",
        sourceTitle: "Bundesverfassung der Schweizerischen Eidgenossenschaft (SR 101)",
        provision: "Art. 33",
      },
    },
  },
  {
    key: "us-wy-initiative",
    authority: "us-wy",
    name: "Citizen initiative",
    appliesTo: ["statute"],
    venue: "voters",
    whoMaySign: "qualified voters",
    signatures: { percent: 15, of: "those who voted in the preceding general election" },
    alsoRequired: [
      "An application signed by at least 100 qualified voters as sponsors, certified by the Secretary of State before the petition circulates",
      "Signatures from 15% of the voters in at least two-thirds of the counties, as counted in each county's preceding general election",
    ],
    cannotChange:
      "The initiative cannot dedicate revenues, make or repeal appropriations, create courts or set their jurisdiction or rules, enact local or special legislation, or enact what the Constitution forbids the legislature to enact.",
    window: null,
    outcome:
      "The measure goes on the ballot of the first statewide election held more than 120 days after the next legislative session adjourns; it is enacted if more than half of those voting in that general election vote for it.",
    source: {
      title: "Constitution of the State of Wyoming",
      provision: "Article 3, Section 52",
      url: "https://wyoleg.gov/statutes/compress/Title97.pdf",
      readOn: "2026-11-06",
    },
  },
  {
    key: "li-law-initiative",
    authority: "li",
    name: "Popular initiative for a law",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign:
      "Voting citizens of Liechtenstein (Landesbürger), each signature certified by the signer's commune",
    signatures: { count: 1_000 },
    alsoRequired: [
      "Or three communes, by matching resolutions of their municipal assemblies, instead of the signatures",
      "A proposal that would burden the State with a new or lasting expense must come with a proposal to cover it",
      "Registered first with the Government (Anmeldung), which has it announced officially; the six weeks for the signatures run from that announcement (Volksrechtegesetz, LR 161, Art. 70 paras. 1 b, 2)",
      "The Government checks it against the Constitution and the treaties; the Landtag takes it up at its next sitting and may declare it void, which can be appealed to the State Court (Volksrechtegesetz Art. 70b)",
    ],
    cannotChange:
      "After a vote has rejected a request on the same subject, a new one is allowed only after two years (Volksrechtegesetz Art. 70 para. 3)",
    window: { days: 42 },
    outcome:
      "The Landtag must take the proposal up at its next sitting (Art. 64 para. 2). A drafted initiative the Landtag does not accept goes to a popular vote (Volksrechtegesetz, LR 161, Art. 82).",
    source: {
      title: "Constitution of the Principality of Liechtenstein (LR 101)",
      provision: "Art. 64 paras. 1-3; Volksrechtegesetz Art. 70, 70b",
      url: "https://www.gesetze.li/konso/html/1921015000",
      readOn: "2026-10-23",
    },
    text: {
      de: {
        name: "Volksinitiative auf Erlassung, Abänderung oder Aufhebung eines Gesetzes",
        whoMaySign: LANDESBUERGER,
        alsoRequired: [
          "Oder wenigstens drei Gemeinden in Form übereinstimmender Gemeindeversammlungsbeschlüsse, anstelle der Unterschriften",
          "Ein Begehren, aus dessen Durchführung dem Land eine einmalige, im Finanzgesetz nicht vorgesehene oder eine länger andauernde Belastung erwächst, muss mit einem Bedeckungsvorschlag versehen sein",
          "Zuerst bei der Regierung anzumelden; sie lässt es amtlich kundmachen, und die sechs Wochen für die Unterschriften laufen ab dieser Kundmachung (Volksrechtegesetz, LR 161, Art. 70 Abs. 1 Bst. b und Abs. 2)",
          "Die Regierung prüft das Begehren auf Übereinstimmung mit der Verfassung und den Staatsverträgen; der Landtag zieht es in seiner nächsten Sitzung in Behandlung und kann es für nichtig erklären, wogegen Beschwerde an den Staatsgerichtshof zulässig ist (Volksrechtegesetz Art. 70b)",
        ],
        cannotChange:
          "Wurde ein Begehren über denselben Gegenstand in einer Volksabstimmung verworfen, so ist ein neues erst nach Ablauf von zwei Jahren zulässig (Volksrechtegesetz Art. 70 Abs. 3)",
        outcome:
          "Der Landtag hat das Begehren in der darauffolgenden Sitzung in Verhandlung zu ziehen (Art. 64 Abs. 2). Stimmt er einem ausgearbeiteten Initiativentwurf nicht zu, beauftragt er die Regierung mit der Anordnung einer Volksabstimmung (Volksrechtegesetz, LR 161, Art. 82).",
        sourceTitle: LV_DE,
        provision: "Art. 64 Abs. 1-3; Volksrechtegesetz Art. 70, 70b",
      },
    },
  },
  {
    key: "li-constitution-initiative",
    authority: "li",
    name: "Popular initiative for the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign:
      "Voting citizens of Liechtenstein (Landesbürger), each signature certified by the signer's commune",
    signatures: { count: 1_500 },
    alsoRequired: [
      "Or four communes, by matching resolutions of their municipal assemblies, instead of the signatures",
      "Registered first with the Government (Anmeldung), which has it announced officially; the six weeks for the signatures run from that announcement (Volksrechtegesetz, LR 161, Art. 70 paras. 1 b, 2)",
      "The Government checks it against the Constitution and the treaties; the Landtag takes it up at its next sitting and may declare it void, which can be appealed to the State Court (Volksrechtegesetz Art. 70b)",
    ],
    cannotChange:
      "After a vote has rejected a request on the same subject, a new one is allowed only after two years (Volksrechtegesetz Art. 70 para. 3)",
    window: { days: 42 },
    outcome:
      "The Landtag must take the proposal up at its next sitting (Art. 64 para. 2, by para. 4).",
    source: {
      title: "Constitution of the Principality of Liechtenstein (LR 101)",
      provision: "Art. 64 para. 4; Volksrechtegesetz Art. 70, 70b",
      url: "https://www.gesetze.li/konso/html/1921015000",
      readOn: "2026-10-23",
    },
    text: {
      de: {
        name: "Volksinitiative auf Abänderung der Verfassung",
        whoMaySign: LANDESBUERGER,
        alsoRequired: [
          "Oder wenigstens vier Gemeinden in Form übereinstimmender Gemeindeversammlungsbeschlüsse, anstelle der Unterschriften",
          "Zuerst bei der Regierung anzumelden; sie lässt es amtlich kundmachen, und die sechs Wochen für die Unterschriften laufen ab dieser Kundmachung (Volksrechtegesetz, LR 161, Art. 70 Abs. 1 Bst. b und Abs. 2)",
          "Die Regierung prüft das Begehren auf Übereinstimmung mit der Verfassung und den Staatsverträgen; der Landtag zieht es in seiner nächsten Sitzung in Behandlung und kann es für nichtig erklären, wogegen Beschwerde an den Staatsgerichtshof zulässig ist (Volksrechtegesetz Art. 70b)",
        ],
        cannotChange:
          "Wurde ein Begehren über denselben Gegenstand in einer Volksabstimmung verworfen, so ist ein neues erst nach Ablauf von zwei Jahren zulässig (Volksrechtegesetz Art. 70 Abs. 3)",
        outcome:
          "Der Landtag hat das Begehren in der darauffolgenden Sitzung in Verhandlung zu ziehen (Art. 64 Abs. 2, nach Abs. 4).",
        sourceTitle: LV_DE,
        provision: "Art. 64 Abs. 4; Volksrechtegesetz Art. 70, 70b",
      },
    },
  },
  {
    key: "li-law-referendum",
    authority: "li",
    name: "Referendum against a law the Landtag has passed",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "Voting citizens of Liechtenstein (Landesbürger)",
    signatures: { count: 1_000 },
    alsoRequired: [
      "Or three communes, by matching resolutions of their municipal assemblies",
      "The 30 days run from the official announcement of the Landtag's decision in the official gazettes, counted from the first publication, the day itself not included (Volksrechtegesetz, LR 161, Art. 70 para. 1 a)",
    ],
    cannotChange:
      "A law the Landtag has declared urgent, and a financial decision below a one-off new expense of CHF 500,000 or a yearly new expense of CHF 250,000, are not subject to it",
    window: { days: 30 },
    outcome:
      "The law goes to a popular vote and takes effect only if the voters accept it (the absolute majority of valid votes cast in the whole country decides).",
    source: {
      title: "Constitution of the Principality of Liechtenstein (LR 101)",
      provision: "Art. 66 paras. 1, 4",
      url: "https://www.gesetze.li/konso/html/1921015000",
      readOn: "2026-10-23",
    },
    text: {
      de: {
        name: "Referendum gegen ein vom Landtag beschlossenes Gesetz",
        whoMaySign: "wahlberechtigten Landesbürgern",
        alsoRequired: [
          "Oder wenigstens drei Gemeinden in Form übereinstimmender Gemeindeversammlungsbeschlüsse",
          "Die 30 Tage laufen ab der amtlichen Kundmachung des Landtagsbeschlusses in den amtlichen Kundmachungsorganen, ab der zuerst erscheinenden Veröffentlichung gerechnet und der Tag dieser selbst nicht eingerechnet (Volksrechtegesetz, LR 161, Art. 70 Abs. 1 Bst. a)",
        ],
        cannotChange:
          "Ein vom Landtag als dringlich erklärtes Gesetz unterliegt dem Referendum nicht, ebenso kein Finanzbeschluss, der keine einmalige neue Ausgabe von mindestens 500 000 Franken und keine jährlich wiederkehrende neue Ausgabe von 250 000 Franken verursacht",
        outcome:
          "Das Gesetz wird der Volksabstimmung unterzogen und tritt nur in Kraft, wenn die Stimmberechtigten es annehmen; die absolute Mehrheit der im ganzen Lande gültig abgegebenen Stimmen entscheidet.",
        sourceTitle: LV_DE,
        provision: "Art. 66 Abs. 1, 4",
      },
    },
  },
  {
    key: "li-constitution-referendum",
    authority: "li",
    name: "Referendum against a change to the Constitution",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "Voting citizens of Liechtenstein (Landesbürger)",
    signatures: { count: 1_500 },
    alsoRequired: [
      "Or four communes, by matching resolutions of their municipal assemblies",
      "The 30 days run from the official announcement of the Landtag's decision in the official gazettes, counted from the first publication, the day itself not included (Volksrechtegesetz, LR 161, Art. 70 para. 1 a)",
    ],
    window: { days: 30 },
    outcome: "The change goes to a popular vote and takes effect only if the voters accept it.",
    source: {
      title: "Constitution of the Principality of Liechtenstein (LR 101)",
      provision: "Art. 66 para. 2",
      url: "https://www.gesetze.li/konso/html/1921015000",
      readOn: "2026-10-23",
    },
    text: {
      de: {
        name: "Referendum gegen eine Abänderung der Verfassung",
        whoMaySign: "wahlberechtigten Landesbürgern",
        alsoRequired: [
          "Oder wenigstens vier Gemeinden in Form übereinstimmender Gemeindeversammlungsbeschlüsse",
          "Die 30 Tage laufen ab der amtlichen Kundmachung des Landtagsbeschlusses in den amtlichen Kundmachungsorganen, ab der zuerst erscheinenden Veröffentlichung gerechnet und der Tag dieser selbst nicht eingerechnet (Volksrechtegesetz, LR 161, Art. 70 Abs. 1 Bst. a)",
        ],
        outcome:
          "Die Änderung wird der Volksabstimmung unterzogen und tritt nur in Kraft, wenn die Stimmberechtigten sie annehmen.",
        sourceTitle: LV_DE,
        provision: "Art. 66 Abs. 2",
      },
    },
  },
  {
    // Citizens hold no right of legislative initiative here; one deputy does, so a
    // proposal reaches the Parliament through any deputy willing to introduce it.
    key: "rso-deputy-initiative",
    authority: "rso",
    name: "A bill introduced by a deputy",
    appliesTo: ["statute"],
    venue: "legislature",
    whoMaySign:
      "Any one deputy of the Parliament, who holds the right of legislative initiative (as do the President, the Government, and the Constitutional Court, the Supreme Court, the Prosecutor General and the Central Electoral Commission on matters within their competence); citizens do not hold it themselves",
    startedBy: ["legislature", "head_of_state", "government", "court", "electoral_body", "other"],
    signatures: null,
    window: null,
    outcome:
      "The bill is put before the Parliament of the Republic of South Ossetia by a holder of the right of legislative initiative.",
    source: {
      title: "Constitution of the Republic of South Ossetia",
      provision: "Art. 69",
      url: "https://parliamentrso.org/node/3567",
      readOn: "2026-11-10",
    },
    text: {
      ru: {
        name: "Законопроект, внесённый депутатом",
        whoMaySign:
          "Любой депутат Парламента, обладающий правом законодательной инициативы (как и Президент, Правительство, а также Конституционный Суд, Верховный Суд, Генеральный прокурор и Центральная избирательная комиссия по вопросам их ведения); сами граждане этим правом не обладают",
        outcome:
          "Законопроект вносится в Парламент Республики Южная Осетия обладателем права законодательной инициативы.",
        sourceTitle: "Конституция Республики Южная Осетия",
        provision: "Статья 69",
      },
      de: {
        name: "Ein von einem Abgeordneten eingebrachter Gesetzentwurf",
        whoMaySign:
          "Jeder einzelne Abgeordnete des Parlaments, der das Recht der Gesetzesinitiative hat (wie der Präsident, die Regierung sowie das Verfassungsgericht, das Oberste Gericht, der Generalstaatsanwalt und die Zentrale Wahlkommission in ihren Zuständigkeitsbereichen); die Bürgerinnen und Bürger selbst haben es nicht",
        outcome:
          "Der Gesetzentwurf wird dem Parlament der Republik Südossetien von einem Inhaber des Rechts der Gesetzesinitiative vorgelegt.",
        sourceTitle: "Verfassung der Republik Südossetien",
        provision: "Art. 69",
      },
      fr: {
        name: "Un projet de loi déposé par un député",
        whoMaySign:
          "Tout député du Parlement, titulaire du droit d'initiative législative (comme le Président, le Gouvernement, ainsi que la Cour constitutionnelle, la Cour suprême, le Procureur général et la Commission électorale centrale dans les domaines de leur compétence) ; les citoyens eux-mêmes ne le détiennent pas",
        outcome:
          "Le projet de loi est soumis au Parlement de la République d'Ossétie du Sud par un titulaire du droit d'initiative législative.",
        sourceTitle: "Constitution de la République d'Ossétie du Sud",
        provision: "Art. 69",
      },
      it: {
        name: "Un disegno di legge presentato da un deputato",
        whoMaySign:
          "Qualsiasi deputato del Parlamento, titolare del diritto di iniziativa legislativa (come il Presidente, il Governo, nonché la Corte costituzionale, la Corte suprema, il Procuratore generale e la Commissione elettorale centrale nelle materie di loro competenza); i cittadini stessi non lo hanno",
        outcome:
          "Il disegno di legge è presentato al Parlamento della Repubblica dell'Ossezia del Sud da un titolare del diritto di iniziativa legislativa.",
        sourceTitle: "Costituzione della Repubblica dell'Ossezia del Sud",
        provision: "Art. 69",
      },
    },
  },
  {
    // How the Republic's constitution is changed, from its own chapter IX: what a whole new
    // constitution proposed for the place would have to pass through.
    key: "rso-constitutional-amendment",
    authority: "rso",
    name: "A change to the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The President, or deputies of the Parliament numbering at least one third of those elected; citizens do not hold the right themselves",
    startedBy: ["head_of_state", "legislature"],
    signatures: null,
    alsoRequired: [
      "Chapters I, II and IX of the Constitution can be changed only by referendum (Art. 92(3))",
      "No change can be put forward or considered while martial law or a state of emergency is in force (Art. 92(2))",
    ],
    window: null,
    outcome:
      "Amendments to chapters III to VIII are adopted by the Parliament with two thirds of the votes of all elected deputies and sent to the President within 7 days for signature and official publication (Art. 93).",
    source: {
      title: "Constitution (Basic Law) of the Republic of South Ossetia",
      provision: "Art. 92 and 93",
      url: "https://presidentruo.org/konstitucziya-osnovnoj-zakon-respubliki-yuzhnaya-osetiya/",
      readOn: "2026-12-31",
    },
    text: {
      ru: {
        name: "Изменение Конституции",
        whoMaySign:
          "Президент или депутаты Парламента в количестве не менее одной трети от числа избранных; сами граждане этим правом не обладают",
        alsoRequired: [
          "Положения глав I, II и IX Конституции могут быть изменены только в результате референдума (ст. 92, ч. 3)",
          "Вопрос об изменении Конституции не может быть выдвинут и рассмотрен в период военного или чрезвычайного положения (ст. 92, ч. 2)",
        ],
        outcome:
          "Поправки к главам III — VIII принимаются Парламентом большинством в две трети голосов от общего числа избранных депутатов и в течение 7 дней направляются Президенту для подписания и официального опубликования (ст. 93).",
        sourceTitle: "Конституция (Основной Закон) Республики Южная Осетия",
        provision: "Статьи 92 и 93",
      },
      de: {
        name: "Eine Änderung der Verfassung",
        whoMaySign:
          "Der Präsident oder Abgeordnete des Parlaments, mindestens ein Drittel der gewählten; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
        alsoRequired: [
          "Die Kapitel I, II und IX der Verfassung können nur durch ein Referendum geändert werden (Art. 92 Abs. 3)",
          "Während des Kriegs- oder Ausnahmezustands kann keine Änderung eingebracht oder behandelt werden (Art. 92 Abs. 2)",
        ],
        outcome:
          "Änderungen der Kapitel III bis VIII beschliesst das Parlament mit zwei Dritteln der Stimmen aller gewählten Abgeordneten; sie gehen innert 7 Tagen an den Präsidenten zur Unterzeichnung und amtlichen Veröffentlichung (Art. 93).",
        sourceTitle: "Verfassung (Grundgesetz) der Republik Südossetien",
        provision: "Art. 92 und 93",
      },
    },
  },
  {
    key: "ru-bill",
    authority: "ru",
    name: "A bill put before the State Duma",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The President, the Federation Council, senators, deputies of the State Duma, the Government and the legislatures of the subjects of the Federation, and the Constitutional Court and the Supreme Court on matters within their competence; citizens do not hold the right themselves",
    signatures: null,
    alsoRequired: [
      "A bill that introduces or abolishes a tax, grants an exemption, issues state loans, changes the state's financial obligations or calls for spending from the federal budget can be put forward only with the Government's opinion on it",
    ],
    window: null,
    outcome: "Bills are put before the State Duma.",
    source: {
      title: "Constitution of the Russian Federation (ConsultantPlus's consolidated text)",
      provision: "Art. 104",
      url: "https://www.consultant.ru/document/cons_doc_LAW_28399/3f8c850abc4dc2ba4207acc563b176d93bdcf5f7/",
      readOn: "2026-11-10",
    },
    text: {
      ru: {
        name: "Законопроект, внесённый в Государственную Думу",
        whoMaySign:
          "Президент, Совет Федерации, сенаторы, депутаты Государственной Думы, Правительство и законодательные (представительные) органы субъектов Российской Федерации, а также Конституционный Суд и Верховный Суд по вопросам их ведения; сами граждане этим правом не обладают",
        alsoRequired: [
          "Законопроекты о введении или отмене налогов, освобождении от их уплаты, о выпуске государственных займов, об изменении финансовых обязательств государства и другие законопроекты, предусматривающие расходы из федерального бюджета, вносятся только при наличии заключения Правительства",
        ],
        outcome: "Законопроекты вносятся в Государственную Думу.",
        sourceTitle: "Конституция Российской Федерации",
        provision: "Статья 104",
      },
    },
  },
  {
    key: "ru-constitution",
    authority: "ru",
    name: "A proposal to amend the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The President, the Federation Council, the State Duma, the Government, the legislatures of the subjects of the Federation, or a group of at least one fifth of the senators or of the State Duma's deputies; citizens do not hold the right themselves",
    signatures: null,
    alsoRequired: [
      "Chapters 1, 2 and 9 cannot be revised by the Federal Assembly; a proposal to revise them supported by three fifths of all senators and deputies convenes a Constitutional Assembly (Art. 135)",
      "Amendments to chapters 3 to 8 are adopted in the way a federal constitutional law is, and take effect once the legislatures of at least two thirds of the subjects approve them (Art. 136)",
    ],
    window: null,
    outcome: "The proposal is decided under Articles 135 and 136.",
    source: {
      title:
        "Constitution of the Russian Federation (Wikisource's copy of the text as amended in 2020)",
      provision: "Art. 134 to 136",
      url: "https://ru.wikisource.org/wiki/%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%86%D0%B8%D1%8F_%D0%A0%D0%BE%D1%81%D1%81%D0%B8%D0%B9%D1%81%D0%BA%D0%BE%D0%B9_%D0%A4%D0%B5%D0%B4%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D0%B8",
      readOn: "2026-11-10",
    },
    text: {
      ru: {
        name: "Предложение о поправке к Конституции",
        whoMaySign:
          "Президент, Совет Федерации, Государственная Дума, Правительство, законодательные (представительные) органы субъектов Российской Федерации, а также группа численностью не менее одной пятой членов Совета Федерации или депутатов Государственной Думы; сами граждане этим правом не обладают",
        alsoRequired: [
          "Положения глав 1, 2 и 9 не могут быть пересмотрены Федеральным Собранием; предложение об их пересмотре, поддержанное тремя пятыми голосов от общего числа членов Совета Федерации и депутатов Государственной Думы, ведёт к созыву Конституционного Собрания (статья 135)",
          "Поправки к главам 3–8 принимаются в порядке, предусмотренном для принятия федерального конституционного закона, и вступают в силу после их одобрения органами законодательной власти не менее чем двух третей субъектов (статья 136)",
        ],
        outcome: "Предложение рассматривается в порядке статей 135 и 136.",
        sourceTitle: "Конституция Российской Федерации (копия Викитеки, в редакции 2020 года)",
        provision: "Статьи 134–136",
      },
    },
  },
  {
    key: "ua-bill",
    authority: "ua",
    name: "A bill put before the Verkhovna Rada",
    appliesTo: ["statute"],
    venue: "legislature",
    whoMaySign:
      "The President, the people's deputies and the Cabinet of Ministers; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "The bill is put before the Verkhovna Rada; a bill the President marks as urgent is considered out of turn.",
    source: {
      title: "Constitution of Ukraine (the Constitutional Court of Ukraine's copy)",
      provision: "Art. 93",
      url: "https://ccu.gov.ua/sites/default/files/konstytuciya_ukrayiny_0.pdf",
      readOn: "2026-11-10",
    },
    text: {
      ru: {
        name: "Законопроект, внесённый в Верховную Раду",
        whoMaySign:
          "Президент, народные депутаты и Кабинет Министров; сами граждане этим правом не обладают",
        outcome:
          "Законопроект вносится в Верховную Раду; законопроекты, определённые Президентом как неотложные, рассматриваются вне очереди.",
        sourceTitle: "Конституция Украины (копия Конституционного Суда Украины)",
        provision: "Статья 93",
      },
    },
  },
  {
    key: "ua-constitution",
    authority: "ua",
    name: "A bill amending the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    whoMaySign:
      "The President, or at least one third of the constitutional membership of the Verkhovna Rada; citizens do not hold the right themselves",
    signatures: null,
    alsoRequired: [
      "Adopted when the Rada first approves it by a majority of its constitutional membership and then, at its next regular session, by at least two thirds (Art. 155)",
      "Sections I, III and XIII: put forward by the President or two thirds of the Rada, adopted by two thirds and approved by an all-Ukrainian referendum (Art. 156)",
    ],
    cannotChange:
      "No amendment that abolishes or restricts human and civil rights and freedoms or aims at ending Ukraine's independence or violating its territorial integrity; and none under martial law or a state of emergency (Art. 157)",
    window: null,
    outcome: "The Verkhovna Rada decides under Articles 155 and 156.",
    source: {
      title: "Constitution of Ukraine (the Constitutional Court of Ukraine's copy)",
      provision: "Art. 154 to 157",
      url: "https://ccu.gov.ua/sites/default/files/konstytuciya_ukrayiny_0.pdf",
      readOn: "2026-11-10",
    },
    text: {
      ru: {
        name: "Законопроект о внесении изменений в Конституцию",
        whoMaySign:
          "Президент или не менее трети народных депутатов от конституционного состава Верховной Рады; сами граждане этим правом не обладают",
        alsoRequired: [
          "Принимается, если предварительно одобрен большинством от конституционного состава Верховной Рады, а на следующей очередной сессии за него проголосовали не менее двух третей (статья 155)",
          "Разделы I, III и XIII: подаётся Президентом или двумя третями Верховной Рады, принимается двумя третями и утверждается всеукраинским референдумом (статья 156)",
        ],
        cannotChange:
          "Конституция не может быть изменена, если изменения предусматривают отмену или ограничение прав и свобод человека и гражданина либо направлены на ликвидацию независимости или нарушение территориальной целостности Украины; не может быть изменена в условиях военного или чрезвычайного положения (статья 157)",
        outcome: "Верховная Рада решает в порядке статей 155 и 156.",
        sourceTitle: "Конституция Украины (копия Конституционного Суда Украины)",
        provision: "Статьи 154–157",
      },
    },
  },
  {
    key: "ua-referendum",
    authority: "ua",
    name: "An all-Ukrainian referendum at the people's initiative",
    appliesTo: ["statute"],
    venue: "voters",
    whoMaySign: "citizens of Ukraine with the right to vote",
    signatures: { count: 3_000_000 },
    alsoRequired: [
      "Signatures gathered in at least two thirds of the oblasts, at least 100,000 in each",
    ],
    cannotChange: "No referendum on bills about taxes, the budget or amnesty (Art. 74)",
    window: null,
    outcome: "An all-Ukrainian referendum is proclaimed at the people's initiative.",
    source: {
      title: "Constitution of Ukraine (the Constitutional Court of Ukraine's copy)",
      provision: "Art. 72 and 74",
      url: "https://ccu.gov.ua/sites/default/files/konstytuciya_ukrayiny_0.pdf",
      readOn: "2026-11-10",
    },
    text: {
      ru: {
        name: "Всеукраинский референдум по народной инициативе",
        whoMaySign: "граждан Украины, имеющих право голоса",
        alsoRequired: [
          "Подписи собраны не менее чем в двух третях областей, не менее ста тысяч в каждой",
        ],
        cannotChange:
          "Референдум не допускается по законопроектам о налогах, бюджете и амнистии (статья 74)",
        outcome: "Всеукраинский референдум провозглашается по народной инициативе.",
        sourceTitle: "Конституция Украины (копия Конституционного Суда Украины)",
        provision: "Статьи 72 и 74",
      },
    },
  },
  ...(
    [
      {
        authority: "ru",
        level: "federal",
        signatures: { count: 100_000 },
        ru: {
          name: "Российская общественная инициатива, федеральный уровень",
          group: "федерального",
        },
      },
      {
        authority: "ru-se",
        level: "regional",
        signatures: {
          percent: 5,
          of: "the region's population (100,000 votes where it exceeds 2 million)",
        },
        ru: {
          name: "Российская общественная инициатива, региональный уровень",
          group: "регионального",
        },
      },
    ] as const
  ).map(({ authority, level, signatures, ru }): OfficialRoute => ({
    key: `${authority}-roi`,
    authority,
    name: `Russian Public Initiative, ${level} level`,
    appliesTo: ["statute"],
    venue: "authorities",
    openTo: "voters",
    online: { name: "roi.ru", url: "https://www.roi.ru/" },
    whoMaySign:
      "Citizens of the Russian Federation aged 18 or over with a SNILS number and a confirmed account on the state services portal, through which every vote is cast",
    signatures,
    alsoRequired: [
      "An initiative is a proposal on the country's social and economic development or on public and municipal administration",
      "Moderators check it against the rules before it is put to the vote, within two months",
    ],
    window: { months: 12 },
    outcome: `An initiative that gathers the votes in time is sent to the ${level} expert working group for consideration.`,
    source: {
      title:
        "Russian Public Initiative (roi.ru), under Presidential Decree No. 183 of 4 March 2013",
      provision: "How it works",
      url: "https://www.roi.ru/page/how-it-works/",
      readOn: "2026-11-10",
    },
    text: {
      ru: {
        name: ru.name,
        whoMaySign:
          "граждане Российской Федерации не моложе 18 лет, имеющие СНИЛС и подтверждённую учётную запись на Едином портале госуслуг, через которую подаётся каждый голос",
        ...(authority === "ru-se"
          ? { signatureBase: "населения региона (100 000 голосов, если население больше 2 млн)" }
          : {}),
        alsoRequired: [
          "Общественная инициатива — предложение по вопросам социально-экономического развития страны, совершенствования государственного и муниципального управления",
          "Модераторы проверяют её на соответствие Правилам до голосования, не более двух месяцев",
        ],
        outcome: `Инициатива, набравшая голоса в срок, направляется на рассмотрение в экспертную рабочую группу ${ru.group} уровня.`,
        sourceTitle:
          "Российская общественная инициатива (roi.ru), Указ Президента РФ № 183 от 4 марта 2013 года",
        provision: "Как это работает",
      },
    },
  })),
  ...[
    "li7001",
    "li7002",
    "li7003",
    "li7004",
    "li7005",
    "li7006",
    "li7007",
    "li7008",
    "li7009",
    "li7010",
    "li7011",
  ].map((authority): OfficialRoute => ({
    key: `${authority}-initiative`,
    authority,
    name: "Initiative or referendum in the municipal assembly",
    appliesTo: ["communal_act"],
    venue: "town_meeting",
    openTo: "voters",
    whoMaySign: "Voters of the commune",
    signatures: { percent: 16.67, of: "the commune's voters (one sixth)" },
    alsoRequired: [
      "In writing, with reasons, in the way Art. 41 describes for a referendum",
      "Only for matters Art. 41 makes subject to referendum: council decisions above the limit in the commune's Gemeindeordnung (CHF 100,000 to 300,000), and always the budget and tax surcharge, the zoning plan and building code, land sales and exchanges",
    ],
    cannotChange:
      "Not where the referendum period ran out unused or a referendum was held; for building codes, zoning plans and other general council decisions, only two years after the decision",
    window: null,
    outcome:
      "The municipal assembly deals with the matter; for a referendum against a council decision the assembly meets within four months of the filing (Art. 41 para. 5).",
    source: {
      title: "Gemeindegesetz (LR 141.0)",
      provision: "Art. 41 and Art. 42",
      url: "https://www.gesetze.li/konso/html/1996076000",
      readOn: "2026-10-23",
    },
    text: { de: COMMUNE_DE },
  })),
  ESTONIA,
  ...ESTONIAN_CITIES,
  LI_PETITION,
  VLADIKAVKAZ,
  ...EU_ROUTES,
  ...SAUDI_ROUTES,
  ...MIDDLE_EAST_ROUTES,
  ...WORLD_ROUTES,
];

/**
 * The route in a reader's language: every field the language has words for
 * replaces the English one; English stays where it has none.
 */
export function localizeRoute(route: OfficialRoute, locale: Locale): OfficialRoute {
  const text = locale === "en" ? undefined : route.text?.[locale];
  if (!text) return route;
  return {
    ...route,
    name: text.name,
    whoMaySign: text.whoMaySign,
    alsoBy: text.alsoBy ?? route.alsoBy,
    concerns: text.concerns ?? route.concerns,
    alsoRequired: text.alsoRequired ?? route.alsoRequired,
    cannotChange: text.cannotChange ?? route.cannotChange,
    outcome: text.outcome,
    signatures:
      route.signatures && "percent" in route.signatures && text.signatureBase
        ? { percent: route.signatures.percent, of: text.signatureBase }
        : route.signatures,
    source: {
      ...route.source,
      title: text.sourceTitle ?? route.source.title,
      provision: text.provision ?? route.source.provision,
    },
  };
}

/** The routes an amendment to an act of this authority and kind can take. */
export const routesFor = (authority: string, kind: string): OfficialRoute[] =>
  OFFICIAL_ROUTES.filter(
    (r) => r.authority === authority && (r.appliesTo as readonly string[]).includes(kind),
  );

/** Every route that changes an authority's law, whatever the kind of act. */
export const routesOfAuthority = (authority: string): OfficialRoute[] =>
  OFFICIAL_ROUTES.filter((r) => r.authority === authority);

/** Which way a person can take themselves comes first; what only a legislator can start comes last. */
const REACH = ["everyone", "residents", "voters", undefined, "members"] as const;

/**
 * The routes that change the law here, by how near they are to a reader: contesting one's own
 * fine changes nothing for others, and a route to more powers for a region is another question.
 */
export const routesByReach = (routes: readonly OfficialRoute[]): OfficialRoute[] => {
  const rank = (r: OfficialRoute) => (REACH as readonly unknown[]).indexOf(r.openTo);
  return routes.filter((r) => r.purpose !== "case" && !r.local).sort((a, b) => rank(a) - rank(b));
};
