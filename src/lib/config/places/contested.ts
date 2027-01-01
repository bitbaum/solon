/**
 * Contested places, compared question by question (design:
 * docs/design/2026-11-contested-law.md). Who governs a place and who claims it
 * is stated once, in `src/lib/config/world.ts` (`claimedBy`); this file adds,
 * for a claimed place, what each side's own text says on the same questions.
 *
 * Nothing here is Solon's summary of the law. A provision is the words of the
 * text, in their language, with a translation, and the page they were read on;
 * `pnpm run statistics:verify` re-reads every page and fails when its words are
 * gone. A question nobody has read for a side is a gap with what would fill it,
 * never a blank. The topics are the same for every place, so every comparison
 * has one shape.
 */
import { bodyPublisher, bodySite } from "@/lib/config/bodies";
import { defineContests, defineContestTopics } from "@/lib/places/contested";
import { LEVANT_CONTESTS } from "./contests/levant";

/** The questions every contested place is asked, in this order. */
export const CONTEST_TOPICS = defineContestTopics([
  {
    key: "territory",
    label: {
      en: "The territory",
      de: "Das Gebiet",
      fr: "Le territoire",
      it: "Il territorio",
      ru: "Территория",
      zh: "领土",
      ja: "領域",
      ko: "영토",
    },
    question: {
      en: "What territory does the text say the state consists of, and can it be changed?",
      de: "Aus welchem Gebiet besteht der Staat nach dem Text, und kann es geändert werden?",
      fr: "De quel territoire le texte dit-il que l'État se compose, et peut-il être modifié ?",
      it: "Di quale territorio il testo dice che lo Stato è composto, e può essere modificato?",
      ru: "Из какой территории, согласно тексту, состоит государство и может ли она быть изменена?",
      zh: "文本规定国家由哪些领土组成？领土能否变更？",
      ja: "条文は国家がどの領域から成ると定めていますか。それは変更できますか。",
      ko: "이 문서는 국가가 어떤 영토로 이루어진다고 규정하며, 그것은 변경될 수 있습니까?",
    },
  },
  {
    key: "lawmaking",
    label: {
      en: "Who may propose a law",
      de: "Wer ein Gesetz vorschlagen darf",
      fr: "Qui peut proposer une loi",
      it: "Chi può proporre una legge",
      ru: "Кто может предложить закон",
      zh: "谁可以提出法律",
      ja: "誰が法律を提案できるか",
      ko: "누가 법률을 제안할 수 있는가",
    },
    question: {
      en: "Who has the right to put a bill before the legislature, and can citizens do it themselves?",
      de: "Wer darf dem Parlament einen Gesetzesentwurf vorlegen, und können Bürgerinnen und Bürger das selbst tun?",
      fr: "Qui a le droit de soumettre un projet de loi au parlement, et les citoyens peuvent-ils le faire eux-mêmes ?",
      it: "Chi ha il diritto di presentare un progetto di legge al parlamento, e i cittadini possono farlo da sé?",
      ru: "Кто вправе внести законопроект в парламент и могут ли граждане сделать это сами?",
      zh: "谁有权向立法机关提出法律草案？公民能否自己提出？",
      ja: "誰が立法機関に法案を提出する権利を持ちますか。市民が自ら提出できますか。",
      ko: "누가 입법기관에 법안을 제출할 권리를 가지며, 시민이 직접 제출할 수 있습니까?",
    },
  },
  {
    key: "taxes",
    label: {
      en: "Taxes",
      de: "Steuern",
      fr: "Impôts",
      it: "Imposte",
      ru: "Налоги",
      zh: "税收",
      ja: "税金",
      ko: "세금",
    },
    question: {
      en: "At what rates are a person's income, a company's profit and a sale taxed?",
      de: "Zu welchen Sätzen werden das Einkommen einer Person, der Gewinn eines Unternehmens und ein Verkauf besteuert?",
      fr: "À quels taux sont imposés le revenu d'une personne, le bénéfice d'une entreprise et une vente ?",
      it: "Con quali aliquote sono tassati il reddito di una persona, l'utile di un'impresa e una vendita?",
      ru: "По каким ставкам облагаются доход человека, прибыль компании и продажа?",
      zh: "个人所得、公司利润和销售分别按什么税率征税？",
      ja: "個人の所得、会社の利益、販売にはそれぞれどの税率で課税されますか。",
      ko: "개인의 소득, 회사의 이윤, 판매에는 각각 어떤 세율로 과세됩니까?",
    },
  },
  {
    key: "citizenship",
    label: {
      en: "Citizenship",
      de: "Staatsbürgerschaft",
      fr: "Citoyenneté",
      it: "Cittadinanza",
      ru: "Гражданство",
      zh: "国籍",
      ja: "国籍",
      ko: "국적",
    },
    question: {
      en: "May a citizen hold another citizenship, and can citizenship be taken away?",
      de: "Darf eine Bürgerin oder ein Bürger eine weitere Staatsbürgerschaft haben, und kann die Staatsbürgerschaft entzogen werden?",
      fr: "Un citoyen peut-il avoir une autre citoyenneté, et peut-on lui retirer la sienne ?",
      it: "Un cittadino può avere un'altra cittadinanza, e la cittadinanza può essere tolta?",
      ru: "Может ли гражданин иметь другое гражданство и может ли он быть лишён гражданства?",
      zh: "公民能否拥有另一国籍？国籍能否被剥夺？",
      ja: "市民は他の国籍を持つことができますか。国籍を剥奪されることはありますか。",
      ko: "시민이 다른 국적을 보유할 수 있으며, 국적이 박탈될 수 있습니까?",
    },
  },
  {
    key: "movement",
    label: {
      en: "Moving and leaving",
      de: "Bewegen und Ausreisen",
      fr: "Circuler et partir",
      it: "Circolare e partire",
      ru: "Передвижение и выезд",
      zh: "迁徙与出境",
      ja: "移動と出国",
      ko: "이주와 출국",
    },
    question: {
      en: "May a person move freely, leave the country and come back?",
      de: "Darf man sich frei bewegen, das Land verlassen und zurückkehren?",
      fr: "Peut-on circuler librement, quitter le pays et y revenir ?",
      it: "Si può circolare liberamente, lasciare il paese e tornare?",
      ru: "Можно ли свободно передвигаться, выезжать из страны и возвращаться?",
      zh: "一个人能否自由迁徙、出境并返回？",
      ja: "人は自由に移動し、出国し、戻ってくることができますか。",
      ko: "사람이 자유롭게 이주하고, 출국했다가 돌아올 수 있습니까?",
    },
  },
  {
    key: "defence",
    label: {
      en: "Defence and service",
      de: "Verteidigung und Dienst",
      fr: "Défense et service",
      it: "Difesa e servizio",
      ru: "Защита и служба",
      zh: "国防与服役",
      ja: "防衛と役務",
      ko: "국방과 복무",
    },
    question: {
      en: "Does the text make defence a duty, and who decides how service is done?",
      de: "Macht der Text die Verteidigung zur Pflicht, und wer bestimmt, wie Dienst geleistet wird?",
      fr: "Le texte fait-il de la défense un devoir, et qui décide comment le service est accompli ?",
      it: "Il testo fa della difesa un dovere, e chi decide come si presta servizio?",
      ru: "Делает ли текст защиту обязанностью и кто определяет порядок прохождения службы?",
      zh: "文本是否规定国防为义务？由谁决定如何服役？",
      ja: "条文は防衛を義務としていますか。役務の方法は誰が決めますか。",
      ko: "이 문서는 국방을 의무로 규정합니까? 복무 방식은 누가 결정합니까?",
    },
  },
]);

const READ = "2026-11-10";

const SO_CONSTITUTION = {
  publisher: bodyPublisher(
    "rso.parliament",
    "the Constitution of the Republic of South Ossetia, as read",
  ),
  url: "https://parliamentrso.org/node/3567",
  read: READ,
  expect: [
    "Республика Южная Осетия состоит из пяти административно-территориальных единиц",
    "Территория Республики Южная Осетия неприкосновенна и неотчуждаема",
    "Территория, статус и границы Республики Южная Осетия не могут быть изменены",
    "Республика Южная Осетия имеет свое гражданство",
    "не может быть лишен гражданства или права на его изменение",
    "В Республике Южная Осетия допускается двойное гражданство",
    "Каждый имеет право выезжать за пределы Республики Южная Осетия",
    "право беспрепятственного возвращения в Республику Южная Осетия",
    "Защита Отечества - священный долг каждого гражданина Республики Южная Осетия",
    "обязан защищать интересы государства",
    "Право законодательной инициативы принадлежит Президенту Республики Южная Осетия, депутатам Парламента Республики Южная Осетия",
  ],
};

const GE_CONSTITUTION = {
  publisher:
    "Constitute Project: Georgia's Constitution of 1995 with Amendments through 2018, English translation, as read",
  url: "https://www.constituteproject.org/constitution/Georgia_2018",
  read: READ,
  expect: [
    "Article 1. State sovereignty",
    "including the Autonomous Soviet Socialist Republic of Abkhazia and the former Autonomous Region of South Ossetia",
    "The alienation of the territory of the state of Georgia shall be prohibited",
    "Article 7. Basis of territorial arrangement",
    "after the complete restoration of the jurisdiction of Georgia over the entire territory of the country",
    "Article 14. Freedom of movement",
    "and to leave Georgia freely",
    "A citizen of Georgia shall be able to enter Georgia freely",
    "Article 32. Citizenship of Georgia",
    "the conditions for holding citizenship of another state by a citizen of Georgia shall be determined by the organic law",
    "The deprivation of citizenship shall be inadmissible",
    "Article 45. Law making and procedures for decision-making",
    "and not less than 25 000 voters shall have the right of legislative initiative",
    "Article 70. Defence Forces",
    "The procedure for performing military service shall be determined by law",
  ],
};

const SO_TAX_CODE_PAGE = {
  publisher: bodyPublisher(
    "rso.parliament",
    "the page for the Tax Code of the Republic of South Ossetia, Part Two, as read",
  ),
  url: "https://parliamentrso.org/node/5469",
  read: READ,
  expect: ["Налоговый кодекс Республики Южная Осетия. Часть вторая", "Текст кодекса скачать тут"],
};

/**
 * The code's text is a Word file the page links ("Текст кодекса скачать тут"): 3,724,800 bytes,
 * sha256 230b30c4ad7ceab3a5d139698338ed8c623b2f10dd6922902fc10c79e4cf6672 on 2026-11-10 and
 * again on 2026-12-29. Solon's reader cuts it into Art. 146 to 469 (`law/text/attached.ts`,
 * `so-text.ts`), and the register keeps the file's hash and address with the version read from
 * it. The weekly check cannot read a Word file, so it checks the page that links it.
 */
const SO_TAX_CODE_FILE = {
  publisher: bodyPublisher(
    "rso.parliament",
    "the Tax Code of the Republic of South Ossetia, Part Two, the Word file the page links, as read",
  ),
  url: "https://parliamentrso.org/sites/default/files/sites/default/files/source_images/nalogovyy_kodeks_respubliki_yuzhnaya_osetiya_ch.2_ispr_parl_0.doc",
  read: READ,
  unchecked: true as const,
};

const PWC = (path: string, expect: string[]) => ({
  publisher: `PwC Worldwide Tax Summaries: Georgia (reviewed 2 September 2026), a summary of the law and not the law, as read`,
  url: `https://taxsummaries.pwc.com/georgia/${path}`,
  read: READ,
  expect,
});
const GE_PIT = PWC("individual/taxes-on-personal-income", [
  "Personal income is subject to a flat tax rate of 20%",
]);
const GE_CIT = PWC("corporate/taxes-on-corporate-income", [
  "The CIT rate is a flat 15%",
  "Georgia adopted the Estonian model of CIT, under which retained profits are no longer taxable until they are distributed",
]);
const GE_VAT = PWC("corporate/other-taxes", ["The standard VAT rate is 18%"]);

/** The South Ossetian Constitution as Solon's register holds it: the Parliament's node 3567. */
const soAct = { authority: "rso", scheme: "publisher_ref", value: "parliamentrso:3567" };
/** The Tax Code, Part Two, as Solon's register holds it: the Parliament's node 5469. */
const soTaxCode = { authority: "rso", scheme: "publisher_ref", value: "parliamentrso:5469" };
const GE_TRANSLATOR = "Constitute Project (English translation; the authentic text is in Georgian)";

const READ_AREAS = "2026-12-01";

/**
 * The Constitution of Ukraine on the Verkhovna Rada's site (zakon.rada.gov.ua), the edition of
 * 1 January 2020 that the site marks in force on the day read. Solon holds the same constitution
 * from the Constitutional Court's copy (`plan:UA:constitution`), so each quote opens its article.
 */
const UA_CONSTITUTION = {
  publisher:
    "Verkhovna Rada of Ukraine: the Constitution of Ukraine, edition of 1 January 2020, in force, as read",
  url: "https://zakon.rada.gov.ua/laws/show/254%D0%BA/96-%D0%B2%D1%80",
  read: READ_AREAS,
  expect: [
    "Суверенітет України поширюється на всю її територію",
    "Територія України в межах існуючого кордону є цілісною і недоторканною",
    "Виключно всеукраїнським референдумом вирішуються питання про зміну території України",
    "До складу України входять: Автономна Республіка Крим",
    "Автономна Республіка Крим є невід'ємною складовою частиною України",
  ],
};
const uaAct = { authority: "ua", scheme: "publisher_ref", value: "plan:UA:constitution" };

/**
 * The Constitution of the Russian Federation in Garant's consolidated copy, one page an article,
 * which Garant states follows the official publication of 6 October 2022; the official portals
 * did not answer Solon's reader on the day read. Solon holds the constitution from
 * ru.wikisource.org's copy (`plan:RU:constitution`), so each quote opens its article.
 */
const garant = (article: string, path: string, expect: string[]) => ({
  publisher: `Garant: the Constitution of the Russian Federation, Art. ${article}, consolidated copy (not the official publication), as read`,
  url: `https://base.garant.ru/10103000/${path}/`,
  read: READ_AREAS,
  expect,
});
const RU_ART_65 = garant("65", "d4d1c020f5ac1ff694cd399cf1a90fc2", [
  "В составе Российской Федерации находятся субъекты Российской Федерации",
]);
const RU_ART_67 = garant("67", "c7672a3a2e519cd7f61a089671f759ae", [
  "Российская Федерация обеспечивает защиту своего суверенитета и территориальной целостности",
]);
const ruAct = { authority: "ru", scheme: "publisher_ref", value: "plan:RU:constitution" };

/** A federal constitutional law admitting a subject, its Art. 3 on Garant (a copy, as above). */
const fkz = (doc: string, title: string, expect: string[]) => ({
  publisher: `Garant: ${title}, Art. 3, consolidated copy (not the official publication), as read`,
  url: `https://base.garant.ru/${doc}/5ac206a89ea76855804609cd950fcaf7/`,
  read: READ_AREAS,
  expect,
});

type Side = "ukraine" | "russia";
const provision = (
  topic: string,
  side: Side,
  label: string,
  article: string | null,
  text: string,
  en: string,
  evidence: ReturnType<typeof garant>,
) => ({
  topic,
  side,
  label,
  act: article ? (side === "ukraine" ? uaAct : ruAct) : null,
  provision: article,
  quote: {
    text,
    lang: side === "ukraine" ? "uk" : "ru",
    translation: { en },
    evidence: [evidence],
  },
});

/** What each constitution says on the questions every contest asks, the same for every area. */
const SHARED_PROVISIONS = [
  provision(
    "territory",
    "ukraine",
    "Constitution, Art. 2",
    "art_2",
    "Суверенітет України поширюється на всю її територію. Україна є унітарною державою.\nТериторія України в межах існуючого кордону є цілісною і недоторканною.",
    "The sovereignty of Ukraine extends throughout its entire territory. Ukraine is a unitary state.\nThe territory of Ukraine within its present border is indivisible and inviolable.",
    UA_CONSTITUTION,
  ),
  provision(
    "territory",
    "ukraine",
    "Constitution, Art. 73",
    "art_73",
    "Виключно всеукраїнським референдумом вирішуються питання про зміну території України.",
    "Issues of altering the territory of Ukraine are resolved exclusively by an all-Ukrainian referendum.",
    UA_CONSTITUTION,
  ),
  provision(
    "territory",
    "russia",
    "Constitution, Art. 67 part 2.1",
    "art_67",
    "2.1. Российская Федерация обеспечивает защиту своего суверенитета и территориальной целостности. Действия (за исключением делимитации, демаркации, редемаркации государственной границы Российской Федерации с сопредельными государствами), направленные на отчуждение части территории Российской Федерации, а также призывы к таким действиям не допускаются.",
    "2.1. The Russian Federation ensures the protection of its sovereignty and territorial integrity. Actions (except the delimitation, demarcation and redemarcation of the state border of the Russian Federation with neighbouring states) aimed at alienating part of the territory of the Russian Federation, and calls for such actions, are not permitted.",
    RU_ART_67,
  ),
  provision(
    "lawmaking",
    "ukraine",
    "Constitution, Art. 93",
    "art_93",
    "Право законодавчої ініціативи у Верховній Раді України належить Президентові України, народним депутатам України та Кабінету Міністрів України.",
    "The right of legislative initiative in the Verkhovna Rada of Ukraine belongs to the President of Ukraine, the People's Deputies of Ukraine and the Cabinet of Ministers of Ukraine.",
    { ...UA_CONSTITUTION, expect: ["Право законодавчої ініціативи у Верховній Раді"] },
  ),
  provision(
    "lawmaking",
    "russia",
    "Constitution, Art. 104 part 1",
    "art_104",
    "1. Право законодательной инициативы принадлежит Президенту Российской Федерации, Совету Федерации, сенаторам Российской Федерации, депутатам Государственной Думы, Правительству Российской Федерации, законодательным (представительным) органам субъектов Российской Федерации. Право законодательной инициативы принадлежит также Конституционному Суду Российской Федерации и Верховному Суду Российской Федерации по вопросам их ведения.",
    "1. The right of legislative initiative belongs to the President of the Russian Federation, the Federation Council, the senators of the Russian Federation, the deputies of the State Duma, the Government of the Russian Federation and the legislative (representative) bodies of the subjects of the Russian Federation. It also belongs to the Constitutional Court and the Supreme Court of the Russian Federation on matters within their competence.",
    garant("104", "f0919a1a5b9327ff53d0b0cd9f3489ec", [
      "Право законодательной инициативы принадлежит Президенту Российской Федерации",
    ]),
  ),
  provision(
    "citizenship",
    "ukraine",
    "Constitution, Art. 4 and 25",
    "art_25",
    "В Україні існує єдине громадянство. Підстави набуття і припинення громадянства України визначаються законом. […]\nГромадянин України не може бути позбавлений громадянства і права змінити громадянство.",
    "There is a single citizenship in Ukraine. The grounds for acquiring and terminating Ukrainian citizenship are determined by law. […]\nA citizen of Ukraine may not be deprived of citizenship or of the right to change citizenship.",
    { ...UA_CONSTITUTION, expect: ["Громадянин України не може бути позбавлений громадянства"] },
  ),
  provision(
    "citizenship",
    "russia",
    "Constitution, Art. 6",
    "art_6",
    "1. Гражданство Российской Федерации приобретается и прекращается в соответствии с федеральным законом, является единым и равным независимо от оснований приобретения. […]\n3. Гражданин Российской Федерации не может быть лишен своего гражданства или права изменить его.",
    "1. Citizenship of the Russian Federation is acquired and terminated in accordance with federal law, and is single and equal whatever the grounds on which it was acquired. […]\n3. A citizen of the Russian Federation may not be deprived of their citizenship or of the right to change it.",
    garant("6", "8b7b3c1c76e91f88d33c08b3736aa67a", [
      "Гражданин Российской Федерации не может быть лишен своего гражданства или права изменить его",
    ]),
  ),
  provision(
    "movement",
    "ukraine",
    "Constitution, Art. 33",
    "art_33",
    "Кожному, хто на законних підставах перебуває на території України, гарантується свобода пересування, вільний вибір місця проживання, право вільно залишати територію України, за винятком обмежень, які встановлюються законом.\nГромадянин України не може бути позбавлений права в будь-який час повернутися в Україну.",
    "Everyone lawfully present on the territory of Ukraine is guaranteed freedom of movement, free choice of place of residence and the right to leave the territory of Ukraine freely, except for restrictions established by law.\nA citizen of Ukraine may not be deprived of the right to return to Ukraine at any time.",
    { ...UA_CONSTITUTION, expect: ["право вільно залишати територію України"] },
  ),
  provision(
    "movement",
    "russia",
    "Constitution, Art. 27",
    "art_27",
    "1. Каждый, кто законно находится на территории Российской Федерации, имеет право свободно передвигаться, выбирать место пребывания и жительства.\n2. Каждый может свободно выезжать за пределы Российской Федерации. Гражданин Российской Федерации имеет право беспрепятственно возвращаться в Российскую Федерацию.",
    "1. Everyone lawfully present on the territory of the Russian Federation has the right to move freely and to choose a place to stay and to live.\n2. Everyone may freely leave the Russian Federation. A citizen of the Russian Federation has the right to return to the Russian Federation without hindrance.",
    garant("27", "3e01a7fa47957b2f627d012fe630f5c6", [
      "Каждый может свободно выезжать за пределы Российской Федерации",
    ]),
  ),
  provision(
    "defence",
    "ukraine",
    "Constitution, Art. 65",
    "art_65",
    "Захист Вітчизни, незалежності та територіальної цілісності України, шанування її державних символів є обов'язком громадян України.\nГромадяни відбувають військову службу відповідно до закону.",
    "Defence of the Motherland, of the independence and territorial integrity of Ukraine, and respect for its state symbols are the duty of the citizens of Ukraine.\nCitizens perform military service in accordance with the law.",
    { ...UA_CONSTITUTION, expect: ["Громадяни відбувають військову службу відповідно до закону"] },
  ),
  provision(
    "defence",
    "russia",
    "Constitution, Art. 59",
    "art_59",
    "1. Защита Отечества является долгом и обязанностью гражданина Российской Федерации.\n2. Гражданин Российской Федерации несет военную службу в соответствии с федеральным законом.\n3. Гражданин Российской Федерации в случае, если его убеждениям или вероисповеданию противоречит несение военной службы, а также в иных установленных федеральным законом случаях имеет право на замену ее альтернативной гражданской службой.",
    "1. Defence of the Fatherland is the duty and obligation of a citizen of the Russian Federation.\n2. A citizen of the Russian Federation performs military service in accordance with federal law.\n3. A citizen of the Russian Federation whose convictions or religion are contrary to military service, and in other cases federal law sets, has the right to replace it with alternative civilian service.",
    garant("59", "cfd6802f4ab1cd4e025322c20eb55836", [
      "Защита Отечества является долгом и обязанностью гражданина Российской Федерации",
    ]),
  ),
];

/** Constitution of Ukraine, Art. 133 part 2: the units of Ukraine, the same quote for every area. */
const UA_ART_133 = provision(
  "territory",
  "ukraine",
  "Constitution, Art. 133",
  "art_133",
  "До складу України входять: Автономна Республіка Крим, Вінницька, Волинська, Дніпропетровська, Донецька, Житомирська, Закарпатська, Запорізька, Івано-Франківська, Київська, Кіровоградська, Луганська, Львівська, Миколаївська, Одеська, Полтавська, Рівненська, Сумська, Тернопільська, Харківська, Херсонська, Хмельницька, Черкаська, Чернівецька, Чернігівська області, міста Київ та Севастополь.",
  "Ukraine is composed of: the Autonomous Republic of Crimea; Vinnytsia, Volyn, Dnipropetrovsk, Donetsk, Zhytomyr, Zakarpattia, Zaporizhzhia, Ivano-Frankivsk, Kyiv, Kirovohrad, Luhansk, Lviv, Mykolaiv, Odesa, Poltava, Rivne, Sumy, Ternopil, Kharkiv, Kherson, Khmelnytskyi, Cherkasy, Chernivtsi and Chernihiv oblasts; and the cities of Kyiv and Sevastopol.",
  UA_CONSTITUTION,
);

/** Constitution of the Russian Federation, Art. 65 part 1, the words naming one subject. */
const ruArt65 = (subject: string, en: string) =>
  provision(
    "territory",
    "russia",
    "Constitution, Art. 65 part 1",
    "art_65",
    `1. В составе Российской Федерации находятся субъекты Российской Федерации: […] ${subject} […]`,
    `1. The Russian Federation includes the subjects of the Russian Federation: […] ${en} […]`,
    { ...RU_ART_65, expect: [...RU_ART_65.expect, subject] },
  );

/** A federal constitutional law's Art. 3 on the subject's territory, quoted whole. */
const ruFkz = (
  label: string,
  doc: string,
  title: string,
  text: string,
  en: string,
  words: string,
) => provision("territory", "russia", label, null, text, en, fkz(doc, title, [words]));

const FKZ_2014 =
  "Federal Constitutional Law No. 6-FKZ of 21 March 2014 on admitting the Republic of Crimea to the Russian Federation and forming the new subjects the Republic of Crimea and the city of federal significance Sevastopol";
const FKZ_2014_ART_3 =
  "Статья 3. Пределы территории Республики Крым и территории города федерального значения Севастополя\n1. Пределы территории Республики Крым и территории города федерального значения Севастополя определяются границами территории Республики Крым и территории города федерального значения Севастополя, существовавшими на день принятия в Российскую Федерацию Республики Крым и образования в составе Российской Федерации новых субъектов.";
const FKZ_2014_ART_3_EN =
  "Article 3. The limits of the territory of the Republic of Crimea and of the territory of the city of federal significance Sevastopol\n1. The limits of the territory of the Republic of Crimea and of the territory of the city of federal significance Sevastopol are determined by the boundaries of the territory of the Republic of Crimea and of the territory of the city of federal significance Sevastopol that existed on the day of the admission of the Republic of Crimea to the Russian Federation and the formation of the new subjects within the Russian Federation.";

/** Each area: its name in Solon's words, each side's unit, and the lines that name it. */
const AREAS = [
  {
    place: "crimea",
    names: {
      en: "Crimea",
      de: "Krim",
      fr: "Crimée",
      it: "Crimea",
      ru: "Крым",
      zh: "克里米亚",
      ja: "クリミア",
      ko: "크림",
    },
    ukraine: "UA-43",
    russia: "91",
    lines: [
      UA_ART_133,
      provision(
        "territory",
        "ukraine",
        "Constitution, Art. 134",
        "art_134",
        "Автономна Республіка Крим є невід'ємною складовою частиною України і в межах повноважень, визначених Конституцією України, вирішує питання, віднесені до її відання.",
        "The Autonomous Republic of Crimea is an inseparable constituent part of Ukraine and, within the powers determined by the Constitution of Ukraine, decides the issues within its competence.",
        UA_CONSTITUTION,
      ),
      ruArt65("Республика Крым", "the Republic of Crimea"),
      ruFkz(
        "Federal Constitutional Law No. 6-FKZ of 21 March 2014, Art. 3",
        "70618342",
        FKZ_2014,
        FKZ_2014_ART_3,
        FKZ_2014_ART_3_EN,
        "Пределы территории Республики Крым",
      ),
    ],
  },
  {
    place: "sevastopol",
    names: {
      en: "Sevastopol",
      de: "Sewastopol",
      fr: "Sébastopol",
      it: "Sebastopoli",
      ru: "Севастополь",
      zh: "塞瓦斯托波尔",
      ja: "セヴァストポリ",
      ko: "세바스토폴",
    },
    ukraine: "UA-40",
    russia: "92",
    lines: [
      UA_ART_133,
      ruArt65(
        "Москва, Санкт-Петербург, Севастополь - города федерального значения",
        "Moscow, Saint Petersburg, Sevastopol: cities of federal significance",
      ),
      ruFkz(
        "Federal Constitutional Law No. 6-FKZ of 21 March 2014, Art. 3",
        "70618342",
        FKZ_2014,
        FKZ_2014_ART_3,
        FKZ_2014_ART_3_EN,
        "территории города федерального значения Севастополя",
      ),
    ],
  },
  {
    place: "donetsk-region",
    names: {
      en: "Donetsk region",
      de: "Region Donezk",
      fr: "région de Donetsk",
      it: "regione di Donec'k",
      ru: "Донецкий регион",
      zh: "顿涅茨克地区",
      ja: "ドネツク地域",
      ko: "도네츠크 지역",
    },
    ukraine: "UA-14",
    russia: "93",
    lines: [
      UA_ART_133,
      ruArt65("Донецкая Народная Республика", "the Donetsk People's Republic"),
      ruFkz(
        "Federal Constitutional Law No. 5-FKZ of 4 October 2022, Art. 3",
        "405381303",
        "Federal Constitutional Law No. 5-FKZ of 4 October 2022 on admitting the Donetsk People's Republic to the Russian Federation",
        "Статья 3. Пределы территории Донецкой Народной Республики\n1. Пределы территории Донецкой Народной Республики определяются границами территории Донецкой Народной Республики, установленными Конституцией Донецкой Народной Республики на день ее образования и на день принятия в Российскую Федерацию Донецкой Народной Республики и образования в составе Российской Федерации нового субъекта.",
        "Article 3. The limits of the territory of the Donetsk People's Republic\n1. The limits of the territory of the Donetsk People's Republic are determined by the boundaries of the territory of the Donetsk People's Republic established by the Constitution of the Donetsk People's Republic on the day of its formation and on the day of the admission of the Donetsk People's Republic to the Russian Federation and the formation of a new subject within the Russian Federation.",
        "Пределы территории Донецкой Народной Республики",
      ),
    ],
  },
  {
    place: "luhansk-region",
    names: {
      en: "Luhansk region",
      de: "Region Luhansk",
      fr: "région de Louhansk",
      it: "regione di Luhans'k",
      ru: "Луганский регион",
      zh: "卢甘斯克地区",
      ja: "ルハンスク地域",
      ko: "루한스크 지역",
    },
    ukraine: "UA-09",
    russia: "94",
    lines: [
      UA_ART_133,
      ruArt65("Луганская Народная Республика", "the Luhansk People's Republic"),
      ruFkz(
        "Federal Constitutional Law No. 6-FKZ of 4 October 2022, Art. 3",
        "405381307",
        "Federal Constitutional Law No. 6-FKZ of 4 October 2022 on admitting the Luhansk People's Republic to the Russian Federation",
        "Статья 3. Пределы территории Луганской Народной Республики\n1. Пределы территории Луганской Народной Республики определяются границами территории Луганской Народной Республики, установленными Конституцией Луганской Народной Республики на день ее образования и на день принятия в Российскую Федерацию Луганской Народной Республики и образования в составе Российской Федерации нового субъекта.",
        "Article 3. The limits of the territory of the Luhansk People's Republic\n1. The limits of the territory of the Luhansk People's Republic are determined by the boundaries of the territory of the Luhansk People's Republic established by the Constitution of the Luhansk People's Republic on the day of its formation and on the day of the admission of the Luhansk People's Republic to the Russian Federation and the formation of a new subject within the Russian Federation.",
        "Пределы территории Луганской Народной Республики",
      ),
    ],
  },
  {
    place: "zaporizhzhia-region",
    names: {
      en: "Zaporizhzhia region",
      de: "Region Saporischschja",
      fr: "région de Zaporijjia",
      it: "regione di Zaporižžja",
      ru: "Запорожский регион",
      zh: "扎波罗热地区",
      ja: "ザポリージャ地域",
      ko: "자포리자 지역",
    },
    ukraine: "UA-23",
    russia: "90",
    lines: [
      UA_ART_133,
      ruArt65("Запорожская область", "Zaporozhye oblast"),
      ruFkz(
        "Federal Constitutional Law No. 7-FKZ of 4 October 2022, Art. 3",
        "405381317",
        "Federal Constitutional Law No. 7-FKZ of 4 October 2022 on admitting Zaporozhye oblast to the Russian Federation",
        "Статья 3. Пределы территории Запорожской области\n1. Пределы территории Запорожской области определяются границами территории Запорожской области, существовавшими на день ее принятия в Российскую Федерацию и образования в составе Российской Федерации нового субъекта.",
        "Article 3. The limits of the territory of Zaporozhye oblast\n1. The limits of the territory of Zaporozhye oblast are determined by the boundaries of the territory of Zaporozhye oblast that existed on the day of its admission to the Russian Federation and the formation of a new subject within the Russian Federation.",
        "Пределы территории Запорожской области",
      ),
    ],
  },
  {
    place: "kherson-region",
    names: {
      en: "Kherson region",
      de: "Region Cherson",
      fr: "région de Kherson",
      it: "regione di Cherson",
      ru: "Херсонский регион",
      zh: "赫尔松地区",
      ja: "ヘルソン地域",
      ko: "헤르손 지역",
    },
    ukraine: "UA-65",
    russia: "95",
    lines: [
      UA_ART_133,
      ruArt65("Херсонская область", "Kherson oblast"),
      ruFkz(
        "Federal Constitutional Law No. 8-FKZ of 4 October 2022, Art. 3",
        "405381321",
        "Federal Constitutional Law No. 8-FKZ of 4 October 2022 on admitting Kherson oblast to the Russian Federation",
        "Статья 3. Пределы территории Херсонской области\n1. Пределы территории Херсонской области определяются границами территории Херсонской области, существовавшими на день ее принятия в Российскую Федерацию и образования в составе Российской Федерации нового субъекта.",
        "Article 3. The limits of the territory of Kherson oblast\n1. The limits of the territory of Kherson oblast are determined by the boundaries of the territory of Kherson oblast that existed on the day of its admission to the Russian Federation and the formation of a new subject within the Russian Federation.",
        "Пределы территории Херсонской области",
      ),
    ],
  },
];

const AREA_OPEN = {
  en: "Each side is quoted from its own texts: Ukraine from its Constitution as the Verkhovna Rada publishes it; the Russian Federation from its Constitution and the federal constitutional law that admitted the subject, in Garant's consolidated copy, because the official portals did not answer Solon's reader on the day these were read. Each text describes the extent of what it claims in its own terms, quoted above; Solon draws no line. Not read yet: who administers which part of the land, by a source that reports it; the statutes each constitution leaves the detail to; taxes on each side; and what each side's law says about documents and property made under the other's.",
  de: "Jede Seite wird aus ihren eigenen Texten zitiert: die Ukraine aus ihrer Verfassung, wie die Werchowna Rada sie veröffentlicht; die Russische Föderation aus ihrer Verfassung und dem föderalen Verfassungsgesetz, das das Subjekt aufnahm, in der konsolidierten Kopie von Garant, weil die amtlichen Portale Solons Leseprogramm am Tag der Lektüre nicht antworteten. Jeder Text beschreibt den Umfang dessen, was er beansprucht, mit eigenen Worten, oben zitiert; Solon zieht keine Linie. Noch nicht gelesen: wer welchen Teil des Landes verwaltet, nach einer Quelle, die darüber berichtet; die Gesetze, denen jede Verfassung die Einzelheiten überlässt; die Steuern auf jeder Seite; und was das Recht jeder Seite über Dokumente und Eigentum sagt, die nach dem Recht der anderen entstanden sind.",
  fr: "Chaque partie est citée d'après ses propres textes : l'Ukraine d'après sa Constitution telle que la Verkhovna Rada la publie ; la Fédération de Russie d'après sa Constitution et la loi constitutionnelle fédérale qui a admis le sujet, dans la copie consolidée de Garant, car les portails officiels n'ont pas répondu au lecteur de Solon le jour de la lecture. Chaque texte décrit l'étendue de ce qu'il revendique dans ses propres termes, cités ci-dessus ; Solon ne trace aucune ligne. Pas encore lus : qui administre quelle partie de la terre, d'après une source qui le rapporte ; les lois auxquelles chaque constitution renvoie le détail ; les impôts de chaque côté ; et ce que le droit de chaque partie dit des documents et biens établis sous le droit de l'autre.",
  it: "Ciascuna parte è citata dai propri testi: l'Ucraina dalla sua Costituzione come la pubblica la Verchovna Rada; la Federazione Russa dalla sua Costituzione e dalla legge costituzionale federale che ha ammesso il soggetto, nella copia consolidata di Garant, perché i portali ufficiali non hanno risposto al lettore di Solon il giorno della lettura. Ogni testo descrive l'estensione di ciò che rivendica con parole proprie, citate sopra; Solon non traccia alcuna linea. Non ancora letti: chi amministra quale parte della terra, secondo una fonte che lo riporti; le leggi a cui ciascuna costituzione rinvia i dettagli; le imposte di ciascuna parte; e ciò che il diritto di ciascuna parte dice di documenti e beni nati sotto il diritto dell'altra.",
  ru: "Каждая сторона процитирована по её собственным текстам: Украина — по её Конституции так, как её публикует Верховная Рада; Российская Федерация — по её Конституции и федеральному конституционному закону о принятии субъекта, в консолидированной копии «Гарант», потому что официальные порталы в день чтения не ответили программе Solon. Каждый текст описывает пределы того, на что претендует, своими словами, процитированными выше; Solon никаких линий не проводит. Пока не прочитаны: кто управляет какой частью земли — по источнику, который об этом сообщает; законы, которым каждая конституция оставляет подробности; налоги на каждой стороне; а также что право каждой стороны говорит о документах и собственности, оформленных по праву другой.",
};

const AREA_CONTESTS = AREAS.map((a) => ({
  place: a.place,
  area: { names: a.names },
  sides: [
    {
      key: "ukraine",
      role: "claims" as const,
      lawAuthority: "ua",
      country: "UA",
      unit: { scheme: "iso_3166_2", value: a.ukraine },
    },
    {
      key: "russia",
      role: "claims" as const,
      lawAuthority: "ru",
      country: "RU",
      unit: { scheme: "ru_subject_code", value: a.russia },
    },
  ],
  provisions: [...a.lines, ...SHARED_PROVISIONS],
  open: AREA_OPEN,
}));

/**
 * The scenario's sources, each opened on 2026-12-29 (the President's acts and statements of
 * 30 May, 21 June and 26 September 2022 on 2026-12-31). The Constitution of the Russian Federation
 * is Garant's consolidated copy at constitution.garant.ru, one page an article (the President's
 * site, kremlin.ru, carries the same text but answered Solon's reader only without encryption);
 * the treaty of 2015 is the copy South Ossetia's President publishes; the tax rates are the
 * Federal Tax Service's own pages on each tax, which summarise the Tax Code and name its articles.
 */
const READ_SCENARIO = "2026-12-29";
const ruToday = (article: string, path: string, expect: string[]) => ({
  publisher: `Garant: the Constitution of the Russian Federation, Art. ${article}, consolidated copy (not the official publication), as read`,
  url: `https://constitution.garant.ru/rf/chapter/${path}/`,
  read: READ_SCENARIO,
  expect,
});
const alania = (article: string, path: string, expect: string[]) => ({
  publisher: `Garant: the Constitution of the Republic of North Ossetia–Alania, Art. ${article}, consolidated copy (not the official publication), as read`,
  url: `https://constitution.garant.ru/region/cons_osetiya/chapter/${path}/`,
  read: READ_SCENARIO,
  expect,
});
const taxService = (tax: string, path: string, expect: string[]) => ({
  publisher: `Federal Tax Service of Russia: ${tax} (the service's summary of the Tax Code), as read`,
  url: `https://www.nalog.gov.ru/rn77/taxation/taxes/${path}/`,
  read: READ_SCENARIO,
  expect,
});
const TREATY_2015 = (expect: string[]) => ({
  publisher: bodyPublisher(
    "rso.president",
    "the Treaty between the Republic of South Ossetia and the Russian Federation on alliance and integration, signed in Moscow on 18 March 2015, as read",
  ),
  url: "https://presidentruo.org/dogovor-mezhdu-respublikoj-yuzhnaya-osetiya-i-rossijskoj-federaciej/",
  read: READ_SCENARIO,
  expect,
});
const REFERENDUM_DECREE_2022 = {
  publisher: bodyPublisher(
    "rso.president",
    "the Decree “On calling a referendum of the Republic of South Ossetia” of 13 May 2022, as read",
  ),
  url: "https://presidentruo.org/ukaz-o-naznachenii-referenduma-respubliki-yuzhnaya-osetiya-2/",
  read: READ_SCENARIO,
  expect: [
    "Назначить референдум Республики Южная Осетия по вопросу «Вы поддерживаете объединение Республики Южная Осетия и России?»",
    "Дату проведения референдума назначить на 17 июля 2022 года",
  ],
};
const PRESIDENT_2022 = (what: string, path: string, expect: string[]) => ({
  publisher: bodyPublisher("rso.president", `${what}, as read`),
  url: `${bodySite("rso.president")}/${path}/`,
  read: "2026-12-31",
  expect,
});
const ruQuote = <E>(text: string, en: string, evidence: E) => ({
  text,
  lang: "ru",
  translation: { en },
  evidence: [evidence],
});

/**
 * South Ossetia as a subject of the Russian Federation: a what-if, not a side. No text read
 * makes it so; the section says that first, then what Russia's federal texts and one
 * republic's own constitution say on the questions every contest asks.
 */
const SO_AS_SUBJECT = {
  key: "subject_of_russia",
  name: {
    en: "South Ossetia as a subject of the Russian Federation",
    de: "Südossetien als Subjekt der Russischen Föderation",
    fr: "L'Ossétie du Sud comme sujet de la Fédération de Russie",
    it: "L'Ossezia del Sud come soggetto della Federazione Russa",
    ru: "Южная Осетия как субъект Российской Федерации",
    zh: "南奥塞梯作为俄罗斯联邦主体",
    ja: "ロシア連邦の構成主体としての南オセチア",
    ko: "러시아 연방의 구성 주체로서의 남오세티야",
  },
  status: {
    en: "No law read here makes South Ossetia a subject of the Russian Federation, and neither side of this comparison says it is one. Russia's Constitution lists the Federation's subjects, and South Ossetia is not among them (the list is quoted as that constitution prints it; it includes areas Ukraine's constitution counts as Ukraine's, which have comparisons of their own); the treaty of 18 March 2015 is made between two states. The question has been put: on 13 May 2022 a decree of South Ossetia's President called a referendum for 17 July 2022 on uniting with Russia. On 30 May 2022 a decree of the next President suspended it until consultations with Russia were complete; after those of 14 and 15 June, a statement said the question had first to be reworded and publicly discussed. On 26 September 2022 the President called joining the Russian Federation the end result of integration, and a step South Ossetia could not take unilaterally. No later act that calls the referendum again was found. What follows is a what-if: what Russia's federal texts say on the same questions for any subject, and, as one example of a republic's own constitution inside the Federation, that of North Ossetia–Alania, which South Ossetia's statistics office names as its neighbour to the north. What form such a subject would take, and what its own constitution would say, no text read here decides.",
    de: "Kein hier gelesenes Gesetz macht Südossetien zu einem Subjekt der Russischen Föderation, und keine Seite dieses Vergleichs sagt, es sei eines. Russlands Verfassung zählt die Subjekte der Föderation auf, Südossetien ist nicht darunter (die Liste ist zitiert, wie diese Verfassung sie druckt; sie enthält Gebiete, die die Verfassung der Ukraine zur Ukraine zählt und die eigene Vergleiche haben); der Vertrag vom 18. März 2015 ist zwischen zwei Staaten geschlossen. Die Frage wurde gestellt: Am 13. Mai 2022 setzte ein Erlass des Präsidenten Südossetiens für den 17. Juli 2022 ein Referendum über die Vereinigung mit Russland an. Am 30. Mai 2022 setzte ein Erlass des nächsten Präsidenten es aus, bis die Konsultationen mit Russland abgeschlossen seien; nach jenen vom 14. und 15. Juni hiess es in einer Erklärung, die Frage müsse zuerst neu formuliert und öffentlich erörtert werden. Am 26. September 2022 nannte der Präsident den Beitritt zur Russischen Föderation das Endergebnis der Integration und einen Schritt, den Südossetien nicht einseitig tun könne. Ein späterer Akt, der das Referendum erneut ansetzt, wurde nicht gefunden. Was folgt, ist ein Was-wäre-wenn: was Russlands föderale Texte zu denselben Fragen für jedes Subjekt sagen, und als ein Beispiel für die eigene Verfassung einer Republik innerhalb der Föderation jene von Nordossetien-Alanien, das Südossetiens Statistikamt als nördlichen Nachbarn nennt. Welche Form ein solches Subjekt hätte und was seine eigene Verfassung sagen würde, entscheidet kein hier gelesener Text.",
    fr: "Aucune loi lue ici ne fait de l'Ossétie du Sud un sujet de la Fédération de Russie, et aucun des deux côtés de cette comparaison ne dit qu'elle en est un. La Constitution de la Russie énumère les sujets de la Fédération, et l'Ossétie du Sud n'y figure pas (la liste est citée telle que cette constitution l'imprime ; elle comprend des territoires que la constitution de l'Ukraine compte comme ukrainiens et qui ont leurs propres comparaisons) ; le traité du 18 mars 2015 est conclu entre deux États. La question a été posée : le 13 mai 2022, un décret du président de l'Ossétie du Sud a fixé au 17 juillet 2022 un référendum sur l'union avec la Russie. Le 30 mai 2022, un décret du président suivant l'a suspendu jusqu'à la fin de consultations avec la Russie ; après celles des 14 et 15 juin, une déclaration a dit que la question devait d'abord être reformulée et débattue publiquement. Le 26 septembre 2022, le président a qualifié l'adhésion à la Fédération de Russie de résultat final de l'intégration, et d'étape que l'Ossétie du Sud ne pouvait franchir unilatéralement. Aucun acte ultérieur convoquant de nouveau le référendum n'a été trouvé. Ce qui suit est une hypothèse : ce que les textes fédéraux russes disent sur les mêmes questions pour tout sujet, et, comme exemple de la constitution propre d'une république au sein de la Fédération, celle de l'Ossétie du Nord-Alanie, que l'office de statistique de l'Ossétie du Sud nomme comme son voisin au nord. Quelle forme prendrait un tel sujet et ce que dirait sa propre constitution, aucun texte lu ici ne le décide.",
    it: "Nessuna legge letta qui fa dell'Ossezia del Sud un soggetto della Federazione Russa, e nessuna delle due parti di questo confronto dice che lo sia. La Costituzione della Russia elenca i soggetti della Federazione, e l'Ossezia del Sud non è tra questi (l'elenco è citato come lo stampa quella costituzione; comprende aree che la costituzione dell'Ucraina considera ucraine e che hanno confronti propri); il trattato del 18 marzo 2015 è concluso tra due Stati. La questione è stata posta: il 13 maggio 2022 un decreto del presidente dell'Ossezia del Sud ha indetto per il 17 luglio 2022 un referendum sull'unione con la Russia. Il 30 maggio 2022 un decreto del presidente successivo lo ha sospeso fino al termine delle consultazioni con la Russia; dopo quelle del 14 e 15 giugno, una dichiarazione ha detto che il quesito andava prima riformulato e discusso pubblicamente. Il 26 settembre 2022 il presidente ha definito l'ingresso nella Federazione Russa il risultato finale dell'integrazione, e un passo che l'Ossezia del Sud non poteva compiere unilateralmente. Non è stato trovato alcun atto successivo che indica di nuovo il referendum. Ciò che segue è un'ipotesi: che cosa dicono i testi federali russi sulle stesse questioni per ogni soggetto e, come esempio della costituzione propria di una repubblica all'interno della Federazione, quella dell'Ossezia del Nord-Alania, che l'ufficio di statistica dell'Ossezia del Sud indica come vicino a nord. Quale forma avrebbe un tale soggetto e che cosa direbbe la sua costituzione, nessun testo letto qui lo decide.",
    ru: "Ни один прочитанный здесь закон не делает Южную Осетию субъектом Российской Федерации, и ни одна из сторон этого сравнения не говорит, что она им является. Конституция России перечисляет субъекты Федерации, и Южной Осетии среди них нет (перечень приведён так, как его печатает эта конституция; в нём есть территории, которые Конституция Украины относит к Украине, — для них есть отдельные сравнения); договор от 18 марта 2015 года заключён между двумя государствами. Вопрос был поставлен: 13 мая 2022 года указом Президента Южной Осетии на 17 июля 2022 года был назначен референдум об объединении с Россией. 30 мая 2022 года указом следующего Президента действие этого указа было приостановлено до завершения консультаций с Россией; после консультаций 14–15 июня в заявлении говорилось, что вопрос нужно сначала сформулировать заново и вынести на общественное обсуждение. 26 сентября 2022 года Президент назвал вступление в состав Российской Федерации конечным итогом интеграции и шагом, который Южная Осетия не может сделать в одностороннем порядке. Более позднего акта, которым референдум назначался бы снова, не найдено. Дальнейшее — предположение: что федеральные тексты России говорят по тем же вопросам о любом субъекте и, как один пример собственной конституции республики в составе Федерации, конституция Северной Осетии — Алании, которую статистическое управление Южной Осетии называет соседом на севере. Какую форму имел бы такой субъект и что говорила бы его собственная конституция, ни один прочитанный здесь текст не решает.",
  },
  basis: [
    {
      label: "Constitution of the Russian Federation, Art. 65 part 1 (the republics)",
      quote: ruQuote(
        "1. В составе Российской Федерации находятся субъекты Российской Федерации:\nРеспублика Адыгея (Адыгея), Республика Алтай, Республика Башкортостан, Республика Бурятия, Республика Дагестан, Донецкая Народная Республика, Республика Ингушетия, Кабардино-Балкарская Республика, Республика Калмыкия, Карачаево-Черкесская Республика, Республика Карелия, Республика Коми, Республика Крым, Луганская Народная Республика, Республика Марий Эл, Республика Мордовия, Республика Саха (Якутия), Республика Северная Осетия - Алания, Республика Татарстан (Татарстан), Республика Тыва, Удмуртская Республика, Республика Хакасия, Чеченская Республика, Чувашская Республика - Чувашия; […]",
        "1. The Russian Federation includes the subjects of the Russian Federation:\nthe Republic of Adygea (Adygea), the Republic of Altai, the Republic of Bashkortostan, the Republic of Buryatia, the Republic of Dagestan, the Donetsk People's Republic, the Republic of Ingushetia, the Kabardino-Balkar Republic, the Republic of Kalmykia, the Karachay-Cherkess Republic, the Republic of Karelia, the Republic of Komi, the Republic of Crimea, the Luhansk People's Republic, the Republic of Mari El, the Republic of Mordovia, the Republic of Sakha (Yakutia), the Republic of North Ossetia–Alania, the Republic of Tatarstan (Tatarstan), the Republic of Tyva, the Udmurt Republic, the Republic of Khakassia, the Chechen Republic, the Chuvash Republic–Chuvashia; […]",
        ruToday("65", "d4d1c020f5ac1ff694cd399cf1a90fc2", [
          "В составе Российской Федерации находятся субъекты Российской Федерации",
          "Республика Саха (Якутия), Республика Северная Осетия - Алания",
        ]),
      ),
    },
    {
      label:
        "Treaty between the Republic of South Ossetia and the Russian Federation on alliance and integration (18 March 2015), preamble",
      quote: ruQuote(
        "Республика Южная Осетия и Российская Федерация, именуемые в дальнейшем Договаривающимися Сторонами, […] совершая переход на новый уровень межгосударственных отношений, союзничества и стратегического партнерства, считая, что укрепление союзнических отношений, основанных на глубоких исторических и духовных связях, отвечает национальным интересам обоих государств, […] договорились о нижеследующем:",
        "The Republic of South Ossetia and the Russian Federation, hereinafter the Contracting Parties, […] moving to a new level of relations between states, of alliance and of strategic partnership, considering that strengthening allied relations founded on deep historical and spiritual ties is in the national interests of both states, […] have agreed as follows:",
        TREATY_2015([
          "совершая переход на новый уровень межгосударственных отношений",
          "отвечает национальным интересам обоих государств",
        ]),
      ),
    },
    {
      label: "Decree of the President of the Republic of South Ossetia of 13 May 2022",
      quote: ruQuote(
        "1. Назначить референдум Республики Южная Осетия по вопросу «Вы поддерживаете объединение Республики Южная Осетия и России?».\n2. Дату проведения референдума назначить на 17 июля 2022 года.",
        "1. To call a referendum of the Republic of South Ossetia on the question “Do you support the uniting of the Republic of South Ossetia and Russia?”.\n2. To set the date of the referendum for 17 July 2022.",
        REFERENDUM_DECREE_2022,
      ),
    },
    {
      label:
        "Decree No. 315 of the President of the Republic of South Ossetia of 30 May 2022, point 3",
      quote: ruQuote(
        "3. До завершения консультаций приостановить действие Указа Президента Республики Южная Осетия от 13 мая 2022 года «О назначении референдума Республики Южная Осетия».",
        "3. Until the consultations are complete, to suspend the Decree of the President of the Republic of South Ossetia of 13 May 2022 “On calling a referendum of the Republic of South Ossetia”.",
        PRESIDENT_2022(
          "the Decree “On the paths of further integration of the Republic of South Ossetia and the Russian Federation” of 30 May 2022",
          "ukaz-o-putyax-dalnejshej-integracii-respubliki-yuzhnaya-osetiya-i-rossijskoj-federacii",
          [
            "До завершения консультаций приостановить действие Указа Президента Республики Южная Осетия от 13 мая 2022 года",
          ],
        ),
      ),
    },
    {
      label:
        "Statement of the delegation of the Republic of South Ossetia on its consultations with Russia (21 June 2022)",
      quote: ruQuote(
        "[…] участники консультаций пришли к единодушному мнению о том, что инициативной группе по проведению референдума следует сформулировать юридически выверенный вопрос (вопросы), подлежащие внесению на референдум, и обеспечить их широкое общественное обсуждение.",
        "[…] the participants in the consultations came to the unanimous view that the initiative group for the referendum should formulate a legally sound question (or questions) to be put to the referendum, and ensure that they are widely discussed in public.",
        PRESIDENT_2022(
          "the statement on the results of the Russian–South Ossetian consultations of 21 June 2022",
          "zayavlenie-po-itogam-rossijsko-yugoosetinskix-konsultacij",
          ["следует сформулировать юридически выверенный вопрос (вопросы)"],
        ),
      ),
    },
    {
      label: "Statement of the President of the Republic of South Ossetia of 26 September 2022",
      quote: ruQuote(
        "Конечным итогом интеграции мы считаем вступление в состав Российской Федерации. Но этот шаг не может быть осуществлен нами в одностороннем порядке.",
        "We consider joining the Russian Federation the end result of integration. But this step cannot be taken by us unilaterally.",
        PRESIDENT_2022(
          "the statement of 26 September 2022",
          "zayavleniem-po-referendumam-provodimym-v-luganskoj-doneczkoj-narodnyh-respublikah-zaporozhskoj-i-hersonskoj-oblastyah",
          [
            "Конечным итогом интеграции мы считаем вступление в состав Российской Федерации",
            "Но этот шаг не может быть осуществлен нами в одностороннем порядке",
          ],
        ),
      ),
    },
  ],
  provisions: [
    {
      topic: "territory",
      label: "Constitution of the Russian Federation, Art. 65 part 2",
      act: ruAct,
      provision: "art_65",
      quote: ruQuote(
        "2. Принятие в Российскую Федерацию и образование в ее составе нового субъекта осуществляются в порядке, установленном федеральным конституционным законом.",
        "2. Admission to the Russian Federation and the forming of a new subject within it are carried out in the manner set by a federal constitutional law.",
        ruToday("65", "d4d1c020f5ac1ff694cd399cf1a90fc2", [
          "Принятие в Российскую Федерацию и образование в ее составе нового субъекта осуществляются в порядке, установленном федеральным конституционным законом",
        ]),
      ),
    },
    {
      topic: "territory",
      label: "Constitution of the Russian Federation, Art. 67 parts 2.1 and 3",
      act: ruAct,
      provision: "art_67",
      quote: ruQuote(
        "2.1. Российская Федерация обеспечивает защиту своего суверенитета и территориальной целостности. Действия (за исключением делимитации, демаркации, редемаркации государственной границы Российской Федерации с сопредельными государствами), направленные на отчуждение части территории Российской Федерации, а также призывы к таким действиям не допускаются.\n3. Границы между субъектами Российской Федерации могут быть изменены с их взаимного согласия.",
        "2.1. The Russian Federation ensures the protection of its sovereignty and territorial integrity. Actions (except the delimitation, demarcation and redemarcation of the state border of the Russian Federation with neighbouring states) aimed at alienating part of the territory of the Russian Federation, and calls for such actions, are not permitted.\n3. The borders between subjects of the Russian Federation may be changed by their mutual consent.",
        ruToday("67", "c7672a3a2e519cd7f61a089671f759ae", [
          "Российская Федерация обеспечивает защиту своего суверенитета и территориальной целостности",
          "Границы между субъектами Российской Федерации могут быть изменены с их взаимного согласия",
        ]),
      ),
    },
    {
      topic: "territory",
      label: "Constitution of the Republic of North Ossetia–Alania, Art. 61 parts 1 and 2",
      act: null,
      provision: null,
      quote: ruQuote(
        "1. Республика (государство) Северная Осетия-Алания является равноправным субъектом в составе Российской Федерации.\n2. Статус Республики Северная Осетия-Алания определяется Конституцией Российской Федерации и настоящей Конституцией.",
        "1. The Republic (state) of North Ossetia–Alania is a subject with equal rights within the Russian Federation.\n2. The status of the Republic of North Ossetia–Alania is determined by the Constitution of the Russian Federation and by this Constitution.",
        alania("61", "98c63fbcbeeb1362018330a88cb049e2", [
          "Республика (государство) Северная Осетия-Алания является равноправным субъектом в составе Российской Федерации",
        ]),
      ),
    },
    {
      topic: "lawmaking",
      label: "Constitution of the Russian Federation, Art. 104 part 1",
      act: ruAct,
      provision: "art_104",
      quote: ruQuote(
        "1. Право законодательной инициативы принадлежит Президенту Российской Федерации, Совету Федерации, сенаторам Российской Федерации, депутатам Государственной Думы, Правительству Российской Федерации, законодательным (представительным) органам субъектов Российской Федерации. […]",
        "1. The right of legislative initiative belongs to the President of the Russian Federation, the Federation Council, the senators of the Russian Federation, the deputies of the State Duma, the Government of the Russian Federation and the legislative (representative) bodies of the subjects of the Russian Federation. […]",
        ruToday("104", "f0919a1a5b9327ff53d0b0cd9f3489ec", [
          "Право законодательной инициативы принадлежит Президенту Российской Федерации",
          "законодательным (представительным) органам субъектов Российской Федерации",
        ]),
      ),
    },
    {
      topic: "lawmaking",
      label: "Constitution of the Republic of North Ossetia–Alania, Art. 76 part 1",
      act: null,
      provision: null,
      quote: ruQuote(
        "1. Право законодательной инициативы принадлежит Главе Республики Северная Осетия-Алания, Правительству Республики Северная Осетия-Алания, депутатам Парламента Республики Северная Осетия-Алания, представительным органам местного самоуправления Республики Северная Осетия-Алания, Прокурору Республики Северная Осетия-Алания. […]",
        "1. The right of legislative initiative belongs to the Head of the Republic of North Ossetia–Alania, the Government of the Republic of North Ossetia–Alania, the deputies of the Parliament of the Republic of North Ossetia–Alania, the representative bodies of local self-government of the Republic of North Ossetia–Alania and the Prosecutor of the Republic of North Ossetia–Alania. […]",
        alania("76", "ef67419dbaa01e4d228acc1d3cf42314", [
          "Право законодательной инициативы принадлежит Главе Республики Северная Осетия-Алания",
          "представительным органам местного самоуправления Республики Северная Осетия-Алания",
        ]),
      ),
    },
    {
      topic: "taxes",
      label: "Income of a person (the Federal Tax Service's summary; Tax Code, Art. 224)",
      act: null,
      provision: null,
      quote: ruQuote(
        "По доходам, полученным, начиная, с 2025 года, НК РФ устанавливается новая система налоговых ставок по НДФЛ. […] ставка в размере 13% применяется, если сумма налоговых баз равна или меньше 2,4 млн руб. […] ставка в размере 15% применяется, если сумма налоговых баз превышает 2,4 млн руб. и равна или не более 5 млн руб. в год. […] ставка в размере 18% применяется, если сумма налоговых баз превышает 5 млн руб. и равна или не более 20 млн руб. в год. […] ставка в размере 20% применяется, если сумма налоговых баз превышает 20 млн руб. и равна или не более 50 млн руб. в год.",
        "For income received from 2025 on, the Tax Code sets a new scale of rates of the tax on the income of persons. […] the rate of 13% applies if the tax bases add up to 2.4 million roubles or less. […] the rate of 15% applies if the tax bases add up to more than 2.4 million and not more than 5 million roubles a year. […] the rate of 18% applies if the tax bases add up to more than 5 million and not more than 20 million roubles a year. […] the rate of 20% applies if the tax bases add up to more than 20 million and not more than 50 million roubles a year.",
        taxService("the tax on the income of persons", "ndfl", [
          "По доходам, полученным, начиная, с 2025 года, НК РФ устанавливается новая система налоговых ставок по НДФЛ",
          "ставка в размере 13% применяется, если сумма налоговых",
          "ставка в размере 15% применяется, если сумма налоговых",
          "ставка в размере 18% применяется, если сумма налоговых",
          "ставка в размере 20% применяется, если сумма налоговых",
        ]),
      ),
    },
    {
      topic: "taxes",
      label: "Profit of a company (the Federal Tax Service's summary; Tax Code, Art. 284)",
      act: null,
      provision: null,
      quote: ruQuote(
        "Основная ставка 25%\n7% в федеральный бюджет (8% в 2025 - 2030 годах);\n18% в бюджет субъекта РФ (17 % в 2017 - 2030 годах).",
        "Main rate 25%\n7% to the federal budget (8% in 2025–2030);\n18% to the budget of the subject of the Federation (17% in 2017–2030).",
        taxService("the tax on the profit of organisations", "profitul", [
          "Основная ставка",
          "7% в федеральный бюджет (8% в 2025 - 2030 годах)",
          "18% в бюджет субъекта РФ (17 % в 2017 - 2030 годах)",
        ]),
      ),
    },
    {
      topic: "taxes",
      label: "Value added (the Federal Tax Service's summary; Tax Code, Art. 164)",
      act: null,
      provision: null,
      quote: ruQuote(
        "По ставке НДС 10% налогообложение производится в случаях реализации продовольственных товаров, товаров для детей, периодических печатных изданий и книжной продукции, медицинских товаров. […] Ставка НДС 22% применяется во всех остальных случаях",
        "Value added tax is charged at 10% on the sale of food, goods for children, periodicals and books, and medical goods. […] The rate of 22% applies in all other cases",
        taxService("value added tax", "nds", [
          "По ставке НДС 10% налогообложение производится в случаях реализации продовольственных товаров",
          "Ставка НДС 22% применяется во всех остальных случаях",
        ]),
      ),
    },
    {
      topic: "citizenship",
      label: "Constitution of the Russian Federation, Art. 6 parts 1 and 3",
      act: ruAct,
      provision: "art_6",
      quote: ruQuote(
        "1. Гражданство Российской Федерации приобретается и прекращается в соответствии с федеральным законом, является единым и равным независимо от оснований приобретения. […]\n3. Гражданин Российской Федерации не может быть лишен своего гражданства или права изменить его.",
        "1. Citizenship of the Russian Federation is acquired and terminated in accordance with federal law, and is single and equal whatever the grounds on which it was acquired. […]\n3. A citizen of the Russian Federation may not be deprived of their citizenship or of the right to change it.",
        ruToday("6", "8b7b3c1c76e91f88d33c08b3736aa67a", [
          "Гражданин Российской Федерации не может быть лишен своего гражданства или права изменить его",
        ]),
      ),
    },
    {
      topic: "citizenship",
      label: "In force today, between two states: the Treaty of 18 March 2015, Art. 6 para. 1",
      act: null,
      provision: null,
      quote: ruQuote(
        "1. Российская Федерация примет дополнительные меры, касающиеся упрощения процедур приобретения гражданами Республики Южная Осетия гражданства Российской Федерации и внесения в законодательство о гражданстве Российской Федерации необходимых изменений, в соответствии с которыми гражданин Республики Южная Осетия, постоянно проживающий на территории Республики Южная Осетия, может быть принят в гражданство Российской Федерации без соблюдения условия об отказе от имеющегося у него гражданства Республики Южная Осетия.",
        "1. The Russian Federation will take further measures to simplify the procedures by which citizens of the Republic of South Ossetia acquire citizenship of the Russian Federation, and to make the necessary changes to the legislation on citizenship of the Russian Federation, under which a citizen of the Republic of South Ossetia who lives permanently on the territory of the Republic of South Ossetia may be admitted to citizenship of the Russian Federation without the condition of giving up the citizenship of the Republic of South Ossetia they hold.",
        TREATY_2015([
          "может быть принят в гражданство Российской Федерации без соблюдения условия об отказе от имеющегося у него гражданства Республики Южная Осетия",
        ]),
      ),
    },
    {
      topic: "movement",
      label: "Constitution of the Russian Federation, Art. 27",
      act: ruAct,
      provision: "art_27",
      quote: ruQuote(
        "1. Каждый, кто законно находится на территории Российской Федерации, имеет право свободно передвигаться, выбирать место пребывания и жительства.\n2. Каждый может свободно выезжать за пределы Российской Федерации. Гражданин Российской Федерации имеет право беспрепятственно возвращаться в Российскую Федерацию.",
        "1. Everyone lawfully present on the territory of the Russian Federation has the right to move freely and to choose a place to stay and to live.\n2. Everyone may freely leave the Russian Federation. A citizen of the Russian Federation has the right to return to the Russian Federation without hindrance.",
        ruToday("27", "3e01a7fa47957b2f627d012fe630f5c6", [
          "Каждый может свободно выезжать за пределы Российской Федерации",
        ]),
      ),
    },
    {
      topic: "movement",
      label: "In force today, between two states: the Treaty of 18 March 2015, Art. 3 para. 1",
      act: null,
      provision: null,
      quote: ruQuote(
        "1. Свободное пересечение российско-югоосетинской государственной границы осуществляется с учетом ограничений, устанавливаемых по соображениям безопасности.",
        "1. The Russian–South Ossetian state border is crossed freely, subject to restrictions set for reasons of security.",
        TREATY_2015([
          "Свободное пересечение российско-югоосетинской государственной границы осуществляется с учетом ограничений, устанавливаемых по соображениям безопасности",
        ]),
      ),
    },
    {
      topic: "defence",
      label: "Constitution of the Russian Federation, Art. 59 parts 1 and 2",
      act: ruAct,
      provision: "art_59",
      quote: ruQuote(
        "1. Защита Отечества является долгом и обязанностью гражданина Российской Федерации.\n2. Гражданин Российской Федерации несет военную службу в соответствии с федеральным законом.",
        "1. Defence of the Fatherland is the duty and obligation of a citizen of the Russian Federation.\n2. A citizen of the Russian Federation performs military service in accordance with federal law.",
        ruToday("59", "cfd6802f4ab1cd4e025322c20eb55836", [
          "Защита Отечества является долгом и обязанностью гражданина Российской Федерации",
          "Гражданин Российской Федерации несет военную службу в соответствии с федеральным законом",
        ]),
      ),
    },
    {
      topic: "defence",
      label: "In force today, between two states: the Treaty of 18 March 2015, Art. 2 para. 2",
      act: null,
      provision: null,
      quote: ruQuote(
        "2. Российская Федерация обеспечивает оборону и безопасность Республики Южная Осетия, включая защиту и охрану государственной границы Республики Южная Осетия. С этой целью отдельные подразделения Вооруженных Сил и органов безопасности Республики Южная Осетия входят в состав Вооруженных Сил и органов безопасности Российской Федерации по согласованию Договаривающихся Сторон.",
        "2. The Russian Federation ensures the defence and security of the Republic of South Ossetia, including the protection and guarding of the state border of the Republic of South Ossetia. To this end, individual units of the Armed Forces and security bodies of the Republic of South Ossetia become part of the Armed Forces and security bodies of the Russian Federation, as the Contracting Parties agree.",
        TREATY_2015([
          "Российская Федерация обеспечивает оборону и безопасность Республики Южная Осетия, включая защиту и охрану государственной границы Республики Южная Осетия",
        ]),
      ),
    },
  ],
};

export const CONTESTS = defineContests(CONTEST_TOPICS, [
  {
    place: "south-ossetia",
    sides: [
      { key: "rso", role: "governs", lawAuthority: "rso" },
      { key: "georgia", role: "claims", lawAuthority: null },
    ],
    scenarios: [SO_AS_SUBJECT],
    provisions: [
      {
        topic: "territory",
        side: "rso",
        label: "Constitution, Art. 3",
        act: soAct,
        provision: "art_3",
        quote: {
          text: "2. Республика Южная Осетия состоит из пяти административно-территориальных единиц: города Цхинвал, Дзауского, Знаурского, Ленингорского и Цхинвальского районов.\n3. Территория Республики Южная Осетия неприкосновенна и неотчуждаема. […]\n4. Территория, статус и границы Республики Южная Осетия не могут быть изменены без согласия ее народа.",
          lang: "ru",
          translation: {
            en: "2. The Republic of South Ossetia consists of five administrative-territorial units: the city of Tskhinval and the Dzau, Znaur, Leningor and Tskhinval districts.\n3. The territory of the Republic of South Ossetia is inviolable and inalienable. […]\n4. The territory, status and borders of the Republic of South Ossetia cannot be changed without the consent of its people.",
          },
          evidence: [SO_CONSTITUTION],
        },
      },
      {
        topic: "territory",
        side: "georgia",
        label: "Constitution, Art. 1",
        act: null,
        provision: null,
        translator: GE_TRANSLATOR,
        quote: {
          text: "Georgia is an independent, unified and indivisible state as confirmed by the Referendum of 31 March 1991 held in the entire territory of the country, including the Autonomous Soviet Socialist Republic of Abkhazia and the former Autonomous Region of South Ossetia, and by the Act of Restoration of State Independence of Georgia of 9 April 1991. […] The alienation of the territory of the state of Georgia shall be prohibited.",
          lang: "en",
          evidence: [GE_CONSTITUTION],
        },
      },
      {
        topic: "territory",
        side: "georgia",
        label: "Constitution, Art. 7",
        act: null,
        provision: null,
        translator: GE_TRANSLATOR,
        quote: {
          text: "The state territorial arrangement of Georgia shall be revised by a constitutional law of Georgia on the basis of the principle of the separation of powers after the complete restoration of the jurisdiction of Georgia over the entire territory of the country.",
          lang: "en",
          evidence: [GE_CONSTITUTION],
        },
      },
      {
        topic: "lawmaking",
        side: "rso",
        label: "Constitution, Art. 69",
        act: soAct,
        provision: "art_69",
        quote: {
          text: "Право законодательной инициативы принадлежит Президенту Республики Южная Осетия, депутатам Парламента Республики Южная Осетия, Правительству Республики Южная Осетия, а также Конституционному Суду Республики Южная Осетия, Верховному Суду Республики Южная Осетия, Генеральному прокурору Республики Южная Осетия и Центральной избирательной комиссии Республики Южная Осетия по вопросам их ведения.",
          lang: "ru",
          translation: {
            en: "The right of legislative initiative belongs to the President of the Republic of South Ossetia, to the deputies of the Parliament of the Republic of South Ossetia, to the Government of the Republic of South Ossetia, and to the Constitutional Court, the Supreme Court, the Prosecutor General and the Central Electoral Commission of the Republic of South Ossetia on matters within their competence.",
          },
          evidence: [SO_CONSTITUTION],
        },
      },
      {
        topic: "lawmaking",
        side: "georgia",
        label: "Constitution, Art. 45",
        act: null,
        provision: null,
        translator: GE_TRANSLATOR,
        quote: {
          text: "The Government, a Member of Parliament, a parliamentary faction, a parliamentary committee, the supreme representative bodies of the Autonomous Republics of Abkhazia and Ajara, and not less than 25 000 voters shall have the right of legislative initiative.",
          lang: "en",
          evidence: [GE_CONSTITUTION],
        },
      },
      {
        topic: "taxes",
        side: "rso",
        label: "Tax Code, Part Two, Art. 228 (income of a person)",
        act: soTaxCode,
        provision: "art_228",
        quote: {
          text: "1. Налоговая ставка устанавливается в размере 12 процентов, если иное не предусмотрено настоящей статьей.",
          lang: "ru",
          translation: {
            en: "1. The tax rate is set at 12 percent, unless this article provides otherwise.",
          },
          evidence: [SO_TAX_CODE_FILE, SO_TAX_CODE_PAGE],
        },
      },
      {
        topic: "taxes",
        side: "rso",
        label: "Tax Code, Part Two, Art. 286 (profit of a company)",
        act: soTaxCode,
        provision: "art_286",
        quote: {
          text: "1. Налоговая ставка устанавливается в размере 20 процентов, за исключением случаев, предусмотренных пунктами 2 - 6 настоящей статьи.",
          lang: "ru",
          translation: {
            en: "1. The tax rate is set at 20 percent, except in the cases provided by paragraphs 2 to 6 of this article.",
          },
          evidence: [SO_TAX_CODE_FILE, SO_TAX_CODE_PAGE],
        },
      },
      {
        topic: "taxes",
        side: "rso",
        label: "Tax Code, Part Two, Art. 166 para. 3 (value added)",
        act: soTaxCode,
        provision: "art_166",
        quote: {
          text: "3. Налогообложение производится по налоговой ставке 10 процентов в случаях, не указанных в пунктах 1, 2 и 4 настоящей статьи.",
          lang: "ru",
          translation: {
            en: "3. Tax is charged at the rate of 10 percent in the cases not named in paragraphs 1, 2 and 4 of this article.",
          },
          evidence: [SO_TAX_CODE_FILE, SO_TAX_CODE_PAGE],
        },
      },
      {
        topic: "taxes",
        side: "georgia",
        label: "Income of a person (summary)",
        act: null,
        provision: null,
        quote: {
          text: "Personal income is subject to a flat tax rate of 20%.",
          lang: "en",
          evidence: [GE_PIT],
        },
      },
      {
        topic: "taxes",
        side: "georgia",
        label: "Profit of a company (summary)",
        act: null,
        provision: null,
        quote: {
          text: "The CIT rate is a flat 15%. […] From 1 January 2017, Georgia adopted the Estonian model of CIT, under which retained profits are no longer taxable until they are distributed.",
          lang: "en",
          evidence: [GE_CIT],
        },
      },
      {
        topic: "taxes",
        side: "georgia",
        label: "Value added (summary)",
        act: null,
        provision: null,
        quote: {
          text: "The standard VAT rate is 18%",
          lang: "en",
          evidence: [GE_VAT],
        },
      },
      {
        topic: "citizenship",
        side: "rso",
        label: "Constitution, Art. 16",
        act: soAct,
        provision: "art_16",
        quote: {
          text: "1. Республика Южная Осетия имеет свое гражданство.\n2. Гражданин Республики Южная Осетия не может быть лишен гражданства или права на его изменение. Основания и порядок приобретения гражданства определяются конституционным законом.\n3. В Республике Южная Осетия допускается двойное гражданство.",
          lang: "ru",
          translation: {
            en: "1. The Republic of South Ossetia has its own citizenship.\n2. A citizen of the Republic of South Ossetia cannot be deprived of citizenship or of the right to change it. The grounds and procedure for acquiring citizenship are set by a constitutional law.\n3. Dual citizenship is permitted in the Republic of South Ossetia.",
          },
          evidence: [SO_CONSTITUTION],
        },
      },
      {
        topic: "citizenship",
        side: "georgia",
        label: "Constitution, Art. 32",
        act: null,
        provision: null,
        translator: GE_TRANSLATOR,
        quote: {
          text: "Citizenship of Georgia shall be acquired by birth or naturalisation. The procedures for acquiring and losing the citizenship of Georgia, the conditions and procedures for granting citizenship of Georgia to a foreign citizen and the conditions for holding citizenship of another state by a citizen of Georgia shall be determined by the organic law.\nThe deprivation of citizenship shall be inadmissible.",
          lang: "en",
          evidence: [GE_CONSTITUTION],
        },
      },
      {
        topic: "movement",
        side: "rso",
        label: "Constitution, Art. 24",
        act: soAct,
        provision: "art_24",
        quote: {
          text: "1. Каждому, кто законно находится на территории Республики Южная Осетия, принадлежит право свободного передвижения по ее территории и свободного выбора места жительства, кроме случаев, оговоренных законом.\n2. Каждый имеет право выезжать за пределы Республики Южная Осетия.\n3. Граждане Республики Южная Осетия имеют право беспрепятственного возвращения в Республику Южная Осетия.",
          lang: "ru",
          translation: {
            en: "1. Everyone lawfully on the territory of the Republic of South Ossetia has the right to move freely within it and to choose freely where to live, except in cases provided by law.\n2. Everyone has the right to leave the Republic of South Ossetia.\n3. Citizens of the Republic of South Ossetia have the right to return to the Republic of South Ossetia without hindrance.",
          },
          evidence: [SO_CONSTITUTION],
        },
      },
      {
        topic: "movement",
        side: "georgia",
        label: "Constitution, Art. 14",
        act: null,
        provision: null,
        translator: GE_TRANSLATOR,
        quote: {
          text: "Everyone lawfully staying in Georgia shall have the right to move freely within the territory of the country, to choose a place of residence freely and to leave Georgia freely.\nThese rights may only be restricted in accordance with law, for ensuring national security or public safety, protecting health or administering justice, insofar as is necessary in a democratic society.\nA citizen of Georgia shall be able to enter Georgia freely.",
          lang: "en",
          evidence: [GE_CONSTITUTION],
        },
      },
      {
        topic: "defence",
        side: "rso",
        label: "Constitution, Art. 42",
        act: soAct,
        provision: "art_42",
        quote: {
          text: "1. Защита Отечества - священный долг каждого гражданина Республики Южная Осетия. […]\n2. Гражданин Республики Южная Осетия обязан защищать интересы государства, способствовать укреплению его обороноспособности.",
          lang: "ru",
          translation: {
            en: "1. Defending the Fatherland is the sacred duty of every citizen of the Republic of South Ossetia. […]\n2. A citizen of the Republic of South Ossetia is obliged to defend the interests of the state and to help strengthen its defence capability.",
          },
          evidence: [SO_CONSTITUTION],
        },
      },
      {
        topic: "defence",
        side: "georgia",
        label: "Constitution, Art. 70",
        act: null,
        provision: null,
        translator: GE_TRANSLATOR,
        quote: {
          text: "The defence of Georgia shall be every citizen's duty. The procedure for performing military service shall be determined by law.",
          lang: "en",
          evidence: [GE_CONSTITUTION],
        },
      },
    ],
    open: {
      en: "South Ossetia is quoted from its constitution, its Tax Code (Part Two) and its law on the 2023 budget, all as its Parliament publishes them. Georgia is quoted from the Constitute Project's English translation of its constitution, and its tax rates from PwC's summary, which is not the law: the authentic Georgian texts are on matsne.gov.ge, which refused Solon's reader on the day this was read and has answered it since 31 December 2026. Georgia's State Budget for 2023 is read twice: what was allocated, from the law on it, and what was received and spent, from the report its Ministry of Finance publishes, which is not a law. Both are on Georgia's budget page, with the line for the administration Georgia's law provides for this territory (2,818.0 thousand lari paid in 2023); what else that budget spends for the territory is not broken out. The tax articles of South Ossetia are cut from the Word file its Parliament publishes, and each quote opens its article once Solon's copy has been read again. Not read yet: the statutes each constitution leaves the detail to (citizenship, military service), each side's budget in later years, an act of Georgia's Parliament on the 2023 report, Georgia's constitution and Tax Code in their authentic text, and what each side's law says about documents and property made under the other's.",
      de: "Südossetien wird aus seiner Verfassung, seinem Steuergesetzbuch (zweiter Teil) und seinem Gesetz über den Haushalt 2023 zitiert, jeweils wie sein Parlament sie veröffentlicht. Georgien wird aus der englischen Übersetzung seiner Verfassung durch das Constitute Project zitiert und seine Steuersätze aus der Zusammenfassung von PwC, die nicht das Gesetz ist: die verbindlichen georgischen Texte stehen auf matsne.gov.ge, das Solons Leseprogramm am Tag der Lektüre abwies und ihm seit dem 31. Dezember 2026 antwortet. Georgiens Staatshaushalt 2023 wird zweimal gelesen: was zugewiesen wurde, aus dem Gesetz darüber, und was eingenommen und ausgegeben wurde, aus dem Bericht des Finanzministeriums, der kein Gesetz ist. Beides steht auf Georgiens Haushaltsseite, mit der Zeile für die Verwaltung, die Georgiens Recht für dieses Gebiet vorsieht (2'818,0 Tausend Lari, 2023 ausbezahlt); was dieser Haushalt sonst für das Gebiet ausgibt, ist nicht gesondert ausgewiesen. Die Steuerartikel Südossetiens werden aus der Word-Datei geschnitten, die sein Parlament veröffentlicht, und jedes Zitat öffnet seinen Artikel, sobald Solons Kopie neu eingelesen ist. Noch nicht gelesen: die Gesetze, denen jede Verfassung die Einzelheiten überlässt (Staatsbürgerschaft, Militärdienst), die Haushalte späterer Jahre, ein Akt des georgischen Parlaments zum Bericht 2023, Georgiens Verfassung und Steuergesetzbuch im verbindlichen Wortlaut, und was das Recht jeder Seite über Dokumente und Eigentum sagt, die nach dem Recht der anderen entstanden sind.",
      fr: "L'Ossétie du Sud est citée d'après sa constitution, son code des impôts (deuxième partie) et sa loi sur le budget 2023, tels que son parlement les publie. La Géorgie est citée d'après la traduction anglaise de sa constitution par le Constitute Project, et ses taux d'imposition d'après le résumé de PwC, qui n'est pas la loi : les textes géorgiens authentiques sont sur matsne.gov.ge, qui a refusé le lecteur de Solon le jour de la lecture et lui répond depuis le 31 décembre 2026. Le budget de l'État géorgien pour 2023 est lu deux fois : ce qui a été alloué, dans la loi qui l'établit, et ce qui a été perçu et dépensé, dans le rapport que publie son ministère des Finances, qui n'est pas une loi. Les deux figurent sur la page du budget géorgien, avec la ligne de l'administration que le droit géorgien prévoit pour ce territoire (2 818,0 milliers de laris versés en 2023) ; ce que ce budget dépense d'autre pour le territoire n'est pas isolé. Les articles fiscaux de l'Ossétie du Sud sont découpés dans le fichier Word que publie son parlement, et chaque citation ouvre son article dès que la copie de Solon a été relue. Pas encore lus : les lois auxquelles chaque constitution renvoie le détail (citoyenneté, service militaire), les budgets des années suivantes, un acte du parlement géorgien sur le rapport 2023, la constitution et le code des impôts géorgiens dans leur texte authentique, et ce que le droit de chaque côté dit des documents et biens établis sous le droit de l'autre.",
      it: "L'Ossezia del Sud è citata dalla sua costituzione, dal suo codice tributario (seconda parte) e dalla sua legge sul bilancio 2023, come li pubblica il suo parlamento. La Georgia è citata dalla traduzione inglese della sua costituzione del Constitute Project, e le sue aliquote dal riassunto di PwC, che non è la legge: i testi georgiani autentici sono su matsne.gov.ge, che ha rifiutato il lettore di Solon il giorno della lettura e gli risponde dal 31 dicembre 2026. Il bilancio dello Stato georgiano per il 2023 è letto due volte: ciò che è stato assegnato, dalla legge che lo stabilisce, e ciò che è stato incassato e speso, dal rapporto che pubblica il suo ministero delle Finanze, che non è una legge. Entrambi sono sulla pagina del bilancio della Georgia, con la riga per l'amministrazione che il diritto georgiano prevede per questo territorio (2 818,0 migliaia di lari versati nel 2023); ciò che quel bilancio spende altrimenti per il territorio non è distinto. Gli articoli tributari dell'Ossezia del Sud sono ritagliati dal file Word che pubblica il suo parlamento, e ogni citazione apre il suo articolo non appena la copia di Solon è stata riletta. Non ancora letti: le leggi a cui ciascuna costituzione rinvia i dettagli (cittadinanza, servizio militare), i bilanci degli anni successivi, un atto del parlamento georgiano sul rapporto 2023, la costituzione e il codice tributario georgiani nel testo autentico, e ciò che il diritto di ciascuna parte dice di documenti e beni nati sotto il diritto dell'altra.",
      ru: "Южная Осетия процитирована по её Конституции, Налоговому кодексу (часть вторая) и закону об исполнении бюджета за 2023 год — так, как их публикует её Парламент. Грузия процитирована по английскому переводу её Конституции, сделанному Constitute Project, а её налоговые ставки — по обзору PwC, который не является законом: подлинные грузинские тексты опубликованы на matsne.gov.ge, который в день чтения отказал программе Solon, а с 31 декабря 2026 года ей отвечает. Государственный бюджет Грузии за 2023 год прочитан дважды: что было выделено — по закону о нём, а что получено и израсходовано — по отчёту, который публикует её Министерство финансов и который не является законом. Оба документа — на странице бюджета Грузии, вместе со строкой администрации, которую право Грузии предусматривает для этой территории (в 2023 году выплачено 2818,0 тыс. лари); что ещё этот бюджет тратит на территорию, отдельно не показано. Налоговые статьи Южной Осетии вырезаны из файла Word, который публикует её Парламент, и каждая цитата открывает свою статью, как только копия в Solon прочитана заново. Пока не прочитаны: законы, которым каждая конституция оставляет подробности (гражданство, воинская служба), бюджеты следующих лет, акт Парламента Грузии об отчёте за 2023 год, Конституция и Налоговый кодекс Грузии в подлинном тексте, а также что право каждой стороны говорит о документах и собственности, оформленных по праву другой.",
    },
  },
  ...LEVANT_CONTESTS,
  ...AREA_CONTESTS,
]);
