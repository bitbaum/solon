/**
 * What a person needs, whoever gives it. Somebody with nothing to eat does not
 * ask whether the city, the canton or an association helps: a need names the
 * dealings with the authorities and, beside them, the organisations that help
 * where no authority does, or sooner.
 *
 * An organisation belongs to the government it works in (`helpers` in
 * ./governments.ts) and helps in every place below it. Facts only from its own
 * page (`source`), read on HELP_READ_ON; `pnpm run government:check` reads the
 * page again every week. Another place is a list of its own organisations.
 */
import { DEMAND } from "./demand";
import { t } from "./process";
import type { TaskText } from "./types";

export const HELP_READ_ON = "2026-12-28";

export interface Need {
  id: string;
  title: TaskText;
  /** Dealings with the authorities for it, in every place; each place shows its own. */
  dealings: readonly string[];
  /** How a person says it, where the words leave no doubt. */
  said: RegExp;
}

export interface Helper {
  id: string;
  /** As it calls itself. */
  name: string;
  needs: readonly NeedId[];
  /** A public service that is nobody's application, such as an emergency shelter. */
  official?: true;
  /** A firm that charges for it. Its price stands on its own page and in `terms`; nobody pays to be listed. */
  business?: true;
  /** Made by the people who make this site, which the page says. */
  ours?: true;
  does: TaskText;
  /** Who may come, what to bring, what it costs. */
  terms?: TaskText;
  when?: TaskText;
  where?: string;
  phone?: string;
  url: string;
  source: string;
}

const need = <Id extends string>(
  id: Id,
  title: TaskText,
  dealings: readonly string[],
  said: RegExp,
) => ({ id, title, dealings, said });

export const NEEDS = [
  need(
    "food",
    {
      en: "Something to eat",
      de: "Etwas zu essen",
      fr: "De quoi manger",
      it: "Qualcosa da mangiare",
      ru: "Еда",
      zh: "食物",
      ja: "食べ物",
      ko: "먹을 것",
    },
    ["social-assistance", "ch-social-help", "li-social-help", "sf-calfresh"],
    /\bhungry\b|\bhunger|soup kitchen|food (bank|help|parcel|aid)|free (food|meal|groceries)|nothing to eat|(no|afford|money for|buy) (any )?(food|groceries)|nichts zu essen|geld für(s| das)? essen|(gratis|kostenlos\p{L}*|günstig\p{L}*) (essen|lebensmittel)|lebensmittel(abgabe|hilfe)|essen für alle|tischlein|schweizer tafel|suppenküche|j'ai faim|aide alimentaire|rien à manger|argent pour manger|ho fame|niente da mangiare|soldi per mangiare|голод|нечего есть|денег на еду|бесплатн\p{L}* ед|挨饿|免费食物|没饭吃|没钱(买)?吃|食べるものがない|食べ物を買うお金|食料支援|배고|무료 급식|먹을 것을 살 돈/iu,
  ),
  need(
    "sleep",
    {
      en: "A place to sleep tonight",
      de: "Ein Bett für heute Nacht",
      fr: "Un lit pour cette nuit",
      it: "Un letto per stanotte",
      ru: "Ночлег на сегодня",
      zh: "今晚的住处",
      ja: "今夜寝る場所",
      ko: "오늘 밤 잘 곳",
    },
    ["social-assistance", "ch-social-help", "li-social-help", "rent-notice", "sf-caap"],
    /homeless|(place|nowhere|somewhere|where can i) (to )?sleep|(emergency|night) shelter|on the street|obdachlos|notschlaf|notunterkunft|(kein|nirgends|wo).{0,20}(schlafen|schlafplatz)|pfuusbus|sans[- ]abri|dormir ce soir|senzatetto|dove dormire|бездомн|негде (спать|ночевать)|ночлег|无家可归|没地方睡|ホームレス|寝る場所|노숙|잘 곳/iu,
  ),
  need(
    "money",
    {
      en: "Not enough money, or debts",
      de: "Zu wenig Geld oder Schulden",
      fr: "Pas assez d'argent, ou des dettes",
      it: "Pochi soldi o debiti",
      ru: "Не хватает денег или есть долги",
      zh: "钱不够或负债",
      ja: "お金が足りない、借金がある",
      ko: "돈이 부족하거나 빚이 있음",
    },
    [
      "social-assistance",
      "ch-social-help",
      "li-social-help",
      "supplementary-benefits",
      "premium-reduction",
      "li-premium-reduction",
      "li-rent-help",
      "payment-order",
      "ch-debts",
      "li-debts",
      "sf-caap",
      "sf-calfresh",
    ],
    /(in|have|my|pay|with) debts?\b|over-?indebted|(no|run out of|not enough|short of) money|can'?t (pay|afford)|(kein|zu wenig|nicht genug) geld|schulden|überschuldet|kulturlegi|caritas|plus d'argent|dettes|surendett|senza soldi|debiti|нет денег|не хватает денег|долг(и|ов|ам)|没钱|欠债|负债|お金がない|借金|돈이 없|빚/iu,
  ),
  need(
    "doctor",
    {
      en: "A doctor without insurance",
      de: "Ärztliche Hilfe ohne Krankenkasse",
      fr: "Un médecin sans assurance",
      it: "Un medico senza assicurazione",
      ru: "Врач без страховки",
      zh: "没有保险也能看医生",
      ja: "保険がなくても診てもらう",
      ko: "보험 없이 진료받기",
    },
    ["health-insurance", "ch-health-insurance", "li-health-insurance", "sf-medical"],
    /(no|without|don'?t have|not) (any |a )?(health |medical )?insur|ohne (kranken)?(kasse|versicherung)|(keine|nicht) (kranken)?(kasse|versicher)|meditrina|sans assurance|senza assicurazione|без страховки|нет страховки|没有(医疗)?保险|保険(が|に)(ない|入って(い)?ない)|보험이 없/iu,
  ),
  need(
    "rent",
    {
      en: "Trouble with the landlord",
      de: "Ärger mit der Vermieterschaft",
      fr: "Un problème avec le bailleur",
      it: "Problemi con il locatore",
      ru: "Проблемы с арендодателем",
      zh: "与房东的纠纷",
      ja: "家主とのトラブル",
      ko: "집주인과의 문제",
    },
    ["rent-increase", "rent-notice", "home-defects", "ch-tenancy", "li-tenancy", "ca-deposit"],
    /landlord|evict|rent (increase|went up|rise)|tenants?'? (union|association|rights)|vermieter|mieterverband|mietzins|mieterhöhung|bailleur|locatore|padrone di casa|арендодател|房东|家主|大家さん|집주인/iu,
  ),
  need(
    "papers",
    {
      en: "Papers, asylum or no permit",
      de: "Papiere, Asyl oder kein Aufenthaltsrecht",
      fr: "Papiers, asile ou pas de permis",
      it: "Documenti, asilo o nessun permesso",
      ru: "Документы, убежище или нет разрешения",
      zh: "证件、庇护或没有居留许可",
      ja: "在留資格、庇護、許可がない",
      ko: "체류 서류, 망명, 허가 없음",
    },
    [
      "residence-permit",
      "ch-residence-permit",
      "family-reunion",
      "asylum-work",
      "protection",
      "li-permit-renewal",
      "us-work-permit",
      "us-asylum",
    ],
    /asylum|undocumented|sans[- ]papiers|(no|without) (papers|(a )?(residence )?permit)|refugee|deport|\basyl|ohne (papiere|aufenthalt)|flüchtling|ausgewiesen|asile|réfugié|asilo|rifugiat|убежищ|беженц|без документов|庇护|难民|无证件|難民|庇護|망명|난민/iu,
  ),
  need(
    "violence",
    {
      en: "Violence at home",
      de: "Gewalt zu Hause",
      fr: "Violence à la maison",
      it: "Violenza in casa",
      ru: "Насилие дома",
      zh: "家庭暴力",
      ja: "家庭内の暴力",
      ko: "가정 폭력",
    },
    ["victim-support", "ch-violence", "li-emergency", "us-violence", "sf-restraining-order"],
    /domestic (violence|abuse)|women'?s (shelter|refuge)|frauenhaus|häusliche gewalt|violences? (conjugale|domestique)|violenza domestica|домашн\p{L}* насили|家暴|家庭暴力|家庭内暴力|가정 ?폭력/iu,
  ),
  need(
    "safety",
    {
      en: "To feel safe",
      de: "Mich sicher fühlen",
      fr: "Me sentir en sécurité",
      it: "Sentirmi al sicuro",
      ru: "Чувствовать себя в безопасности",
      zh: "感到安全",
      ja: "安心して過ごしたい",
      ko: "안전하다고 느끼기",
    },
    [
      "report-theft",
      "vaduz-police",
      "victim-support",
      "ch-violence",
      "li-emergency",
      "us-violence",
    ],
    /(feel|am|is|be|keep me|stay) (un)?safe\b|afraid (at home|to go|of (him|her|them|my|someone))|stalk(ed|er|ing)|follow(s|ed|ing) me|body ?guard|security (guard|service|company)|burgl|break-?in|nicht sicher(?!,? ?(ob|wie|was|wer|wo|wann|welche|dass|we[gl]en))|fühle mich .{0,20}sicher|verfolgt mich|stalk(er|ing)|einbruch|sicherheitsdienst|personenschutz|en sécurité|me suit|cambriol|al sicuro|mi segue|небезопасно|преследу|不安全|跟踪|安全でない|ストーカー|안전하지|스토킹/iu,
  ),
  need(
    "talk",
    {
      en: "Someone to talk to",
      de: "Jemand zum Reden",
      fr: "Quelqu'un à qui parler",
      it: "Qualcuno con cui parlare",
      ru: "С кем поговорить",
      zh: "找人倾诉",
      ja: "話を聞いてくれる人",
      ko: "이야기할 사람",
    },
    ["crisis", "us-crisis"],
    /\blonely\b|(some|any|no)(one|body) to talk to|einsam|jemand\p{L}* (zum )?reden|dargebotene hand|\bseule?\b.{0,20}parler|mi sento sol[oa]|одинок|孤独|寂しい|외로/iu,
  ),
  need(
    "separation",
    {
      en: "Separation and divorce",
      de: "Trennung und Scheidung",
      fr: "Séparation et divorce",
      it: "Separazione e divorzio",
      ru: "Расставание и развод",
      zh: "分居和离婚",
      ja: "別居と離婚",
      ko: "별거와 이혼",
    },
    ["divorce", "li-divorce"],
    /divorc|separat(e|ion|ing) from my|scheidung|scheiden lassen|trennung|divorzi|развод|развест|离婚|離婚|이혼/iu,
  ),
  need(
    "work",
    {
      en: "Trouble at work",
      de: "Ärger am Arbeitsplatz",
      fr: "Un problème au travail",
      it: "Problemi sul lavoro",
      ru: "Проблемы на работе",
      zh: "工作中的纠纷",
      ja: "職場のトラブル",
      ko: "직장에서의 문제",
    },
    [
      "wage-claim",
      "unemployment",
      "ch-unemployment",
      "li-unemployment",
      "ca-wage-claim",
      "ca-unemployment",
    ],
    /(trade|labou?r|workers'?) union|(boss|employer).{0,30}(pay|fire|wage)|unpaid wages?|gewerkschaft|arbeitgeber|chef.{0,20}(zahlt|gekündigt)|syndicat|sindacato|профсоюз|не (платят|выплачивают) зарплат|工会|欠薪|労働組合|노동조합/iu,
  ),
  need(
    "age",
    {
      en: "Help in old age or at home",
      de: "Hilfe im Alter oder zu Hause",
      fr: "Aide aux personnes âgées ou à domicile",
      it: "Aiuto per anziani o a domicilio",
      ru: "Помощь в старости или на дому",
      zh: "养老或居家帮助",
      ja: "高齢の方や自宅での支援",
      ko: "노년 또는 재가 도움",
    },
    [
      "home-care",
      "care-directive",
      "supplementary-benefits",
      "pension",
      "ch-pension",
      "li-pension",
      "sf-old-age",
    ],
    /pro senectute|(my|old|elderly) (mother|father|parents?|grand\p{L}+).{0,40}(help|care|alone)|(care|help) at home|spitex|mahlzeitendienst|hilfe (im alter|zu hause)|aide à domicile|aiuto a domicilio|пожил|уход на дому|养老|居家护理|介護|재가|노인 돌봄/iu,
  ),
  need(
    "taxes",
    {
      en: "Someone to fill in your tax return",
      de: "Jemand, der die Steuererklärung ausfüllt",
      fr: "Quelqu'un pour remplir la déclaration d'impôts",
      it: "Qualcuno che compili la dichiarazione d'imposta",
      ru: "Помощь с налоговой декларацией",
      zh: "请人填写报税表",
      ja: "確定申告書の記入を頼む",
      ko: "세금 신고서 작성 도움",
    },
    ["tax-return", "ch-tax-return"],
    /help (me )?(with|to do|fill\p{L}* (in|out)) (my |the )?tax|(someone|somebody|who can) .{0,20}\btax(es| return)|fill (in|out) (my |the )?tax return|steuererklärung .{0,20}(ausfüllen|helfen|machen lassen)|hilfe .{0,20}steuererklärung|remplir .{0,20}déclaration d'impôts|compilare .{0,20}dichiarazione d'imposta|(помо\p{L}*|заполнить).{0,20}налогов\p{L}* декларац/iu,
  ),
  need(
    "give",
    {
      en: "To help others",
      de: "Anderen helfen",
      fr: "Aider les autres",
      it: "Aiutare gli altri",
      ru: "Помочь другим",
      zh: "帮助他人",
      ja: "人を助けたい",
      ko: "다른 사람 돕기",
    },
    [],
    /\bvolunteer|\bdonat(e|ing|ion)|(want|like) to help (others|people|the poor)|give (food|clothes) away|\bspenden\b|freiwillig(enarbeit| (helfen|arbeiten|mithelfen))|(anderen|menschen) helfen|bénévol|faire un don|volontariato|donare|волонт|пожертвова|志愿者|捐(款|赠)|ボランティア|寄付|자원봉사|기부/iu,
  ),
] as const;
export type NeedId = (typeof NEEDS)[number]["id"];

const SIEBER = "https://www.swsieber.ch";
const CARITAS = "https://caritas-regio.ch/angebote/guenstiger-leben";
const CARITAS_LI = "https://www.caritas.li/Inhalt";
const TISCHLEIN = "https://www.tischlein.ch/de/lebensmittel-erhalten";

const TISCHLEIN_DECK_DICH: Helper = {
  id: "help-tischlein-deck-dich",
  name: "Tischlein deck dich",
  needs: ["food"],
  does: t(
    "Hands out rescued food once a week at many places in Switzerland and Liechtenstein.",
    "Gibt einmal pro Woche gerettete Lebensmittel ab, an vielen Orten in der Schweiz und in Liechtenstein.",
    "Distribue une fois par semaine des denrées sauvées, en de nombreux lieux de Suisse et du Liechtenstein.",
    "Distribuisce una volta alla settimana alimenti salvati, in molti luoghi della Svizzera e del Liechtenstein.",
  ),
  terms: t(
    "You need a customer card. A social advice centre gives it to you after a talk; the map on their page shows which one is near you. Each visit costs one symbolic franc.",
    "Sie brauchen eine Kundenkarte. Eine Sozialfachstelle stellt sie nach einem Gespräch aus; die Karte auf der Website zeigt, welche in Ihrer Nähe ist. Jeder Bezug kostet einen symbolischen Franken.",
    "Il faut une carte de client. Un service social la délivre après un entretien ; la carte sur leur site montre lequel est près de chez vous. Chaque visite coûte un franc symbolique.",
    "Serve una tessera cliente. La rilascia un servizio sociale dopo un colloquio; la mappa sul loro sito mostra quale è vicino a voi. Ogni visita costa un franco simbolico.",
  ),
  url: TISCHLEIN,
  source: `${TISCHLEIN}/wie-funktioniert-eine-abgabestelle`,
};

/** It hands out food in Switzerland and in Liechtenstein, and takes help in both. */
const TISCHLEIN_GIVE: Helper = {
  id: "help-give-tischlein",
  name: "Tischlein deck dich",
  needs: ["give"],
  does: t(
    "Saves food and hands it to people in need, in all of Switzerland and Liechtenstein. Volunteers rescue food at the depots, run the places where it is given out, and drive.",
    "Rettet Lebensmittel und gibt sie Menschen in Not, in der ganzen Schweiz und in Liechtenstein. Freiwillige retten Lebensmittel in den Lagern, führen die Abgabestellen und fahren.",
  ),
  terms: t(
    "It takes gifts of food from five loaves to fifty pallets; nothing past its use-by date.",
    "Nimmt Lebensmittelspenden von 5 Broten bis 50 Paletten; nichts über dem Verbrauchsdatum.",
  ),
  phone: "052 224 44 99",
  url: "https://www.tischlein.ch/de/ueber-uns/jobs-und-engagement",
  source: "https://www.tischlein.ch/de/lebensmittel-spenden",
};

/** Said before anything else where somebody may be in danger; the number is the place's own. */
export const DANGER = {
  needs: ["safety", "violence"],
  text: {
    en: "In danger now? Call the police: {phone}",
    de: "Jetzt in Gefahr? Rufen Sie die Polizei: {phone}",
    fr: "En danger maintenant ? Appelez la police : {phone}",
    it: "In pericolo adesso? Chiami la polizia: {phone}",
    ru: "Опасность прямо сейчас? Звоните в полицию: {phone}",
    zh: "现在有危险？请报警：{phone}",
    ja: "今、危険ですか？警察に電話：{phone}",
    ko: "지금 위험한가요? 경찰에 전화하세요: {phone}",
  } satisfies TaskText,
} as const;

/** What a person can do themselves holds on both sides of the Rhine. */
const SKIF_PLAN: Helper = {
  id: "help-skif-plan",
  name: "Skif",
  needs: ["safety"],
  ours: true,
  does: t(
    "Shows you what you can do yourself: for the way home, your flat, your phone, after a theft or when somebody follows you. Most steps cost nothing.",
    "Zeigt, was Sie selbst tun können: für den Heimweg, die Wohnung, das Handy, nach einem Diebstahl oder wenn Ihnen jemand folgt. Das meiste kostet nichts.",
  ),
  terms: t(
    "Free. The checklists need no account, a full plan does. New, still being tested.",
    "Gratis. Die Checklisten brauchen kein Konto, ein ganzer Plan schon. Neu und noch im Test.",
  ),
  url: "https://skif.orangecat.ch/act",
  source: "https://skif.orangecat.ch/act",
};

export const SWISS_HELPERS: readonly Helper[] = [
  SKIF_PLAN,
  {
    id: "help-protectas",
    name: "Protectas",
    needs: ["safety"],
    business: true,
    does: t(
      "Alarms, cameras and monitoring day and night for houses and flats in all of Switzerland.",
      "Alarmanlagen, Kameras und Überwachung rund um die Uhr für Häuser und Wohnungen in der ganzen Schweiz.",
    ),
    terms: t(
      "Its page names no price; ask for an offer.",
      "Auf der Seite steht kein Preis; verlangen Sie eine Offerte.",
    ),
    url: "https://www.protectas.com/loesungen/sicherheitsdienst_unternehmen/sicherheit-privatpersonen-haushalt/",
    source:
      "https://www.protectas.com/loesungen/sicherheitsdienst_unternehmen/sicherheit-privatpersonen-haushalt/",
  },
  {
    id: "help-securitas",
    name: "Securitas",
    needs: ["safety"],
    business: true,
    does: t(
      "People who protect you when somebody threatens you: at home, on the way to school or on an outing.",
      "Menschen, die Sie schützen, wenn Sie bedroht werden: zu Hause, auf dem Schulweg oder unterwegs.",
    ),
    terms: t(
      "Its page names no price; ask for an offer.",
      "Auf der Seite steht kein Preis; verlangen Sie eine Offerte.",
    ),
    url: "https://www.securitas.ch/angebot/schutzdienst/personenschutz/",
    source: "https://www.securitas.ch/angebot/schutzdienst/personenschutz/",
  },
  TISCHLEIN_DECK_DICH,
  {
    id: "help-caritas-markt",
    name: "Caritas-Markt",
    needs: ["food", "money"],
    does: t(
      "More than 20 shops in Switzerland with food and toiletries at much lower prices.",
      "Über 20 Läden in der Schweiz mit Lebensmitteln und Hygieneartikeln zu stark vergünstigten Preisen.",
      "Plus de 20 magasins en Suisse avec des aliments et des articles d'hygiène à prix très réduits.",
      "Oltre 20 negozi in Svizzera con alimentari e articoli per l'igiene a prezzi molto ridotti.",
    ),
    terms: t(
      "For people on social assistance, supplementary benefits or a scholarship, refugees and asylum seekers, and anyone who can show an income at the subsistence level.",
      "Für alle mit Sozialhilfe, Ergänzungsleistungen oder Stipendien, für Geflüchtete und Asylsuchende und für alle, deren Einkommen nachweislich am Existenzminimum liegt.",
      "Pour les personnes à l'aide sociale, avec prestations complémentaires ou bourse, les réfugiés et requérants d'asile, et toute personne dont le revenu est prouvé au minimum vital.",
      "Per chi riceve assistenza sociale, prestazioni complementari o una borsa di studio, per rifugiati e richiedenti l'asilo e per chi dimostra un reddito al minimo vitale.",
    ),
    url: `${CARITAS}/caritas-markt`,
    source: `${CARITAS}/caritas-markt`,
  },
  {
    id: "help-kulturlegi",
    name: "KulturLegi",
    needs: ["money"],
    does: t(
      "A card that makes sport, culture, courses and newspapers up to 70 % cheaper, German courses among them.",
      "Ein Ausweis, mit dem Sport, Kultur, Kurse und Zeitungen bis zu 70 % weniger kosten, auch Deutschkurse.",
      "Une carte qui réduit jusqu'à 70 % le prix du sport, de la culture, des cours et des journaux, cours d'allemand compris.",
      "Una tessera con cui sport, cultura, corsi e giornali costano fino al 70 % in meno, compresi i corsi di tedesco.",
    ),
    terms: t(
      "For children and adults on a tight budget.",
      "Für Kinder und Erwachsene mit knappem Budget.",
      "Pour les enfants et les adultes au budget serré.",
      "Per bambini e adulti con un budget ristretto.",
    ),
    url: `${CARITAS}/kulturlegi`,
    source: `${CARITAS}/kulturlegi`,
  },
  {
    id: "help-143",
    name: "Die Dargebotene Hand (143)",
    needs: ["talk"],
    does: t(
      "Someone who listens, always, anonymously and in confidence. Call 143.",
      "Jemand, der zuhört: immer, anonym und vertraulich. Telefon 143.",
      "Quelqu'un qui écoute, toujours, de façon anonyme et confidentielle. Appelez le 143.",
      "Qualcuno che ascolta, sempre, in modo anonimo e confidenziale. Chiamate il 143.",
    ),
    phone: "143",
    url: "https://www.143.ch/",
    source: "https://www.143.ch/",
  },
  {
    id: "help-give-schweizer-tafel",
    name: "Schweizer Tafel",
    needs: ["give"],
    does: t(
      "Collects good surplus food from shops every day and brings it to social institutions. You can drive along, give money, or, as a firm, have your surplus fetched free of charge.",
      "Holt jeden Tag einwandfreie überschüssige Lebensmittel im Handel ab und bringt sie zu sozialen Einrichtungen. Sie können mitfahren, Geld spenden oder als Betrieb Überschüsse kostenlos abholen lassen.",
    ),
    terms: t(
      "Driving along: a whole day at least once a month, Monday to Friday; drivers have held a category B licence for two years.",
      "Mitfahren: mindestens einmal im Monat ein ganzer Tag, Montag bis Freitag; am Steuer seit zwei Jahren Führerausweis Kategorie B.",
    ),
    url: "https://schweizertafel.ch/de/mithelfen/freiwilligenarbeit/",
    source: "https://schweizertafel.ch/de/mithelfen/freiwilligenarbeit/",
  },
  TISCHLEIN_GIVE,
];

/** In the city of Zürich, for the whole canton: none of them says that it asks where a person lives. */
export const ZURICH_HELPERS: readonly Helper[] = [
  {
    id: "help-essen-fuer-alle",
    name: "Essen für Alle",
    needs: ["food"],
    does: t(
      "Gives groceries to people in need every week.",
      "Verteilt jede Woche Lebensmittel an Bedürftige.",
    ),
    terms: t(
      "The first time, bring an identity document or health insurance card for each family member (a photo will do), CHF 5 in cash, paid once, and strong bags. People without papers are welcome.",
      "Beim ersten Mal mitbringen: Ausweis oder Krankenkassenkarte aller Familienmitglieder (Fotos genügen), einmalig Fr. 5 in bar und stabile Taschen. Sans-Papiers sind willkommen.",
    ),
    when: t(
      "Saturdays 11:00 to 16:00. The next dates are on their page.",
      "Samstags 11.00 bis 16.00 Uhr. Die nächsten Daten stehen auf der Website.",
    ),
    where: "Im Holzerhurd 60, 8046 Zürich",
    url: "https://www.essenfueralle.org/beziehen/zuerich/",
    source: "https://www.essenfueralle.org/beziehen/zuerich/",
  },
  {
    id: "help-incontro",
    name: "Verein Incontro: Broken Bread",
    needs: ["food"],
    does: t(
      "A warm supper to take away, in the Langstrasse quarter.",
      "Ein warmes Znacht zum Mitnehmen, im Langstrassen-Quartier.",
    ),
    when: t("Tuesday to Friday, 18:00 to 19:15.", "Dienstag bis Freitag, 18.00 bis 19.15 Uhr."),
    where: "Langstrasse 150, 8004 Zürich",
    url: "https://incontro-verein.ch/",
    source: "https://incontro-verein.ch/",
  },
  {
    id: "help-cafe-yucca",
    name: "Café Yucca (Solidara Zürich)",
    needs: ["food", "sleep", "money"],
    does: t(
      "Free soup, a cheap supper and social advice. In an emergency the team looks for a bed for the night, and it goes with you to an office if you want.",
      "Gratis Suppe, günstiges Znacht und Sozialberatung. In der Not sucht das Team ein Bett für die nächste Nacht, und auf Wunsch begleitet es Sie aufs Amt.",
    ),
    terms: t(
      "Open to everyone. The advice is free and needs no appointment.",
      "Offen für alle. Die Beratung ist kostenlos und ohne Voranmeldung.",
    ),
    where: "Häringstrasse 20, 8001 Zürich",
    phone: "043 244 74 88",
    url: "https://www.solidara.ch/cafe-yucca/",
    source: "https://www.solidara.ch/cafe-yucca/",
  },
  {
    id: "help-pfuusbus",
    name: "Pfuusbus (Sozialwerk Pfarrer Sieber)",
    needs: ["sleep"],
    does: t(
      "45 warm beds in winter, with supper, breakfast and a shower.",
      "45 warme Betten im Winter, mit Abendessen, Frühstück und Dusche.",
    ),
    terms: t("Free, from 18 years of age.", "Kostenlos, ab 18 Jahren."),
    when: t("15 November to 15 April.", "Vom 15. November bis 15. April."),
    where: "Uetlibergstrasse, Haltestelle Strassenverkehrsamt, Zürich",
    url: `${SIEBER}/was-wir-tun/auffangen/pfuusbus/`,
    source: `${SIEBER}/was-wir-tun/auffangen/pfuusbus/`,
  },
  {
    id: "help-nemo",
    name: "Nemo und Iglu (Sozialwerk Pfarrer Sieber)",
    needs: ["sleep"],
    does: t(
      "Nemo is a shelter for teenagers and young adults. Iglu is a free one for people from abroad who are looking for work.",
      "Nemo ist eine Notschlafstelle für Jugendliche und junge Erwachsene. Iglu ist kostenlos und für Arbeitssuchende aus dem Ausland.",
    ),
    when: t("Iglu: mid-November to mid-April.", "Iglu: Mitte November bis Mitte April."),
    url: `${SIEBER}/notschlafstellen/`,
    source: `${SIEBER}/notschlafstellen/`,
  },
  {
    id: "help-kaeltepatrouille",
    name: "Kältepatrouille (Sozialwerk Pfarrer Sieber)",
    needs: ["sleep"],
    does: t(
      "Goes out to people sleeping rough in the cold. Call them if you see someone who needs help.",
      "Sucht Menschen auf, die in der Kälte draussen schlafen. Rufen Sie an, wenn Sie jemanden in Not sehen.",
    ),
    when: t(
      "Every night 22:00 to 4:00, from 1 November to 30 April.",
      "Täglich von 22 bis 4 Uhr, vom 1. November bis 30. April.",
    ),
    phone: "079 916 18 10",
    url: `${SIEBER}/`,
    source: `${SIEBER}/`,
  },
  {
    id: "help-sieber-beratung",
    name: "Sozialberatung Sozialwerk Pfarrer Sieber",
    needs: ["money"],
    does: t(
      "Quick help in a crisis: with paperwork, with claiming what you are entitled to, with going to an office, and with emergency aid.",
      "Schnelle Hilfe in Notlagen: bei Papierkram, beim Durchsetzen von Ansprüchen, beim Gang aufs Amt und mit Nothilfe.",
    ),
    when: t(
      "Monday, Tuesday, Wednesday and Friday 8:30 to 11:00 and 13:30 to 15:00, Thursday 8:30 to 11:00.",
      "Montag, Dienstag, Mittwoch und Freitag 8.30 bis 11.00 und 13.30 bis 15.00 Uhr, Donnerstag 8.30 bis 11.00 Uhr.",
    ),
    where: "Konradstrasse 62, 8005 Zürich",
    phone: "044 537 58 10",
    url: `${SIEBER}/was-wir-tun/auffangen/sozialberatung/`,
    source: `${SIEBER}/was-wir-tun/auffangen/sozialberatung/`,
  },
  {
    id: "help-schuldenberatung",
    name: "Schuldenberatung Kanton Zürich",
    needs: ["money"],
    does: t(
      "Answers questions about debts on the phone and advises in person where that helps.",
      "Beantwortet Fragen zu Schulden am Telefon und berät je nach Situation persönlich.",
    ),
    terms: t(
      "The hotline 0800 708 708 is free. Appointments are made by phone, not by email.",
      "Die Hotline 0800 708 708 ist kostenlos. Termine gibt es telefonisch, nicht per Mail.",
    ),
    when: t("Monday to Thursday, 10:00 to 13:00.", "Montag bis Donnerstag, 10.00 bis 13.00 Uhr."),
    phone: "043 333 36 86",
    url: "https://www.schulden-zh.ch/",
    source: "https://www.schulden-zh.ch/",
  },
  {
    id: "help-meditrina",
    name: "Meditrina (SRK Zürich)",
    needs: ["doctor", "papers"],
    does: t(
      "A doctor's practice for people without papers or insurance, in several languages and in confidence.",
      "Eine Arztpraxis für Sans-Papiers ohne Krankenversicherung, vertraulich und in mehreren Sprachen.",
    ),
    terms: t(
      "Free, no appointment needed. Others who have trouble getting care are advised and treated when it is urgent. Outside specialists cost money.",
      "Kostenlos und ohne Voranmeldung. Wer aus anderen Gründen schwer zu einer Behandlung kommt, wird beraten und bei dringenden Problemen behandelt. Externe Abklärungen kosten.",
    ),
    when: t(
      "Monday, Wednesday and Friday, 9:00 to 12:00 and 13:30 to 17:00.",
      "Montag, Mittwoch und Freitag, 9.00 bis 12.00 und 13.30 bis 17.00 Uhr.",
    ),
    where: "Weinbergstrasse 160, 8006 Zürich",
    phone: "044 360 28 72",
    url: "https://www.srk-zuerich.ch/meditrina",
    source: "https://www.srk-zuerich.ch/meditrina",
  },
  {
    id: "help-mieterverband",
    name: "Mieterinnen- und Mieterverband Zürich",
    needs: ["rent"],
    does: t(
      "Advises its members on everything about renting, helps at the handover of a flat and finds them a lawyer.",
      "Berät Mitglieder in allen mietrechtlichen Fragen, hilft bei der Wohnungsabgabe und vermittelt anwaltliche Vertretung.",
    ),
    terms: t(
      "For members. The online guide, checklists and sample letters are free for everyone.",
      "Für Mitglieder. Online-Ratgeber, Checklisten und Musterbriefe sind gratis für alle.",
    ),
    url: "https://www.mieterverband.ch/mv-zh/",
    source: "https://www.mieterverband.ch/mv-zh/",
  },
  {
    id: "help-spaz",
    name: "Sans-Papiers Anlaufstelle Zürich (SPAZ)",
    needs: ["papers"],
    does: t(
      "Advises people without a residence status, in several languages. It cannot find anyone a place to live.",
      "Berät Menschen ohne geregelten Aufenthalt, in mehreren Sprachen. Wohnraum kann sie nicht vermitteln.",
    ),
    when: t(
      "By appointment. Call Monday or Wednesday 10:00 to 12:00 or Thursday 14:00 to 16:00, or write on WhatsApp to 077 526 71 43.",
      "Nach Vereinbarung. Anrufen am Montag oder Mittwoch 10 bis 12 Uhr oder Donnerstag 14 bis 16 Uhr, oder per WhatsApp an 077 526 71 43.",
    ),
    phone: "043 960 87 77",
    url: "https://sans-papiers-zuerich.ch/",
    source: "https://sans-papiers-zuerich.ch/",
  },
  {
    id: "help-freiplatzaktion",
    name: "Freiplatzaktion Zürich",
    needs: ["papers"],
    does: t(
      "Free, independent legal advice on asylum and migration.",
      "Kostenlose, unabhängige Rechtsberatung zu Asyl und Migration.",
    ),
    terms: t(
      "Sign up on the spot, not by phone. Bring letters and decisions from the authorities.",
      "Anmeldung nur vor Ort, nicht telefonisch. Briefe und Entscheide der Behörden mitbringen.",
    ),
    when: t(
      "Every second Monday at 8:30. The next date is on their page.",
      "Jeden zweiten Montag um 8.30 Uhr. Das nächste Datum steht auf der Website.",
    ),
    where: "Dienerstrasse 59, 8004 Zürich",
    url: "https://freiplatzaktion.ch/",
    source: "https://freiplatzaktion.ch/",
  },
  {
    id: "help-frauenhaus",
    name: "Frauenhaus Zürich",
    needs: ["violence"],
    does: t(
      "A safe place for women and their children, at a secret address, and advice. They come and fetch you, at night too.",
      "Ein sicherer Ort für Frauen und ihre Kinder, an geheimer Adresse, und Beratung. Sie werden abgeholt, auch nachts.",
    ),
    when: t("Day and night.", "Tag und Nacht."),
    phone: "044 350 04 04",
    url: "https://frauenhaus-zhv.ch/",
    source: "https://frauenhaus-zhv.ch/",
  },
  {
    id: "help-pro-senectute",
    name: "Pro Senectute Kanton Zürich",
    needs: ["age", "money"],
    does: t(
      "Advises older people on pensions, supplementary benefits, housing and money, in a centre, by phone, by video or at home. It can help with money too.",
      "Berät ältere Menschen zu AHV, Zusatzleistungen, Wohnen und Geld, im Center, am Telefon, per Video oder zu Hause. Nach Möglichkeit hilft sie auch finanziell.",
    ),
    terms: t("Free for people living at home.", "Kostenlos für alle, die zu Hause leben."),
    url: "https://pszh.ch/beratung/sozialberatung/",
    source: "https://pszh.ch/beratung/sozialberatung/",
  },
  {
    id: "help-tax-pro-senectute",
    name: "Pro Senectute Kanton Zürich",
    needs: ["taxes"],
    does: t(
      "Trained volunteers fill in the tax return for people from 60, at a service centre or from the papers you send by post.",
      "Geschulte Freiwillige füllen die Steuererklärung für Menschen ab 60 aus, im Dienstleistungscenter oder mit den Unterlagen, die Sie per Post schicken.",
    ),
    terms: t(
      "The price depends on income and wealth; its page has a calculator.",
      "Der Preis richtet sich nach Einkommen und Vermögen; auf der Website gibt es einen Tarifrechner.",
    ),
    url: "https://pszh.ch/administration/steuererklaerungsdienst/",
    source: "https://pszh.ch/administration/steuererklaerungsdienst/",
  },
  {
    id: "help-tax-zkb",
    name: "Zürcher Kantonalbank",
    needs: ["taxes"],
    business: true,
    does: t(
      "Its tax advisers fill in the return and deal with the tax office for you.",
      "Die Steuerberatung der Bank füllt die Erklärung aus und regelt alles mit dem Steueramt.",
    ),
    terms: t(
      "From CHF 500, with a home of your own from CHF 650, plus VAT.",
      "Ab CHF 500, mit Eigenheim ab CHF 650, zuzüglich Mehrwertsteuer.",
    ),
    url: "https://www.zkb.ch/steuermandat",
    source: "https://www.zkb.ch/steuermandat",
  },
];

/** The city's own services that need no application. */
export const ZURICH_CITY_HELPERS: readonly Helper[] = [
  {
    id: "help-skif-protector",
    name: "Skif Protector",
    needs: ["safety"],
    business: true,
    ours: true,
    does: t(
      "Somebody calm and vetted who goes with you: on the way home, for an evening or on a difficult day.",
      "Jemand Ruhiges und Geprüftes, der Sie begleitet: auf dem Heimweg, abends oder in einer schwierigen Zeit.",
    ),
    terms: t(
      "New. There is no fixed price: you get one for your request. Nobody can come at once, so ask early.",
      "Neu. Es gibt keinen festen Preis: Sie bekommen einen für Ihre Anfrage. Sofort kann niemand kommen, fragen Sie früh.",
    ),
    url: "https://skif.orangecat.ch/protectors",
    source: "https://skif.orangecat.ch/protectors",
  },
  {
    id: "help-notschlafstellen",
    name: "Notschlafstellen der Stadt Zürich",
    needs: ["sleep"],
    official: true,
    does: t(
      "A bed, food and a place to wash for one night, all year round. Staff also help you look for something lasting.",
      "Bett, Verpflegung und Waschgelegenheit für eine Nacht, das ganze Jahr. Das Personal hilft auch bei der Suche nach einer dauerhaften Lösung.",
    ),
    terms: t(
      "Free and without registering, for homeless people from the city. One house for men, one for women (Gerechtigkeitsgasse).",
      "Kostenlos und ohne Voranmeldung, für Obdachlose aus der Stadt. Ein Haus für Männer, eines für Frauen (Gerechtigkeitsgasse).",
    ),
    when: t(
      "October to March from 20:30, April to September from 21:00. Let in until 0:30.",
      "Oktober bis März ab 20.30 Uhr, April bis September ab 21 Uhr. Einlass bis 0.30 Uhr.",
    ),
    where: "Rosengartenstrasse (Männer), Gerechtigkeitsgasse (Frauen), Zürich",
    url: "https://www.stadt-zuerich.ch/notschlafstelle",
    source: "https://www.stadt-zuerich.ch/notschlafstelle",
  },
  {
    id: "help-ohne-krankenkasse",
    name: "Medizinische Versorgung ohne Krankenversicherung (Stadt Zürich)",
    needs: ["doctor"],
    official: true,
    does: t(
      "Where in the city you get medical help without insurance, in many languages.",
      "Wo Sie in der Stadt ohne Krankenkasse medizinische Hilfe bekommen, in vielen Sprachen.",
    ),
    url: "https://www.stadt-zuerich.ch/nkv",
    source: "https://www.stadt-zuerich.ch/nkv",
  },
  {
    id: "help-tax-counter",
    name: "Steueramt der Stadt Zürich, Schalter",
    needs: ["taxes"],
    official: true,
    does: t(
      "Fills in the return with you at the counter, free of charge, if you live on social assistance or an IV pension.",
      "Füllt die Steuererklärung am Schalter kostenlos mit Ihnen aus, wenn Sie Sozialhilfe oder eine IV-Rente erhalten.",
    ),
    terms: t(
      "So says the Salvation Army's advice centre in Zürich (April 2026). Call first.",
      "Laut der Sozialberatung der Heilsarmee Zürich (April 2026). Rufen Sie vorher an.",
    ),
    where: "Werdstrasse 75, 8004 Zürich",
    phone: "044 412 33 11",
    url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/fd/sst.html",
    source:
      "https://sozialberatung-zuerich.heilsarmee.ch/wp-content/uploads/sites/151/2026/04/7.3.-Steuern-ausfuellen.pdf",
  },
  {
    id: "help-tax-info-shop",
    name: "Info Shop, OJA Zürich",
    needs: ["taxes"],
    does: t(
      "Helps young people from 18 to 25 who live in the city to fill in their tax return, free of charge.",
      "Hilft jungen Menschen von 18 bis 25 Jahren aus der Stadt kostenlos beim Ausfüllen der Steuererklärung.",
    ),
    terms: t("Make an appointment on its page.", "Termin über die Website vereinbaren."),
    url: "https://www.info-shop.ch/tipps/steuererklaerung-ausfuellen/",
    source: "https://www.info-shop.ch/tipps/steuererklaerung-ausfuellen/",
  },
];

export const LIECHTENSTEIN_HELPERS: readonly Helper[] = [
  SKIF_PLAN,
  TISCHLEIN_DECK_DICH,
  {
    id: "help-li-caritas",
    name: "Caritas Liechtenstein: Sozialberatung",
    needs: ["money", "sleep"],
    does: t(
      "Advice in hard times: money, family, work, health, and dealing with offices and insurances. It helps with money in an acute emergency.",
      "Beratung in schwierigen Lagen: Geld, Familie, Arbeit, Gesundheit und der Umgang mit Behörden und Versicherungen. In akuten Engpässen hilft sie auch finanziell.",
    ),
    terms: t("Free and in confidence, by appointment.", "Kostenlos und vertraulich, mit Termin."),
    where: "Landstrasse 25, 9494 Schaan",
    phone: "+423 340 53 02",
    url: `${CARITAS_LI}/22/sozialberatung`,
    source: `${CARITAS_LI}/22/sozialberatung`,
  },
  {
    id: "help-li-schulden",
    name: "Caritas Liechtenstein: Schuldenberatung",
    needs: ["money"],
    does: t(
      "Goes through income, spending and debts with you and works out a plan you can keep.",
      "Geht Einnahmen, Ausgaben und Schulden mit Ihnen durch und erarbeitet eine tragfähige Lösung.",
    ),
    terms: t("In confidence, by appointment.", "Vertraulich, mit Termin."),
    phone: "+423 340 53 04",
    url: `${CARITAS_LI}/24/schuldenberatung`,
    source: `${CARITAS_LI}/24/schuldenberatung`,
  },
  {
    id: "help-li-kulturlegi",
    name: "KulturLegi Liechtenstein",
    needs: ["money"],
    does: t(
      "A free card that makes culture, sport and courses cheaper.",
      "Ein kostenloser Ausweis, mit dem Kultur, Sport und Bildung weniger kosten.",
    ),
    terms: t(
      "For adults, and children from five, who can show that they live at or below the subsistence level. The form is on the page.",
      "Für Erwachsene und Kinder ab fünf Jahren, die nachweislich am oder unter dem Existenzminimum leben. Das Formular steht auf der Seite.",
    ),
    url: `${CARITAS_LI}/26/kulturlegi`,
    source: `${CARITAS_LI}/26/kulturlegi`,
  },
  {
    id: "help-li-frauenhaus",
    name: "Frauenhaus Liechtenstein",
    needs: ["violence"],
    does: t(
      "Shelter and advice for women, with or without children. They also stand by you in criminal and civil proceedings.",
      "Schutz und Beratung für Frauen, mit oder ohne Kinder. Auch Begleitung in straf- und zivilrechtlichen Verfahren.",
    ),
    terms: t(
      "Free and in confidence, whether or not you want to stay there.",
      "Kostenlos und vertraulich, auch ohne Eintritt ins Frauenhaus.",
    ),
    when: t("Day and night.", "Tag und Nacht."),
    phone: "+423 380 02 03",
    url: "https://www.frauenhaus.li/",
    source: "https://www.frauenhaus.li/",
  },
  {
    id: "help-li-infra",
    name: "infra, Informations- und Beratungsstelle für Frauen",
    needs: ["separation"],
    does: t(
      "A first talk with a lawyer about your rights. Couples who agree on the divorce can come together.",
      "Ein erstes Gespräch mit einer Anwältin über Ihre Rechte. Paare, die sich einvernehmlich scheiden lassen, können gemeinsam kommen.",
    ),
    terms: t(
      "Free, for women of any age and origin. There can be a wait.",
      "Kostenlos, für Frauen jeden Alters und jeder Herkunft. Es kann Wartezeiten geben.",
    ),
    url: "https://www.infra.li/information-und-beratung/rechtsberatung",
    source: "https://www.infra.li/information-und-beratung/rechtsberatung",
  },
  {
    id: "help-li-lanv",
    name: "LANV, Liechtensteinischer ArbeitnehmerInnenverband",
    needs: ["work"],
    does: t(
      "The country's union. It negotiates wages, and its pages explain employment law and the collective agreements.",
      "Die Gewerkschaft im Land. Sie verhandelt Löhne und erklärt auf ihrer Website Arbeitsrecht und Gesamtarbeitsverträge.",
    ),
    where: "Dorfstrasse 24, 9495 Triesen",
    phone: "+423 399 38 38",
    url: "https://www.lanv.li/",
    source: "https://www.lanv.li/",
  },
  {
    id: "help-li-familienhilfe",
    name: "Familienhilfe Liechtenstein",
    needs: ["age"],
    does: t(
      "Care, help in the household and meals brought to your home, for people of any age.",
      "Pflege, Betreuung, Hilfe im Haushalt und Mahlzeitendienst zu Hause, für Menschen jeden Alters.",
    ),
    where: "Schwefelstrasse 14, Vaduz",
    phone: "+423 236 00 66",
    url: "https://www.familienhilfe.li/",
    source: "https://www.familienhilfe.li/",
  },
  TISCHLEIN_GIVE,
];

/** The first things a place's page offers, in the order of ./demand.ts: for each, its dealing at every level. */
export const MOST_NEEDED: readonly (readonly string[])[] = DEMAND.filter((d) => d.front).map(
  (d) => d.dealings,
);
