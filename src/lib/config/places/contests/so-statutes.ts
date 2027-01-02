/**
 * What the statutes say beneath the constitutions compared for South Ossetia: citizenship,
 * military service, the state's civil service and the tax codes' own articles, for each side and
 * for the scenario. Quoted where the constitution leaves the detail to them; each page was opened
 * on READ.
 *
 * South Ossetia's are its Parliament's own pages, held in the register, so each opens its article.
 * Georgia's are the Legislative Herald's consolidated texts in force, in Georgian: the Herald's
 * English edition of two of them is of an earlier date, so the words quoted are the Georgian ones
 * and the English is a translation of them. The Russian Federation's are copies kept by
 * ConsultantPlus and Legalacts, since the official portals did not answer Solon's reader; the
 * copies on Wikisource were read too and not used, being older than the amendments in force
 * (they still give 27 as the age conscription ends at, and a 20% rate on value added).
 */
import { bodyPublisher } from "@/lib/config/bodies";
import type { ContestInput, ContestScenario } from "@/lib/places/contested";

const READ = "2027-01-02";

type SideProvision = NonNullable<ContestInput["provisions"]>[number];
type ScenarioProvision = ContestScenario["provisions"][number];

/** An article of one of the Parliament's acts, by its page there. */
const rso = (
  topic: string,
  node: number,
  act: string,
  law: string,
  article: number,
  label: string,
  text: string,
  en: string,
  expect: string[],
): SideProvision => ({
  topic,
  side: "rso",
  label: `${law}, Art. ${label}`,
  act: { authority: "rso", scheme: "publisher_ref", value: `parliamentrso:${node}` },
  provision: `art_${article}`,
  quote: {
    text,
    lang: "ru",
    translation: { en },
    evidence: [
      {
        publisher: bodyPublisher("rso.parliament", `${act}, as read`),
        url: `https://parliamentrso.org/node/${node}`,
        read: READ,
        expect,
      },
    ],
  },
});

const SO_CITIZENSHIP = [
  85,
  "the Constitutional Law on Citizenship of the Republic of South Ossetia",
  "Constitutional Law on Citizenship",
] as const;
const SO_MILITARY = [
  4897,
  "the Law on Military Duty and Military Service, with its later amendments",
  "Law on Military Duty and Military Service",
] as const;
const SO_CIVIL = [
  3331,
  "the Law on the State Civil Service of the Republic of South Ossetia",
  "Law on the State Civil Service",
] as const;

/** An article of a Georgian act in force, in Georgian, from the Legislative Herald. */
const georgia = (
  topic: string,
  doc: number,
  law: string,
  label: string,
  text: string,
  en: string,
  expect: string[],
): SideProvision => ({
  topic,
  side: "georgia",
  label: `${law}, Art. ${label}`,
  act: null,
  provision: null,
  quote: {
    text,
    lang: "ka",
    translation: { en },
    evidence: [
      {
        publisher: `Legislative Herald of Georgia (matsne.gov.ge): the ${law} of Georgia, consolidated text in force, as read`,
        url: `https://matsne.gov.ge/ka/document/view/${doc}`,
        read: READ,
        expect,
      },
    ],
  },
});

export const SO_STATUTES: SideProvision[] = [
  georgia(
    "taxes",
    1043717,
    "Tax Code",
    "81 para. 1 (income of a person)",
    "1. ფიზიკური პირის დასაბეგრი შემოსავალი იბეგრება 20 პროცენტით, თუ ამ კოდექსით სხვა რამ არ არის გათვალისწინებული.",
    "1. A natural person's taxable income is taxed at 20 percent, unless this Code provides otherwise.",
    ["ფიზიკური პირის დასაბეგრი შემოსავალი იბეგრება 20 პროცენტით"],
  ),
  georgia(
    "taxes",
    1043717,
    "Tax Code",
    "98 para. 1 (profit of a company)",
    "1. მოგების გადასახადის განაკვეთია 15 პროცენტი, გარდა ამ მუხლის მე-2, მე-4, მე-5 და მე-6 ნაწილებით გათვალისწინებული შემთხვევებისა.",
    "1. The rate of the profit tax is 15 percent, except in the cases provided by paragraphs 2, 4, 5 and 6 of this article.",
    ["მოგების გადასახადის განაკვეთია 15 პროცენტი"],
  ),
  georgia(
    "taxes",
    1043717,
    "Tax Code",
    "97 para. 1 (what of a company's profit is taxed)",
    "1. რეზიდენტი საწარმოს (გარდა ამ მუხლის მე-2, მე-8−9¹ და 9³ ნაწილებით გათვალისწინებული შემთხვევებისა) მოგების გადასახადით დაბეგვრის ობიექტია:\nა) განაწილებული მოგება; […]",
    "1. What is subject to the profit tax of a resident enterprise (except in the cases provided by paragraphs 2, 8 to 9¹ and 9³ of this article) is:\na) distributed profit; […]",
    ["მოგების გადასახადით დაბეგვრის ობიექტია", "განაწილებული მოგება"],
  ),
  georgia(
    "taxes",
    1043717,
    "Tax Code",
    "166 (value added)",
    "დღგ-ის განაკვეთია 18 პროცენტი.",
    "The rate of value added tax is 18 percent.",
    ["დღგ-ის განაკვეთია 18 პროცენტი"],
  ),
  rso(
    "citizenship",
    ...SO_CITIZENSHIP,
    6,
    "6",
    "1. Гражданин Республики Южная Осетия, не выходя из гражданства Республики Южная Осетия, вправе приобрести гражданство Российской Федерации.\n2. Граждане Республики Южная Осетия, имеющие также иное гражданство, не могут на этом основании быть ограничены в правах, уклоняться от выполнения обязанностей или освобождаться от ответственности, вытекающих из гражданства Республики Южная Осетия.",
    "1. A citizen of the Republic of South Ossetia has the right to acquire citizenship of the Russian Federation without giving up citizenship of the Republic of South Ossetia.\n2. Citizens of the Republic of South Ossetia who also hold another citizenship may not on that ground be restricted in their rights, evade their obligations or be released from the responsibility that follows from citizenship of the Republic of South Ossetia.",
    [
      "вправе приобрести гражданство Российской Федерации",
      "не могут на этом основании быть ограничены в правах",
    ],
  ),
  rso(
    "citizenship",
    ...SO_CITIZENSHIP,
    4,
    "4 para. 3",
    "3. Гражданин Республики Южная Осетия не может быть лишен гражданства Республики Южная Осетия или права изменить его.",
    "3. A citizen of the Republic of South Ossetia may not be deprived of citizenship of the Republic of South Ossetia or of the right to change it.",
    ["не может быть лишен гражданства Республики Южная Осетия или права изменить его"],
  ),
  georgia(
    "citizenship",
    2342552,
    "Organic Law on Citizenship",
    "3 paras. 3 and 5",
    "3. საქართველოს მოქალაქე იმავდროულად შეიძლება იყოს სხვა ქვეყნის მოქალაქე მხოლოდ ამ კანონის მე-17 და 21¹ მუხლებით გათვალისწინებულ შემთხვევებში. […]\n5. საქართველოს მოქალაქეობის ჩამორთმევა დაუშვებელია.",
    "3. A citizen of Georgia may at the same time be a citizen of another country only in the cases provided by Articles 17 and 21¹ of this Law. […]\n5. Depriving a person of citizenship of Georgia is inadmissible.",
    [
      "საქართველოს მოქალაქე იმავდროულად შეიძლება იყოს სხვა ქვეყნის მოქალაქე მხოლოდ",
      "საქართველოს მოქალაქეობის ჩამორთმევა დაუშვებელია",
    ],
  ),
  georgia(
    "citizenship",
    2342552,
    "Organic Law on Citizenship",
    "21 para. 1",
    "1. საქართველოს მოქალაქე დაკარგავს საქართველოს მოქალაქეობას, თუ:\nა) საქართველოს კომპეტენტური ორგანოების ნებართვის გარეშე შევა სხვა ქვეყნის სამხედრო სამსახურში ან პოლიციის ან უშიშროების სამსახურში;\nბ) საქართველოს მოქალაქეობას ყალბი დოკუმენტების წარდგენით მოიპოვებს;\nგ) მოიპოვებს სხვა ქვეყნის მოქალაქეობას, გარდა ამ კანონის 21¹ მუხლით გათვალისწინებული შემთხვევისა.",
    "1. A citizen of Georgia loses citizenship of Georgia if they:\na) join the military, police or security service of another country without permission of Georgia's competent bodies;\nb) obtain citizenship of Georgia by presenting false documents;\nc) acquire citizenship of another country, except in the case provided by Article 21¹ of this Law.",
    [
      "საქართველოს მოქალაქე დაკარგავს საქართველოს მოქალაქეობას, თუ",
      "მოიპოვებს სხვა ქვეყნის მოქალაქეობას, გარდა ამ კანონის",
    ],
  ),
  rso(
    "defence",
    ...SO_MILITARY,
    21,
    "21 para. 1",
    "1. Призыву на военную службу подлежат:\nа) граждане мужского пола в возрасте от 18 до 27 лет, состоящие или обязанные состоять на воинском учете и не пребывающие в запасе […]",
    "1. The following are subject to conscription for military service:\na) male citizens aged 18 to 27 who are, or are obliged to be, on the military register and are not in the reserve […]",
    ["граждане мужского пола в возрасте от 18 до 27 лет, состоящие или обязанные состоять"],
  ),
  rso(
    "defence",
    ...SO_MILITARY,
    36,
    "36 para. 1",
    "1. Срок военной службы устанавливается:\nа) для военнослужащих, имеющих воинское звание офицера и призванных на военную службу, - 18 месяцев;\nб) для военнослужащих, призванных на военную службу, - 12 месяцев; […]",
    "1. The term of military service is:\na) for servicemen who hold an officer's rank and were conscripted, 18 months;\nb) for servicemen who were conscripted, 12 months; […]",
    ["для военнослужащих, призванных на военную службу, - 12 месяцев"],
  ),
  georgia(
    "defence",
    5916285,
    "Defence Code",
    "62 para. 1",
    "1. წვევამდელთა ეროვნულ სამხედრო სამსახურში სავალდებულო გაწვევას ექვემდებარება 18 წლიდან 27 წლამდე პირი, რომელიც იმყოფება წვევამდელთა სამხედრო აღრიცხვაზე და არ აქვს წვევამდელთა ეროვნულ სამხედრო სამსახურში გაწვევისგან გათავისუფლების ან წვევამდელთა ეროვნულ სამხედრო სამსახურში გაწვევის გადავადების საფუძველი.",
    "1. Subject to mandatory conscription into the national military service of conscripts is a person aged 18 to 27 who is on the military register of conscripts and has no ground for exemption from, or deferral of, that conscription.",
    ["სავალდებულო გაწვევას ექვემდებარება 18 წლიდან 27 წლამდე პირი"],
  ),
  georgia(
    "defence",
    5916285,
    "Defence Code",
    "72 para. 2",
    "2. წვევამდელთა ეროვნული სამხედრო სამსახურის ვადებია:\nა) საბრძოლო ქვედანაყოფში სამსახურისთვის − 6 თვე;\nბ) საბრძოლო მხარდაჭერის ან საბრძოლო უზრუნველყოფის ქვედანაყოფში სამსახურისთვის − 8 თვე;\nგ) უმცროს სამეთაურო თანამდებობაზე, საშტაბო თანამდებობაზე ან წინასწარ განსაზღვრული სპეციალობის თანამდებობაზე სამსახურისთვის − 11 თვე.",
    "2. The terms of the national military service of conscripts are:\na) for service in a combat unit, 6 months;\nb) for service in a combat support or combat service support unit, 8 months;\nc) for service in a junior command post, a staff post or a post of a predetermined speciality, 11 months.",
    ["წვევამდელთა ეროვნული სამხედრო სამსახურის ვადებია", "საბრძოლო ქვედანაყოფში სამსახურისთვის"],
  ),
  rso(
    "public_service",
    ...SO_CIVIL,
    21,
    "21",
    "На гражданскую службу вправе поступать граждане Республики Южная Осетия, достигшие возраста 18 лет, владеющие государственными языками Республики Южная Осетия и соответствующие квалификационным требованиям, установленным настоящим Законом.",
    "Citizens of the Republic of South Ossetia who have reached the age of 18, have a command of the state languages of the Republic of South Ossetia and meet the qualification requirements set by this Law have the right to enter the civil service.",
    ["На гражданскую службу вправе поступать граждане Республики Южная Осетия"],
  ),
  rso(
    "public_service",
    ...SO_CIVIL,
    41,
    "41 para. 2",
    "2. Гражданский служащий освобождается от замещаемой должности гражданской службы и увольняется с гражданской службы по решению представителя нанимателя со дня приобретения гражданства другого государства, за исключением гражданства Российской Федерации, если иное не предусмотрено международным договором Республики Южная Осетия.",
    "2. A civil servant is released from the civil service post they hold and dismissed from the civil service, by decision of the employer's representative, from the day they acquire citizenship of another state, except citizenship of the Russian Federation, unless an international treaty of the Republic of South Ossetia provides otherwise.",
    [
      "со дня приобретения гражданства другого государства, за исключением гражданства Российской Федерации",
    ],
  ),
  georgia(
    "public_service",
    3031098,
    "Law on Public Service",
    "27 para. 1",
    "1. მოხელედ შეიძლება მიღებულ იქნეს საქართველოს ქმედუნარიანი მოქალაქე, რომელიც აკმაყოფილებს შემდეგ მოთხოვნებს:\nა) იცის სახელმწიფო ენა;\nბ) მიაღწია 18 წელს;\nგ) აქვს ამ კანონით გათვალისწინებული მოხელის სერტიფიკატი.",
    "1. A legally capable citizen of Georgia may be taken on as an officer if they meet the following requirements:\na) they know the state language;\nb) they have reached the age of 18;\nc) they hold the officer's certificate provided by this Law.",
    ["მოხელედ შეიძლება მიღებულ იქნეს საქართველოს ქმედუნარიანი მოქალაქე"],
  ),
];

/** An article of a federal law of the Russian Federation, from a copy open to any reader. */
const federal = (
  topic: string,
  label: string,
  keeper: string,
  url: string,
  text: string,
  en: string,
  expect: string[],
): ScenarioProvision => ({
  topic,
  label,
  act: null,
  provision: null,
  quote: {
    text,
    lang: "ru",
    translation: { en },
    evidence: [
      {
        publisher: `${keeper}: ${label}, consolidated copy (not the official publication), as read`,
        url,
        read: READ,
        expect,
      },
    ],
  },
});
const consultant = (doc: number, path: string) =>
  `https://www.consultant.ru/document/cons_doc_LAW_${doc}/${path}/`;
const taxCode = (chapter: number, article: number) =>
  `https://legalacts.ru/kodeks/NK-RF-chast-2/razdel-viii/glava-${chapter}/statja-${article}/`;

export const RU_TAXES: ScenarioProvision[] = [
  federal(
    "taxes",
    "Tax Code of the Russian Federation, Art. 224 para. 1 (income of a person)",
    "Legalacts",
    taxCode(23, 224),
    "1. Налоговая ставка устанавливается в следующих размерах:\n13 процентов - если сумма налоговых баз, указанных в пункте 2.1 статьи 210 настоящего Кодекса, за налоговый период равна 2,4 миллиона рублей или менее 2,4 миллиона рублей;\n312 тысяч рублей и 15 процентов суммы налоговых баз, […] превышающей 2,4 миллиона рублей, - если сумма […] превышает 2,4 миллиона рублей и составляет не более 5 миллионов рублей;\n702 тысячи рублей и 18 процентов […] - если сумма […] превышает 5 миллионов рублей и составляет не более 20 миллионов рублей;\n3402 тысячи рублей и 20 процентов […] - если сумма […] превышает 20 миллионов рублей и составляет не более 50 миллионов рублей;\n9402 тысячи рублей и 22 процента суммы налоговых баз, […] превышающей 50 миллионов рублей, - если сумма […] превышает 50 миллионов рублей.",
    "1. The tax rate is set at:\n13 percent, if the tax bases named in paragraph 2.1 of Article 210 of this Code add up in the tax period to 2.4 million roubles or less;\n312 thousand roubles and 15 percent of the tax bases […] above 2.4 million roubles, if they […] add up to more than 2.4 million and not more than 5 million roubles;\n702 thousand roubles and 18 percent […], if they […] add up to more than 5 million and not more than 20 million roubles;\n3,402 thousand roubles and 20 percent […], if they […] add up to more than 20 million and not more than 50 million roubles;\n9,402 thousand roubles and 22 percent of the tax bases […] above 50 million roubles, if they […] add up to more than 50 million roubles.",
    [
      "13 процентов - если сумма налоговых баз, указанных в пункте 2.1 статьи 210 настоящего Кодекса, за налоговый период равна 2,4 миллиона рублей",
      "9402 тысячи рублей и 22 процента суммы налоговых баз",
    ],
  ),
  federal(
    "taxes",
    "Tax Code of the Russian Federation, Art. 284 para. 1 (profit of a company)",
    "Legalacts",
    taxCode(25, 284),
    "1. Налоговая ставка устанавливается в размере 25 процентов, если иное не установлено настоящей статьей. При этом:\nсумма налога, исчисленная по налоговой ставке в размере 7 процентов (8 процентов в 2025 - 2030 годах), зачисляется в федеральный бюджет, если иное не установлено настоящей главой;\nсумма налога, исчисленная по налоговой ставке в размере 18 процентов (17 процентов в 2017 - 2030 годах), зачисляется в бюджеты субъектов Российской Федерации […]",
    "1. The tax rate is set at 25 percent, unless this article provides otherwise. Of this:\nthe tax worked out at the rate of 7 percent (8 percent in 2025–2030) goes to the federal budget, unless this chapter provides otherwise;\nthe tax worked out at the rate of 18 percent (17 percent in 2017–2030) goes to the budgets of the subjects of the Russian Federation […]",
    [
      "Налоговая ставка устанавливается в размере 25 процентов, если иное не установлено настоящей статьей",
      "18 процентов (17 процентов в 2017 - 2030 годах), зачисляется в бюджеты субъектов Российской Федерации",
    ],
  ),
  federal(
    "taxes",
    "Tax Code of the Russian Federation, Art. 164 para. 3 (value added)",
    "Legalacts",
    taxCode(21, 164),
    "3. Налогообложение производится по налоговой ставке 22 процента в случаях, не указанных в пунктах 1, 2 и 4 настоящей статьи.",
    "3. Tax is charged at the rate of 22 percent in the cases not named in paragraphs 1, 2 and 4 of this article.",
    [
      "Налогообложение производится по налоговой ставке 22 процента в случаях, не указанных в пунктах 1, 2 и 4 настоящей статьи",
    ],
  ),
];

export const RU_CITIZENSHIP: ScenarioProvision[] = [
  federal(
    "citizenship",
    "Federal Law No. 138-FZ of 28 April 2023 on citizenship of the Russian Federation, Art. 10 paras. 1 and 2",
    "ConsultantPlus",
    consultant(445998, "24bd20b0b822225fb05bd773252b0be84e536583"),
    "1. Гражданин Российской Федерации, имеющий двойное гражданство или множественное гражданство, рассматривается Российской Федерацией только как гражданин Российской Федерации вне зависимости от места его проживания, за исключением случаев, предусмотренных федеральным законом или международным договором Российской Федерации.\n2. Приобретение гражданином Российской Федерации гражданства (подданства) иностранного государства не влечет за собой прекращение гражданства Российской Федерации.",
    "1. A citizen of the Russian Federation who holds dual or multiple citizenship is regarded by the Russian Federation only as a citizen of the Russian Federation, wherever they live, except in the cases provided by a federal law or an international treaty of the Russian Federation.\n2. A citizen of the Russian Federation acquiring the citizenship of a foreign state does not bring their citizenship of the Russian Federation to an end.",
    [
      "рассматривается Российской Федерацией только как гражданин Российской Федерации",
      "не влечет за собой прекращение гражданства Российской Федерации",
    ],
  ),
];

export const RU_SERVICE: ScenarioProvision[] = [
  federal(
    "defence",
    "Federal Law No. 53-FZ of 28 March 1998 on military duty and military service, Art. 22 para. 1",
    "Legalacts",
    "https://legalacts.ru/doc/FZ-o-voinskoj-objazannosti-i-voennoj-sluzhbe/razdel-iv/statja-22/",
    "1. Призыву на военную службу подлежат:\nа) граждане мужского пола в возрасте от 18 до 30 лет, состоящие на воинском учете или не состоящие, но обязанные состоять на воинском учете и не пребывающие в запасе […]",
    "1. The following are subject to conscription for military service:\na) male citizens aged 18 to 30 who are on the military register, or are not but are obliged to be, and who are not in the reserve […]",
    ["граждане мужского пола в возрасте от 18 до 30 лет, состоящие на воинском учете"],
  ),
  federal(
    "defence",
    "Federal Law No. 53-FZ of 28 March 1998 on military duty and military service, Art. 38 para. 1",
    "ConsultantPlus",
    consultant(18260, "63d103882fc8db710a1e00e243adca21f3987487"),
    "1. Срок военной службы устанавливается: […]\nд) для военнослужащих, призванных на военную службу после 1 января 2008 года, - 12 месяцев; […]",
    "1. The term of military service is: […]\ne) for servicemen conscripted after 1 January 2008, 12 months; […]",
    ["для военнослужащих, призванных на военную службу после 1 января 2008 года, - 12 месяцев"],
  ),
  federal(
    "defence",
    "Federal Law No. 113-FZ of 25 July 2002 on alternative civilian service, Art. 2",
    "ConsultantPlus",
    consultant(37866, "1287368a0a448a211dcd8fb83a720e736fd70255"),
    "Гражданин имеет право на замену военной службы по призыву альтернативной гражданской службой в случаях, если:\nнесение военной службы противоречит его убеждениям или вероисповеданию; […]",
    "A citizen has the right to replace military service by conscription with alternative civilian service if:\nperforming military service is contrary to their convictions or religion; […]",
    ["несение военной службы противоречит его убеждениям или вероисповеданию"],
  ),
  federal(
    "public_service",
    "Federal Law No. 79-FZ of 27 July 2004 on the state civil service, Art. 21 para. 1",
    "ConsultantPlus",
    consultant(48601, "2d41ed58b62b4a6c44c929c32858c34b6c93a34b"),
    "1. На гражданскую службу вправе поступать граждане Российской Федерации, достигшие возраста 18 лет, владеющие государственным языком Российской Федерации и соответствующие квалификационным требованиям, установленным настоящим Федеральным законом.",
    "1. Citizens of the Russian Federation who have reached the age of 18, have a command of the state language of the Russian Federation and meet the qualification requirements set by this Federal Law have the right to enter the civil service.",
    [
      "На гражданскую службу вправе поступать граждане Российской Федерации, достигшие возраста 18 лет",
    ],
  ),
];
