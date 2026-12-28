/**
 * What each authority offers the people of a place that more than one of them
 * holds to be theirs (docs/design/2026-12-every-place-lands.md). People live
 * in one town whoever claims it, so the town has one page; on it the sides
 * stand beside each other, asked the same things in the same words, and a
 * person sees who serves them how: papers, trips, cost, days.
 *
 * Solon does not say who is right, ranks nobody, and orders the sides by their
 * name in the reader's language. A cell nobody has read a page for says so.
 * Every fact is from the page linked beside it, read on the day stated; what
 * was seen only in a search result is not here. What a side's own law punishes
 * comes first, because a person may pay for a question to the wrong office.
 *
 * Words are in English, German and Russian, the languages these towns' people
 * and Solon's readers use for them; others read the English.
 */
import type { TaskText } from "@/lib/config/services/types";

export const MATTERS = ["identity", "birth", "business", "doctor", "legal"] as const;
export type Matter = (typeof MATTERS)[number];

export interface ReadPage {
  title: string;
  url: string;
}
export interface Offer {
  /** Where and how, and whether it can be done from the town. */
  how: TaskText;
  bring?: TaskText;
  fee?: TaskText;
  time?: TaskText;
  sources: readonly ReadPage[];
}
export interface Contact {
  name: TaskText;
  phone?: string;
  url?: string;
  note?: TaskText;
}
export interface ServingSide {
  key: string;
  name: TaskText;
  /** Its own page of this place in the atlas: its names, law and figures. */
  href: string;
  contacts: readonly Contact[];
  /** What its own law can punish about dealing with the other side, or about coming and going. */
  risks: readonly { text: TaskText; sources: readonly ReadPage[] }[];
  offers: Partial<Record<Matter, Offer>>;
}
export interface Serving {
  key: string;
  /** The page that sets the sides' laws beside each other. */
  contest: string;
  /** Every place of the atlas this holds for, each with all inside it. */
  paths: readonly string[];
  matters: readonly Matter[];
  readOn: string;
  sides: readonly ServingSide[];
}

const LAW_1207: ReadPage = {
  title: "Law of Ukraine 1207-VII",
  url: "https://iplex.com.ua/doc.php?code=1207-18",
};
const GE_LAW: ReadPage = {
  title: "Law of Georgia of 23 October 2008, No 431",
  url: "https://matsne.gov.ge/ka/document/view/19132",
};
const SO_ABOUT: ReadPage = {
  title: "Consular information, Ministry of Foreign Affairs of Russia",
  url: "https://www.kdmid.ru/docs/south-ossetia/information-about-the-country/",
};

const CRIMEA: Serving = {
  key: "crimea",
  contest: "crimea",
  paths: ["russia/respublika-krym", "ukraine/avtonomna-respublika-krym"],
  matters: ["identity", "birth", "business", "legal"],
  readOn: "2026-12-28",
  sides: [
    {
      key: "russia",
      name: { en: "Russia", de: "Russland", ru: "Россия" },
      href: "/places/russia/respublika-krym",
      contacts: [
        {
          name: { en: "State services online", de: "Staatliche Dienste online", ru: "Госуслуги" },
          url: "https://www.gosuslugi.ru/",
        },
        {
          name: {
            en: "Service centres (My Documents)",
            de: "Servicezentren («Meine Dokumente»)",
            ru: "МФЦ «Мои документы»",
          },
          phone: "+7 3652 604-920",
          note: {
            en: "Number from a third-party list; the centres' own page did not open.",
            de: "Nummer aus einer fremden Liste; die eigene Seite der Zentren ging nicht auf.",
            ru: "Номер из стороннего списка: собственная страница центров не открылась.",
          },
        },
      ],
      risks: [
        {
          text: {
            en: "Criminal Code, Art. 275 and 275.1: punishes a Russian citizen for helping a foreign state against Russia's security, and for confidential cooperation with one to that end. Whether asking for an ordinary paper could count is not stated.",
            de: "Strafgesetzbuch, Art. 275 und 275.1: bestraft russische Staatsangehörige, die einem fremden Staat gegen die Sicherheit Russlands helfen oder dafür vertraulich mit ihm zusammenarbeiten. Ob schon die Bitte um ein gewöhnliches Papier dazu zählen könnte, steht dort nicht.",
            ru: "Уголовный кодекс, ст. 275 и 275.1: наказывает гражданина России за помощь иностранному государству против безопасности России и за конфиденциальное сотрудничество с ним в этих целях. Может ли сюда попасть обращение за обычным документом, там не сказано.",
          },
          sources: [
            {
              title: "Criminal Code of the Russian Federation, Art. 275.1",
              url: "https://legalacts.ru/kodeks/UK-RF/osobennaja-chast/razdel-x/glava-29/statja-275.1/",
            },
          ],
        },
      ],
      offers: {
        identity: {
          how: {
            en: "Replacing the internal passport: online through the state services, or at a service centre. For a first passport nothing has been read yet.",
            de: "Inlandspass ersetzen: online über die staatlichen Dienste oder in einem Servicezentrum. Zum ersten Pass ist noch nichts gelesen.",
            ru: "Замена внутреннего паспорта: онлайн через Госуслуги или в МФЦ. О первом паспорте пока ничего не прочитано.",
          },
          bring: {
            en: "Application, old passport, two photographs 3.5 × 4.5 cm",
            de: "Antrag, alter Pass, zwei Fotos 3,5 × 4,5 cm",
            ru: "Заявление, старый паспорт, две фотографии 3,5 × 4,5 см",
          },
          fee: {
            en: "300 roubles; 1,500 if lost or damaged",
            de: "300 Rubel; 1500 bei Verlust oder Schaden",
            ru: "300 рублей; 1500 при утрате или порче",
          },
          time: {
            en: "About 5 working days, up to 8 at a service centre",
            de: "Rund 5 Arbeitstage, bis 8 im Servicezentrum",
            ru: "Около 5 рабочих дней, в МФЦ до 8",
          },
          sources: [
            {
              title: "объясняем.рф",
              url: "https://xn--90aivcdt6dxbc.xn--p1ai/articles/questions/social-protection/drugie_mery_podderzhki/kak-pomenyat-pasport-v-2026-godu/",
            },
          ],
        },
        birth: {
          how: {
            en: "At the registry office or a service centre, by one parent. It can be filed online; the papers are then shown once in person.",
            de: "Beim Standesamt oder in einem Servicezentrum, durch einen Elternteil. Online einreichen geht; die Papiere zeigt man dann einmal vor Ort.",
            ru: "В загсе или МФЦ, достаточно одного из родителей. Подать можно онлайн, затем один раз показать документы лично.",
          },
          bring: {
            en: "The medical birth document, the parents' identity papers",
            de: "Die ärztliche Geburtsbescheinigung, die Ausweise der Eltern",
            ru: "Медицинский документ о рождении, документы родителей",
          },
          time: {
            en: "To be filed within a month of the birth",
            de: "Innert eines Monats nach der Geburt einzureichen",
            ru: "Подать в течение месяца после рождения",
          },
          sources: [
            {
              title: "Federal Law 143-FZ, Art. 16",
              url: "https://www.zakonrf.info/doc-15198934/gl2-st16/",
            },
          ],
        },
        business: {
          how: {
            en: "As a self-employed person: in the tax service's app, on its site or through a bank, with no visit. Up to 2.4 million roubles a year.",
            de: "Als selbständige Person: in der App der Steuerbehörde, auf ihrer Website oder über eine Bank, ohne Besuch. Bis 2,4 Millionen Rubel im Jahr.",
            ru: "Как самозанятый: в приложении «Мой налог», на сайте налоговой или через банк, без визита. До 2,4 млн рублей в год.",
          },
          bring: {
            en: "Passport and a photo of yourself",
            de: "Pass und ein Selfie",
            ru: "Паспорт и селфи",
          },
          fee: {
            en: "Tax: 4% on what people pay you, 6% on what firms pay you",
            de: "Steuer: 4 % auf Zahlungen von Privaten, 6 % auf Zahlungen von Firmen",
            ru: "Налог: 4 % с оплаты от людей, 6 % от фирм",
          },
          time: { en: "A few minutes", de: "Wenige Minuten", ru: "Несколько минут" },
          sources: [{ title: "Federal Tax Service", url: "https://npd.nalog.ru/" }],
        },
        legal: {
          how: {
            en: "State Legal Bureau, Simferopol, Kyivska (Kievskaya) 16, +7 3652 528-845. For certain groups only; the page does not list them.",
            de: "Staatliches Rechtsbüro, Simferopol, Kiewer Strasse 16, +7 3652 528-845. Nur für bestimmte Gruppen; die Seite zählt sie nicht auf.",
            ru: "Государственное юридическое бюро, Симферополь, ул. Киевская, 16, +7 3652 528-845. Только для отдельных категорий; на странице они не перечислены.",
          },
          bring: {
            en: "Identity paper and proof that you belong to such a group",
            de: "Ausweis und Nachweis, dass Sie zu einer solchen Gruppe gehören",
            ru: "Документ, удостоверяющий личность, и подтверждение права на помощь",
          },
          fee: { en: "Free", de: "Kostenlos", ru: "Бесплатно" },
          sources: [
            {
              title: "ruinformer.com, 31 March 2026",
              url: "https://ruinformer.com/page/v-krymu-nachalo-rabotu-gosudarstvennoe-juridicheskoe-bjuro",
            },
          ],
        },
      },
    },
    {
      key: "ukraine",
      name: { en: "Ukraine", de: "Ukraine", ru: "Украина" },
      href: "/places/ukraine/avtonomna-respublika-krym",
      contacts: [
        {
          name: {
            en: "Mission of the President of Ukraine in Crimea",
            de: "Vertretung des Präsidenten der Ukraine auf der Krim",
            ru: "Представительство президента Украины в Крыму",
          },
          phone: "0 800 502 192",
          url: "https://ppu.gov.ua/",
        },
        {
          name: {
            en: "State services online (Diia)",
            de: "Staatliche Dienste online (Dija)",
            ru: "Дія",
          },
          url: "https://diia.gov.ua/",
        },
        {
          name: { en: "Ombudsman", de: "Ombudsstelle", ru: "Уполномоченный по правам человека" },
          phone: "+380 44 299 74 08",
          url: "https://www.ombudsman.gov.ua/",
        },
      ],
      risks: [
        {
          text: {
            en: "Criminal Code, Art. 111-1: punishes a citizen of Ukraine for, among other things, freely taking a post with the other side's authorities, publicly calling for support of them, and doing business in cooperation with them.",
            de: "Strafgesetzbuch, Art. 111-1: bestraft ukrainische Staatsangehörige unter anderem dafür, freiwillig ein Amt bei den Behörden der anderen Seite anzunehmen, öffentlich zu ihrer Unterstützung aufzurufen und in Zusammenarbeit mit ihnen Geschäfte zu betreiben.",
            ru: "Уголовный кодекс, ст. 111-1: наказывает гражданина Украины, в частности, за добровольное занятие должности в органах другой стороны, публичные призывы к их поддержке и ведение бизнеса во взаимодействии с ними.",
          },
          sources: [
            {
              title: "Criminal Code of Ukraine, Art. 111-1",
              url: "https://i.factor.ua/law-455/section-1525/article-33542/",
            },
          ],
        },
        {
          text: {
            en: "Getting the other side's citizenship automatically does not cost Ukrainian citizenship. The Ministry of Justice said in 2024 that people who were forced to take its passport are not punished.",
            de: "Wer die Staatsbürgerschaft der anderen Seite automatisch erhielt, verliert die ukrainische nicht. Das Justizministerium sagte 2024, wer zu deren Pass gezwungen wurde, werde nicht bestraft.",
            ru: "Автоматическое получение гражданства другой стороны не лишает украинского. Министерство юстиции в 2024 году заявило, что тех, кого вынудили взять её паспорт, не наказывают.",
          },
          sources: [
            { ...LAW_1207, title: `${LAW_1207.title}, Art. 5` },
            {
              title: "UNIAN, 30 September 2024",
              url: "https://www.unian.ua/society/otrimannya-rosiyskogo-pasporta-na-tot-v-minyusti-roz-yasnili-chi-bude-pokarannya-novini-ukrajini-amp-12772674.html",
            },
          ],
        },
      ],
      offers: {
        identity: {
          how: {
            en: "At a Ukrainian consulate abroad. No way to apply from Crimea was found. The page is from 2022.",
            de: "Bei einem ukrainischen Konsulat im Ausland. Ein Weg von der Krim aus wurde nicht gefunden. Die Seite ist von 2022.",
            ru: "В консульстве Украины за границей. Способа подать из Крыма не найдено. Страница 2022 года.",
          },
          bring: {
            en: "Ukrainian birth certificate, copies of the parents' passports if you have them, any proof of citizenship",
            de: "Ukrainische Geburtsurkunde, wenn möglich Passkopien der Eltern, jeder Nachweis der Staatsbürgerschaft",
            ru: "Украинское свидетельство о рождении, по возможности копии паспортов родителей, любое подтверждение гражданства",
          },
          time: {
            en: "2 to 3 months or more",
            de: "2 bis 3 Monate oder mehr",
            ru: "2–3 месяца и дольше",
          },
          sources: [
            {
              title: "Radio Svoboda, 2 August 2022",
              url: "https://www.radiosvoboda.org/a/pasport-hromadianyna-ukrainy-krymchany-krym/31970829.html",
            },
          ],
        },
        birth: {
          how: {
            en: "In three steps: a Ukrainian court confirms the birth (can be filed online), you apply on Diia with the decision's number, and you collect the certificate once in person at a registry office. A birth paper issued by the other side may be attached.",
            de: "In drei Schritten: Ein ukrainisches Gericht bestätigt die Geburt (online einreichbar), Sie beantragen die Urkunde auf Dija mit der Nummer des Entscheids und holen sie einmal persönlich beim Standesamt ab. Ein Geburtspapier der anderen Seite darf beiliegen.",
            ru: "В три шага: украинский суд подтверждает рождение (подать можно онлайн), вы подаёте заявление в «Дії» с номером решения и один раз лично забираете свидетельство в загсе. Можно приложить документ о рождении, выданный другой стороной.",
          },
          bring: {
            en: "The medical birth document, copies of the parents' passports, the marriage certificate if there is one",
            de: "Die ärztliche Geburtsbescheinigung, Passkopien der Eltern, die Heiratsurkunde, falls vorhanden",
            ru: "Медицинский документ о рождении, копии паспортов родителей, свидетельство о браке, если есть",
          },
          fee: { en: "No court fee", de: "Keine Gerichtsgebühr", ru: "Без судебного сбора" },
          time: {
            en: "The court treats it as urgent; the certificate comes the day you hand in the decision",
            de: "Das Gericht behandelt es dringlich; die Urkunde gibt es am Tag, an dem Sie den Entscheid abgeben",
            ru: "Суд рассматривает срочно; свидетельство выдают в день подачи решения",
          },
          sources: [
            {
              title: "Ombudsman of Ukraine, 20 July 2023",
              url: "https://www.ombudsman.gov.ua/news_details/narodzhennya-ditini-na-timchasovo-okupovanij-teritoriyi-ukrayini-yak-legalizuvati-svidoctvo-pro-narodzhennya",
            },
            {
              title: "Diia, 8 June 2021",
              url: "https://diia.gov.ua/news/meshkanci-timchasovogo-okupovanih-teritorij-mozhut-skoristatisya-servisom-yemalyatko",
            },
          ],
        },
        business: {
          how: {
            en: "Online on Diia with an electronic signature. A business registered in Crimea may work only once its tax address is moved elsewhere in Ukraine.",
            de: "Online auf Dija mit elektronischer Unterschrift. Ein auf der Krim eingetragenes Geschäft darf erst arbeiten, wenn seine Steueradresse anderswo in der Ukraine liegt.",
            ru: "Онлайн в «Дії» с электронной подписью. Бизнес, зарегистрированный в Крыму, может работать только после переноса налогового адреса в другое место Украины.",
          },
          bring: {
            en: "Electronic signature",
            de: "Elektronische Unterschrift",
            ru: "Электронная подпись",
          },
          fee: { en: "Free", de: "Kostenlos", ru: "Бесплатно" },
          time: {
            en: "Within 2 working days",
            de: "Innert 2 Arbeitstagen",
            ru: "До 2 рабочих дней",
          },
          sources: [
            { title: "Diia", url: "https://diia.gov.ua/services/reyestraciya-fop" },
            { ...LAW_1207, title: `${LAW_1207.title}, Art. 13` },
          ],
        },
        legal: {
          how: {
            en: "From Crimea, by message or call through the free legal aid service's Telegram and website. A lawyer in court is for certain groups, such as people with little money.",
            de: "Von der Krim aus, per Nachricht oder Anruf über Telegram und die Website der kostenlosen Rechtshilfe. Eine Vertretung vor Gericht gibt es für bestimmte Gruppen, etwa Menschen mit wenig Geld.",
            ru: "Из Крыма: сообщением или звонком через Telegram и сайт бесплатной правовой помощи. Адвокат в суде — для отдельных категорий, например для малоимущих.",
          },
          fee: { en: "Free", de: "Kostenlos", ru: "Бесплатно" },
          sources: [
            {
              title: "Yurydychna Hazeta, 23 May 2025",
              url: "https://yur-gazeta.com/golovna/yak-otrimati-bezoplatnu-pravnichu-dopomoga-dlya-meshkanciv-tot--rozyasnennya-minyustu.html",
            },
          ],
        },
      },
    },
  ],
};

const SOUTH_OSSETIA: Serving = {
  key: "south-ossetia",
  contest: "south-ossetia",
  paths: ["south-ossetia"],
  matters: ["identity", "birth", "business", "doctor", "legal"],
  readOn: "2026-12-28",
  sides: [
    {
      key: "georgia",
      name: { en: "Georgia", de: "Georgien", ru: "Грузия" },
      href: "/places/world/georgia",
      contacts: [
        {
          name: {
            en: "State Minister for Reconciliation and Civic Equality",
            de: "Staatsministerium für Versöhnung und Bürgergleichheit",
            ru: "Аппарат госминистра по вопросам примирения и гражданского равноправия",
          },
          phone: "+995 32 299 02 06",
          url: "https://smr.gov.ge/en/page/36/contact-us",
        },
        {
          name: {
            en: "Civil registry (Public Service Development Agency)",
            de: "Zivilregister (Public Service Development Agency)",
            ru: "Гражданский реестр (Агентство развития госсервисов)",
          },
          phone: "+995 32 240 10 10",
          url: "https://sda.gov.ge/en/",
        },
      ],
      risks: [
        {
          text: {
            en: "Foreigners and stateless people may enter the region only from Gori; another way in can be punished. People who hold Georgia's neutral documents are exempt (Art. 4). Some business there needs Georgia's special consent (Art. 6).",
            de: "Ausländische und staatenlose Personen dürfen nur von Gori her in die Region; ein anderer Weg kann bestraft werden. Ausgenommen ist, wer Georgiens neutrale Papiere hat (Art. 4). Manche Geschäfte dort brauchen Georgiens besondere Zustimmung (Art. 6).",
            ru: "Иностранцы и лица без гражданства могут въезжать в регион только со стороны Гори; другой путь может быть наказан. Исключение — владельцы нейтральных документов Грузии (ст. 4). Для некоторых видов бизнеса там нужно особое согласие Грузии (ст. 6).",
          },
          sources: [GE_LAW],
        },
      ],
      offers: {
        identity: {
          how: {
            en: "A neutral identity card and travel document for people who live there and hold no Georgian papers; at the civil registry's offices. Or citizenship by a shorter way for those born there before 21 December 1991 and their descendants.",
            de: "Ein neutraler Ausweis und ein neutrales Reisedokument für Menschen, die dort wohnen und keine georgischen Papiere haben, bei den Stellen des Zivilregisters. Oder die Staatsbürgerschaft auf kürzerem Weg für alle, die vor dem 21. Dezember 1991 dort geboren sind, und ihre Nachkommen.",
            ru: "Нейтральное удостоверение личности и проездной документ для тех, кто живёт там и не имеет грузинских документов, в отделениях гражданского реестра. Или гражданство по упрощённому пути для родившихся там до 21 декабря 1991 года и их потомков.",
          },
          fee: {
            en: "Citizenship: free. Neutral papers: not stated in the law",
            de: "Staatsbürgerschaft: kostenlos. Neutrale Papiere: im Gesetz nicht genannt",
            ru: "Гражданство: бесплатно. Нейтральные документы: в законе не указано",
          },
          time: {
            en: "Citizenship: 1 month",
            de: "Staatsbürgerschaft: 1 Monat",
            ru: "Гражданство: 1 месяц",
          },
          sources: [
            {
              title: "Law of Georgia on registration and identity documents",
              url: "https://matsne.gov.ge/en/document/view/31504",
            },
            {
              title: "State Minister's Office, 2019",
              url: "https://smr.gov.ge/en/news/read/1472/",
            },
          ],
        },
        birth: {
          how: {
            en: "At an office of the civil registry. A birth paper issued by the other side can be taken into account. How it goes for a birth in the town itself is not described.",
            de: "Bei einer Stelle des Zivilregisters. Ein Geburtspapier der anderen Seite kann berücksichtigt werden. Wie es bei einer Geburt in der Stadt selbst geht, ist nicht beschrieben.",
            ru: "В отделении гражданского реестра. Документ о рождении, выданный другой стороной, может быть учтён. Как быть с рождением в самом городе, не описано.",
          },
          bring: {
            en: "The parents' identity papers, the marriage certificate if there is one",
            de: "Die Ausweise der Eltern, die Heiratsurkunde, falls vorhanden",
            ru: "Документы родителей, свидетельство о браке, если есть",
          },
          fee: { en: "Free", de: "Kostenlos", ru: "Бесплатно" },
          time: {
            en: "By the next working day",
            de: "Bis zum nächsten Arbeitstag",
            ru: "На следующий рабочий день",
          },
          sources: [
            {
              title: "Public Service Development Agency",
              url: "https://sda.gov.ge/en/products/birth-registration/",
            },
            { ...GE_LAW, title: `${GE_LAW.title}, Art. 8` },
          ],
        },
        business: {
          how: {
            en: "Registration as an individual entrepreneur. Whether a business in the town itself can be registered was not found.",
            de: "Eintrag als Einzelunternehmen. Ob ein Geschäft in der Stadt selbst eingetragen werden kann, wurde nicht gefunden.",
            ru: "Регистрация индивидуальным предпринимателем. Можно ли зарегистрировать дело в самом городе, найти не удалось.",
          },
          fee: {
            en: "26 lari; 75 the same day",
            de: "26 Lari; 75 am selben Tag",
            ru: "26 лари; 75 в тот же день",
          },
          time: { en: "1 working day", de: "1 Arbeitstag", ru: "1 рабочий день" },
          sources: [
            {
              title: "National Agency of Public Registry",
              url: "https://napr.gov.ge/en/page/fees-and-terms",
            },
          ],
        },
        doctor: {
          how: {
            en: "Free hospital treatment for people of the region who hold no Georgian identity card or passport. A commission decides every week, within its budget; transport can be arranged.",
            de: "Kostenlose Spitalbehandlung für Menschen aus der Region ohne georgischen Ausweis oder Pass. Eine Kommission entscheidet jede Woche, im Rahmen ihres Budgets; ein Transport kann organisiert werden.",
            ru: "Бесплатное лечение в больнице для жителей региона без грузинского удостоверения или паспорта. Решает комиссия раз в неделю в пределах бюджета; можно организовать перевозку.",
          },
          bring: {
            en: "Written application, copy of an identity paper, medical form 100, the hospital's cost estimate",
            de: "Schriftlicher Antrag, Ausweiskopie, Arztformular 100, Kostenvoranschlag des Spitals",
            ru: "Письменное заявление, копия документа, медицинская форма 100, смета больницы",
          },
          fee: { en: "Free", de: "Kostenlos", ru: "Бесплатно" },
          sources: [
            {
              title: "State referral programme",
              url: "https://smr.gov.ge/en/page/42/referaluri-momsaxurebis-saxelmwifo-programa",
            },
          ],
        },
        legal: {
          how: {
            en: "Advice by phone from the Legal Aid Service, +995 32 292 00 55, for any citizen. Whether holders of neutral papers may call is not stated. The page is from 2018.",
            de: "Rat am Telefon vom Rechtshilfedienst, +995 32 292 00 55, für alle Staatsangehörigen. Ob das auch mit neutralen Papieren gilt, steht dort nicht. Die Seite ist von 2018.",
            ru: "Консультация по телефону Службы правовой помощи, +995 32 292 00 55, для любого гражданина. Доступна ли она с нейтральными документами, не сказано. Страница 2018 года.",
          },
          fee: { en: "Free", de: "Kostenlos", ru: "Бесплатно" },
          sources: [
            {
              title: "Legal Aid Service of Georgia, 2018",
              url: "http://www.legalaid.ge/index.php/en/p/5/1342/the-call-center-was-launched-in-the-legal-aid-serv",
            },
          ],
        },
      },
    },
    {
      key: "south-ossetia",
      name: { en: "South Ossetia", de: "Südossetien", ru: "Южная Осетия" },
      href: "/places/south-ossetia",
      contacts: [
        {
          name: {
            en: "Government, citizens' appeals",
            de: "Regierung, Anliegen der Bevölkerung",
            ru: "Правительство, обращения граждан",
          },
          phone: "+7 8502 45-18-50",
          url: "https://rsogov.org/citizens/contacts",
        },
        {
          name: {
            en: "Police 102, ambulance 103, fire 101",
            de: "Polizei 102, Ambulanz 103, Feuerwehr 101",
            ru: "Полиция 102, скорая 103, пожарные 101",
          },
          url: SO_ABOUT.url,
        },
      ],
      risks: [
        {
          text: {
            en: "Its courts apply the Russian Criminal Code. Crossing the line without its papers has been punished with a fine and expulsion, and in 2025 a case for treason was opened against a resident over contact with Georgian services.",
            de: "Ihre Gerichte wenden das russische Strafgesetzbuch an. Wer die Linie ohne ihre Papiere überschritt, wurde gebüsst und ausgewiesen, und 2025 wurde gegen eine ansässige Person ein Verfahren wegen Hochverrats eröffnet, wegen Kontakten zu georgischen Diensten.",
            ru: "Её суды применяют Уголовный кодекс России. За переход линии без её документов назначали штраф и выдворение, а в 2025 году против жителя возбудили дело о государственной измене из-за контактов с грузинскими спецслужбами.",
          },
          sources: [
            { title: "cominf.org, December 2026", url: "https://cominf.org/node/1166573334" },
            { title: "cominf.org, April 2025", url: "https://cominf.org/node/1166562666" },
          ],
        },
      ],
      offers: {
        identity: {
          how: {
            en: "Passport for travel abroad, valid 5 years: at the Foreign Ministry, Khetagurova 1, +7 8502 45-22-43, in person or by a person with your notarised authority. For the internal passport nothing has been read yet.",
            de: "Reisepass, 5 Jahre gültig: beim Aussenministerium, Chetagurow-Strasse 1, +7 8502 45-22-43, selbst oder durch jemanden mit Ihrer beglaubigten Vollmacht. Zum Inlandspass ist noch nichts gelesen.",
            ru: "Заграничный паспорт на 5 лет: в МИД, ул. Хетагурова, 1, +7 8502 45-22-43, лично или через человека с нотариальной доверенностью. О внутреннем паспорте пока ничего не прочитано.",
          },
          bring: {
            en: "Identity paper, three photographs 35 × 45 mm, receipt for the fee; men aged 18 to 27 also a military paper",
            de: "Ausweis, drei Fotos 35 × 45 mm, Quittung der Gebühr; Männer von 18 bis 27 auch ein Militärpapier",
            ru: "Документ, удостоверяющий личность, три фотографии 35 × 45 мм, квитанция о пошлине; мужчинам 18–27 лет — военный документ",
          },
          sources: [
            {
              title: "Ministry of Foreign Affairs",
              url: "https://www.mfa.rsogov.org/en/node/1133",
            },
          ],
        },
        birth: {
          how: {
            en: "At the registry office where the child was born or a parent lives; one parent, a relative or the hospital can file.",
            de: "Beim Standesamt am Geburtsort oder am Wohnort eines Elternteils; ein Elternteil, Verwandte oder das Spital können einreichen.",
            ru: "В загсе по месту рождения или месту жительства родителя; подать может один из родителей, родственник или больница.",
          },
          bring: {
            en: "The medical birth document, the parents' identity papers",
            de: "Die ärztliche Geburtsbescheinigung, die Ausweise der Eltern",
            ru: "Медицинский документ о рождении, документы родителей",
          },
          fee: {
            en: "A state fee; the amount is not stated",
            de: "Eine staatliche Gebühr; der Betrag steht nicht da",
            ru: "Госпошлина; сумма не указана",
          },
          time: {
            en: "To be filed within a month of the birth",
            de: "Innert eines Monats nach der Geburt einzureichen",
            ru: "Подать в течение месяца после рождения",
          },
          sources: [
            {
              title: "Law on civil status acts, Art. 14–16",
              url: "https://parliamentrso.org/node/3340",
            },
          ],
        },
        business: {
          how: {
            en: "Registration as a sole entrepreneur, filed directly with the registering body where you live. The signature is notarised.",
            de: "Eintrag als Einzelunternehmen, direkt bei der Registerstelle am Wohnort. Die Unterschrift wird beglaubigt.",
            ru: "Регистрация индивидуальным предпринимателем: подаётся напрямую в регистрирующий орган по месту жительства. Подпись заверяется у нотариуса.",
          },
          bring: {
            en: "Application, copy of an identity paper, proof of the fee",
            de: "Antrag, Ausweiskopie, Nachweis der Gebühr",
            ru: "Заявление, копия документа, квитанция о пошлине",
          },
          time: {
            en: "At most 5 working days",
            de: "Höchstens 5 Arbeitstage",
            ru: "Не более 5 рабочих дней",
          },
          sources: [
            {
              title: "Law on state registration, Art. 8, 9, 26",
              url: "https://parliamentrso.org/node/5470",
            },
          ],
        },
        doctor: {
          how: {
            en: "At the Republican Medical Centre in the town, with its clinics, maternity ward and ambulance. Serious cases are sometimes sent to North Ossetia in Russia.",
            de: "Im Republikanischen Medizinischen Zentrum der Stadt, mit Praxen, Geburtsabteilung und Ambulanz. Schwere Fälle kommen manchmal nach Nordossetien in Russland.",
            ru: "В Республиканском медицинском центре города: поликлиники, роддом, скорая. Тяжёлых больных иногда направляют в Северную Осетию (Россия).",
          },
          fee: { en: "Free", de: "Kostenlos", ru: "Бесплатно" },
          sources: [SO_ABOUT],
        },
      },
    },
  ],
};

export const SERVING: readonly Serving[] = [CRIMEA, SOUTH_OSSETIA];

export const servingByKey = (key: string): Serving | null =>
  SERVING.find((s) => s.key === key) ?? null;
/** Who answers for a place of the atlas, where more than one does and Solon has read what they offer. */
export const servingFor = (path: string): Serving | null =>
  SERVING.find((s) => s.paths.some((p) => path === p || path.startsWith(`${p}/`))) ?? null;
