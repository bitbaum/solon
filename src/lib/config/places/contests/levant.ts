/**
 * The places of the Israeli-Palestinian conflict and the Golan Heights, compared question by
 * question (design: docs/design/2026-11-contested-law.md §4.1 shape C, §5.2). Data only: the
 * shape and its checks are `src/lib/places/contested.ts`, the topics `../contested.ts`.
 *
 * Who governs which part of a place, over whom, and who regards it as part of its territory is
 * quoted, never said in Solon's words: the West Bank's Areas A, B and C and each side's
 * jurisdiction are the words of the Interim Agreement both sides signed (1995); a claim is the
 * claimant's own text; how the United Nations describes a place is its resolutions' words,
 * attributed. Every page below was opened on the day it says; `pnpm run statistics:verify`
 * re-reads each one (PDFs by their text) and fails when its words are gone.
 */
import type { z } from "zod";
import type { ContestInput } from "@/lib/places/contested";
import type { wordingSchema } from "@/lib/statistics/records";

type Quote = z.input<typeof wordingSchema>;
type Evidence = Quote["evidence"];

const READ = "2026-12-01";

// ── Pages ────────────────────────────────────────────────────────────────────────────────

const KNESSET = (file: string, title: string, expect: string[]) => ({
  publisher: `The Knesset: ${title}, unofficial English translation including the amendments adopted through 1 May 2022, as read`,
  url: `https://m.knesset.gov.il/EN/activity/documents/BasicLawsPDF/${file}.pdf`,
  read: READ,
  expect,
});
const IL_JERUSALEM = KNESSET("BasicLawJerusalem", "Basic-Law: Jerusalem the Capital of Israel", [
  "1. The complete and united Jerusalem is the capital of Israel.",
  "the limits of Jerusalem include, for the purpose of",
  "the expansion of the limits of the Jerusalem",
]);
const IL_LIBERTY = KNESSET("BasicLawLiberty", "Basic-Law: Human Dignity and Liberty", [
  "6. (a) Every person is free to exit Israel.",
  "(b) Every Israeli citizen who is abroad is entitled to enter",
]);
const IL_MILITARY = KNESSET("BasicLawTheMilitary", "Basic-Law: The Military", [
  "1. The Israel Defense Forces are the army of the State.",
  "4. The duty to serve in the army, and to enlist to the army shall be",
]);
const IL_ECONOMY = KNESSET("BasicLawStateEconomy", "Basic-Law: The State Economy", [
  "shall not be introduced, and their rates shall not be",
]);
const IL_TRANSLATOR =
  "The Knesset (unofficial English translation by Dr. Sheila Hattis Rolef; the authentic text is in Hebrew)";

/** The Golan Heights Law (1981): the Knesset publishes no English text; this is a published translation. */
const IL_GOLAN_LAW = {
  publisher:
    "Jewish Virtual Library: the Golan Heights Law (14 December 1981), English translation, as read",
  url: "https://jewishvirtuallibrary.org/the-golan-heights-law",
  read: READ,
  expect: [
    "The Law, jurisdiction and administration of the state shall apply to the Golan Heights, as described in the Appendix.",
  ],
};
const IL_GOLAN_TRANSLATOR =
  "Jewish Virtual Library (English translation; the authentic text is in Hebrew)";

const PWC = (country: string, reviewed: string, path: string, expect: string[]) => ({
  publisher: `PwC Worldwide Tax Summaries: ${country} (reviewed ${reviewed}), a summary of the law and not the law, as read`,
  url: `https://taxsummaries.pwc.com/${path}`,
  read: READ,
  expect,
});
const IL_PIT = PWC("Israel", "29 June 2026", "israel/individual/taxes-on-personal-income", [
  "Taxation of individuals is imposed in graduated rates ranging up to 47%",
  "resulting in a 50% maximum income tax rate",
]);
const IL_CIT = PWC("Israel", "29 June 2026", "israel/corporate/taxes-on-corporate-income", [
  "The corporate tax rate is 23% in 2026",
]);
const IL_VAT = PWC("Israel", "29 June 2026", "israel/corporate/other-taxes", [
  "The 2025 current rate of VAT is 18%",
]);
const PS_PIT = PWC(
  "Palestinian territories",
  "12 August 2026",
  "palestinian-territories/individual/taxes-on-personal-income",
  ["From 1 to 75,000 Israeli shekels (ILS): 5%", "From ILS 150,001 and above: 15%"],
);
const PS_CIT = PWC(
  "Palestinian territories",
  "12 August 2026",
  "palestinian-territories/corporate/taxes-on-corporate-income",
  ["A rate of 15% is levied on the taxable income of any legal entity"],
);
const PS_VAT = PWC(
  "Palestinian territories",
  "12 August 2026",
  "palestinian-territories/corporate/other-taxes",
  ["The VAT rate in Palestine is 16% on the deals that are subject to VAT"],
);

const PS_BASIC_LAW = {
  publisher:
    "Constitute Project: Palestine's Constitution of 2003 with Amendments through 2005 (the Amended Basic Law), English translation, as read",
  url: "https://www.constituteproject.org/constitution/Palestine_2005?lang=en",
  read: READ,
  expect: [
    "Jerusalem is the capital of Palestine.",
    "Palestinian citizenship shall be regulated by law.",
    "Freedom of residence and movement shall be guaranteed within the limits of the law.",
    "No Palestinian may be deported from the homeland, prevented or prohibited from returning to or leaving it, deprived of his citizenship, or handed over to any foreign entity.",
    "To propose laws. Rejected proposals may not be resubmitted within the same term.",
    "The Council of Ministers shall have the right to transmit draft laws to the Legislative Council",
    "Public taxes and duties shall be imposed, amended and repealed only by law.",
    "The Security Forces and the Police are regular forces. They are the armed forces in the country.",
  ],
};
const PS_TRANSLATOR = "Constitute Project (English translation; the authentic text is in Arabic)";

/** President Abbas's letter applying for UN membership, as the UN circulated it (A/66/371). */
const PS_UN_APPLICATION = {
  publisher:
    "United Nations: A/66/371–S/2011/592, Application of Palestine for admission to membership in the United Nations (23 September 2011), as read",
  url: "https://documents.un.org/api/symbol/access?s=A/66/371&l=en&t=pdf",
  read: READ,
  expect: [
    "by according bilateral recognition to the State of Palestine on the basis of the 4 June 1967 borders, with East Jerusalem as its capital",
  ],
};

const SY_DECLARATION = {
  publisher:
    "ConstitutionNet: the Constitutional Declaration of the Syrian Arab Republic (13 March 2025), an unofficial English translation marked by its publisher as automated, as read",
  url: "https://constitutionnet.org/sites/default/files/2025-03/2025.03.13%20-%20Constitutional%20declaration%20%28English%29.pdf",
  read: READ,
  expect: [
    "It is an indivisible",
    "geographical and political unit, and no part of it may be relinquished.",
    "The State is committed to preserving the unity of Syrian territory",
    "The President of the Republic has the right to propose laws.",
    "Proposing and approving laws.",
    "The citizen has the freedom of movement, and the citizen may not be deported from his",
    "The army is a professional national institution whose mission is to protect the country and",
  ],
};
const SY_TRANSLATOR =
  "ConstitutionNet (unofficial translation, marked as automated; the authentic text is in Arabic)";

/** The Interim Agreement as the UN circulated it (A/51/889–S/1997/357), from UN Peacemaker. */
const OSLO_II = {
  publisher:
    "UN Peacemaker: Israeli-Palestinian Interim Agreement on the West Bank and the Gaza Strip, Washington, 28 September 1995, as circulated by the UN (A/51/889–S/1997/357), as read",
  url: "https://peacemaker.un.org/sites/default/files/document/files/2024/05/il20ps950928interimagreementwestbankgazastrip28osloii29.pdf",
  read: READ,
  expect: [
    "The two sides view the West Bank and the Gaza Strip as a single territorial unit",
    '"Area A" means the populated areas delineated by a red line and shaded in brown on attached map No. 1',
    '"Area B" means the populated areas delineated by a red line and shaded in yellow on attached map No. 1',
    '"Area C" means areas of the West Bank outside Areas A and B',
    "The territorial jurisdiction of the Council shall encompass Gaza Strip territory",
    "the territorial and functional jurisdiction of the Council will apply to all persons, except for Israelis",
    "Israel, through its military government, has the authority over areas that are not under the territorial jurisdiction of the Council",
    "This provision shall not derogate from Israel's applicable legislation over Israelis in personam.",
  ],
};
const OSLO = "Interim Agreement on the West Bank and the Gaza Strip (1995)";

const UNSC = (symbol: string, expect: string[]) => ({
  publisher: `United Nations Security Council: resolution ${symbol}, as read`,
  url: `https://documents.un.org/api/symbol/access?s=S/RES/${symbol.replace(/ /g, "")}&l=en&t=pdf`,
  read: READ,
  expect,
});
const RES_497 = UNSC("497 (1981)", [
  "Decides that the Israeli decision to impose its laws, jurisdiction and administration in the occupied Syrian Golan Heights is null and void and without international legal effect",
]);
const RES_478 = UNSC("478 (1980)", [
  "Holy City of Jerusalem",
  "are null and void and must be rescinded forthwith",
]);
const RES_2334 = UNSC("2334 (2016)", [
  "Reaffirms that the establishment by Israel of settlements in the Palestinian territory occupied since 1967, including East Jerusalem, has no legal validity",
]);
const RES_2803 = UNSC("2803 (2025)", [
  "Welcomes the establishment of the Board of Peace (BoP) as a transitional",
  "administration with international legal personality",
  "until such time as the Palestinian Authority (PA) has satisfactorily completed its reform",
  "save for a security perimeter presence",
]);

// ── Words used by more than one place ──────────────────────────────────────────────────────

/** Words read in English: a published translation, or a text whose language is English. */
const en = (text: string, evidence: Evidence): Quote => ({ text, lang: "en", evidence });

const PS_CLAIM = {
  label: "Application of Palestine for admission to membership in the United Nations (2011)",
  quote: en(
    "Furthermore, the vast majority of the international community has stood in support of our inalienable rights as a people, including to statehood, by according bilateral recognition to the State of Palestine on the basis of the 4 June 1967 borders, with East Jerusalem as its capital […]",
    [PS_UN_APPLICATION],
  ),
};
const SINGLE_UNIT = {
  label: `${OSLO}, Art. XI para. 1`,
  quote: en(
    "The two sides view the West Bank and the Gaza Strip as a single territorial unit, the integrity and status of which will be preserved during the interim period.",
    [OSLO_II],
  ),
};
const COUNCIL_JURISDICTION = {
  label: `${OSLO}, Art. XVII para. 2`,
  quote: en(
    "a. The territorial jurisdiction of the Council shall encompass Gaza Strip territory, except for the Settlements and the Military Installation Area shown on map No. 2, and West Bank territory, except for Area C which, except for the issues that will be negotiated in the permanent status negotiations, will be gradually transferred to Palestinian jurisdiction […]\nc. the territorial and functional jurisdiction of the Council will apply to all persons, except for Israelis, unless otherwise provided in this Agreement.",
    [OSLO_II],
  ),
};
const ISRAEL_JURISDICTION = {
  label: `${OSLO}, Art. XVII para. 4`,
  quote: en(
    "a. Israel, through its military government, has the authority over areas that are not under the territorial jurisdiction of the Council, powers and responsibilities not transferred to the Council and Israelis.\nb. To this end, the Israeli military government shall retain the necessary legislative, judicial and executive powers and responsibilities, in accordance with international law. This provision shall not derogate from Israel's applicable legislation over Israelis in personam.",
    [OSLO_II],
  ),
};
const PS_JERUSALEM = {
  label: "Amended Basic Law, Art. 3",
  quote: en("Jerusalem is the capital of Palestine.", [PS_BASIC_LAW]),
};

type Provision = ContestInput["provisions"] extends (infer P)[] | undefined ? P : never;
const p = (
  topic: string,
  side: string,
  label: string,
  text: string,
  evidence: Evidence,
  translator?: string,
): Provision => ({
  topic,
  side,
  label,
  act: null,
  provision: null,
  quote: en(text, evidence),
  ...(translator ? { translator } : {}),
});

/** What the Amended Basic Law and the tax summary say, on every question, for the State of Palestine. */
const palestine = (side: string, withTerritory: boolean): Provision[] => [
  ...(withTerritory
    ? [
        p(
          "territory",
          side,
          "Amended Basic Law, Art. 3",
          "Jerusalem is the capital of Palestine.",
          [PS_BASIC_LAW],
          PS_TRANSLATOR,
        ),
      ]
    : []),
  p(
    "lawmaking",
    side,
    "Amended Basic Law, Art. 56 para. 2",
    "Each Member of the Council shall have the following rights: […] To propose laws. Rejected proposals may not be resubmitted within the same term.",
    [PS_BASIC_LAW],
    PS_TRANSLATOR,
  ),
  p(
    "lawmaking",
    side,
    "Amended Basic Law, Art. 70",
    "The Council of Ministers shall have the right to transmit draft laws to the Legislative Council, to issue regulations and to take necessary actions to implement laws.",
    [PS_BASIC_LAW],
    PS_TRANSLATOR,
  ),
  p(
    "taxes",
    side,
    "Amended Basic Law, Art. 88",
    "Public taxes and duties shall be imposed, amended and repealed only by law. No one may be totally or partially exempted, except in circumstances prescribed by law.",
    [PS_BASIC_LAW],
    PS_TRANSLATOR,
  ),
  p(
    "taxes",
    side,
    "Income of a person (summary)",
    "Employees who are working in Palestine are subject to tax on their wages, salaries, and benefits according to the following yearly brackets and rates: From 1 to 75,000 Israeli shekels (ILS): 5% From ILS 75,001 to ILS 150,000: 10% From ILS 150,001 and above: 15%",
    [PS_PIT],
  ),
  p(
    "taxes",
    side,
    "Profit of a company (summary)",
    "A rate of 15% is levied on the taxable income of any legal entity.",
    [PS_CIT],
  ),
  p(
    "taxes",
    side,
    "Value added (summary)",
    "The VAT rate in Palestine is 16% on the deals that are subject to VAT.",
    [PS_VAT],
  ),
  p(
    "citizenship",
    side,
    "Amended Basic Law, Art. 7",
    "Palestinian citizenship shall be regulated by law.",
    [PS_BASIC_LAW],
    PS_TRANSLATOR,
  ),
  p(
    "citizenship",
    side,
    "Amended Basic Law, Art. 28",
    "No Palestinian may be deported from the homeland, prevented or prohibited from returning to or leaving it, deprived of his citizenship, or handed over to any foreign entity.",
    [PS_BASIC_LAW],
    PS_TRANSLATOR,
  ),
  p(
    "movement",
    side,
    "Amended Basic Law, Art. 20",
    "Freedom of residence and movement shall be guaranteed within the limits of the law.",
    [PS_BASIC_LAW],
    PS_TRANSLATOR,
  ),
  p(
    "defence",
    side,
    "Amended Basic Law, Art. 84",
    "The Security Forces and the Police are regular forces. They are the armed forces in the country. Their functions are limited to defending the country, serving the people, protecting society and maintaining public order, security and public morals. They shall perform their duties within the limits prescribed by law, with complete respect for rights and freedoms.",
    [PS_BASIC_LAW],
    PS_TRANSLATOR,
  ),
];

/** What Israel's Basic Laws and the tax summary say on the questions they answer. */
const israel = (side: string): Provision[] => [
  p(
    "taxes",
    side,
    "Basic-Law: The State Economy, Art. 1 (a)",
    "Taxes, mandatory loans and other mandatory payments, shall not be introduced, and their rates shall not be changed, save by law, or on its basis. The same applies to fees.",
    [IL_ECONOMY],
    IL_TRANSLATOR,
  ),
  p(
    "taxes",
    side,
    "Income of a person (summary)",
    "Taxation of individuals is imposed in graduated rates ranging up to 47%. Additionally, a 3% surtax applies on annual taxable income exceeding ILS 721,560, resulting in a 50% maximum income tax rate.",
    [IL_PIT],
  ),
  p(
    "taxes",
    side,
    "Profit of a company (summary)",
    "The corporate tax rate is 23% in 2026 (same rate as in 2025).",
    [IL_CIT],
  ),
  p("taxes", side, "Value added (summary)", "The 2025 current rate of VAT is 18%.", [IL_VAT]),
  p(
    "movement",
    side,
    "Basic-Law: Human Dignity and Liberty, Art. 6",
    "(a) Every person is free to exit Israel.\n(b) Every Israeli citizen who is abroad is entitled to enter Israel.",
    [IL_LIBERTY],
    IL_TRANSLATOR,
  ),
  p(
    "defence",
    side,
    "Basic-Law: The Military, Art. 1 and 4",
    "1. The Israel Defense Forces are the army of the State. […]\n4. The duty to serve in the army, and to enlist to the army shall be as prescribed by law, or by its force.",
    [IL_MILITARY],
    IL_TRANSLATOR,
  ),
];

const IL_JERUSALEM_TERRITORY = p(
  "territory",
  "israel",
  "Basic-Law: Jerusalem the Capital of Israel, Art. 1 and 5",
  "1. The complete and united Jerusalem is the capital of Israel. […]\n5. Inter alia, the limits of Jerusalem include, for the purpose of this Basic Law, the whole area described in the addendum to the declaration of the expansion of the limits of the Jerusalem municipality of 20 Sivan 5727 (June 28, 1967), that was issued under the Municipalities Ordinance.",
  [IL_JERUSALEM],
  IL_TRANSLATOR,
);

// ── The places ────────────────────────────────────────────────────────────────────────────

const PALESTINE = "palestinian-territories";

export const LEVANT_CONTESTS: ContestInput[] = [
  {
    place: "west-bank",
    zones: [
      {
        key: "area_a",
        name: {
          en: "Area A",
          de: "Gebiet A",
          fr: "Zone A",
          it: "Area A",
          ru: "Зона A",
          zh: "A区",
          ja: "A地区",
          ko: "A 지구",
        },
        definition: {
          label: `${OSLO}, Art. XI para. 3 (a)`,
          quote: en(
            '"Area A" means the populated areas delineated by a red line and shaded in brown on attached map No. 1',
            [OSLO_II],
          ),
        },
      },
      {
        key: "area_b",
        name: {
          en: "Area B",
          de: "Gebiet B",
          fr: "Zone B",
          it: "Area B",
          ru: "Зона B",
          zh: "B区",
          ja: "B地区",
          ko: "B 지구",
        },
        definition: {
          label: `${OSLO}, Art. XI para. 3 (b)`,
          quote: en(
            '"Area B" means the populated areas delineated by a red line and shaded in yellow on attached map No. 1, and the built-up area of the hamlets listed in Appendix 6 to Annex I',
            [OSLO_II],
          ),
        },
      },
      {
        key: "area_c",
        name: {
          en: "Area C",
          de: "Gebiet C",
          fr: "Zone C",
          it: "Area C",
          ru: "Зона C",
          zh: "C区",
          ja: "C地区",
          ko: "C 지구",
        },
        definition: {
          label: `${OSLO}, Art. XI para. 3 (c)`,
          quote: en(
            '"Area C" means areas of the West Bank outside Areas A and B, which, except for the issues that will be negotiated in the permanent status negotiations, will be gradually transferred to Palestinian jurisdiction in accordance with this Agreement.',
            [OSLO_II],
          ),
        },
      },
    ],
    sides: [
      {
        key: "palestine",
        role: "governs",
        lawAuthority: null,
        place: PALESTINE,
        zones: ["area_a", "area_b"],
        basis: [COUNCIL_JURISDICTION, SINGLE_UNIT, PS_CLAIM],
      },
      {
        key: "israel",
        role: "governs",
        lawAuthority: null,
        place: "israel",
        // The district of Israel's Central Bureau of Statistics its West Bank localities are in.
        lists: { scheme: "il_cbs_district", value: "7" },
        zones: ["area_c"],
        basis: [ISRAEL_JURISDICTION],
      },
    ],
    described: [
      {
        label: "UN Security Council, resolution 2334 (2016), para. 1",
        quote: en(
          "Reaffirms that the establishment by Israel of settlements in the Palestinian territory occupied since 1967, including East Jerusalem, has no legal validity and constitutes a flagrant violation under international law and a major obstacle to the achievement of the two-State solution and a just, lasting and comprehensive peace;",
          [RES_2334],
        ),
      },
    ],
    provisions: [...palestine("palestine", false), ...israel("israel")],
    open: {
      en: "Who governs which part and over whom is quoted from the Interim Agreement of 1995, as both sides signed it; how far it describes practice today is not stated here, because no source read for this page says so. The localities Israel's Central Bureau of Statistics lists in its Judea and Samaria Area have their own pages, from its locality file. Not read yet: the localities of the Palestinian Central Bureau of Statistics (its site refused this reader's secure connection on the day of reading), the military orders and the Israeli statutes the Agreement leaves in force over Israelis, the Knesset's rules on who may propose a bill, Israel's Nationality Law, and each side's budget.",
      de: "Wer welchen Teil regiert und über wen, ist aus dem Interimsabkommen von 1995 zitiert, wie beide Seiten es unterzeichnet haben; wie weit es die heutige Praxis beschreibt, steht hier nicht, weil keine für diese Seite gelesene Quelle es sagt. Die Ortschaften, die das israelische Zentralbüro für Statistik in seinem Gebiet Judäa und Samaria führt, haben eigene Seiten aus seiner Ortschaftsdatei. Noch nicht gelesen: die Ortschaften des Palästinensischen Zentralbüros für Statistik (seine Website verweigerte an jenem Tag die sichere Verbindung dieses Lesers), die Militärverordnungen und die israelischen Gesetze, die das Abkommen über Israelis in Kraft lässt, die Regeln der Knesset dazu, wer einen Gesetzesentwurf vorlegen darf, Israels Staatsangehörigkeitsgesetz und der Haushalt jeder Seite.",
      fr: "Qui gouverne quelle partie et sur qui est cité d'après l'Accord intérimaire de 1995, tel que les deux parties l'ont signé ; dans quelle mesure il décrit la pratique actuelle n'est pas dit ici, car aucune source lue pour cette page ne le dit. Les localités que le Bureau central des statistiques d'Israël range dans sa zone de Judée-Samarie ont leurs propres pages, tirées de son fichier des localités. Pas encore lus : les localités du Bureau central palestinien des statistiques (son site a refusé la connexion sécurisée de ce lecteur le jour de la lecture), les ordres militaires et les lois israéliennes que l'Accord laisse en vigueur à l'égard des Israéliens, les règles de la Knesset sur qui peut proposer un projet de loi, la loi israélienne sur la nationalité et le budget de chaque partie.",
      it: "Chi governa quale parte e su chi è citato dall'Accordo interinale del 1995, come lo hanno firmato entrambe le parti; quanto descriva la pratica di oggi non è detto qui, perché nessuna fonte letta per questa pagina lo dice. Le località che l'Ufficio centrale di statistica israeliano elenca nella sua area di Giudea e Samaria hanno pagine proprie, dal suo file delle località. Non ancora letti: le località dell'Ufficio centrale di statistica palestinese (il suo sito ha rifiutato la connessione sicura di questo lettore il giorno della lettura), gli ordini militari e le leggi israeliane che l'Accordo lascia in vigore sugli israeliani, le regole della Knesset su chi può proporre un progetto di legge, la legge israeliana sulla cittadinanza e il bilancio di ciascuna parte.",
      ru: "Кто управляет какой частью и в отношении кого — цитата из Временного соглашения 1995 года в том виде, в каком его подписали обе стороны; насколько оно описывает сегодняшнюю практику, здесь не сказано, потому что ни один источник, прочитанный для этой страницы, этого не говорит. Населённые пункты, которые Центральное статистическое бюро Израиля относит к своему району Иудея и Самария, имеют собственные страницы по его файлу населённых пунктов. Ещё не прочитаны: населённые пункты Палестинского центрального статистического бюро (его сайт в день чтения отказал этому читателю в защищённом соединении), военные приказы и израильские законы, которые Соглашение оставляет в силе в отношении израильтян, правила Кнессета о том, кто может вносить законопроект, израильский Закон о гражданстве и бюджет каждой стороны.",
    },
  },
  {
    place: "east-jerusalem",
    sides: [
      {
        key: "israel",
        role: "governs",
        lawAuthority: null,
        place: "israel",
        basis: [
          {
            label: "Basic-Law: Jerusalem the Capital of Israel, Art. 1 and 5",
            translator: IL_TRANSLATOR,
            quote: en(
              "1. The complete and united Jerusalem is the capital of Israel. […]\n5. Inter alia, the limits of Jerusalem include, for the purpose of this Basic Law, the whole area described in the addendum to the declaration of the expansion of the limits of the Jerusalem municipality of 20 Sivan 5727 (June 28, 1967), that was issued under the Municipalities Ordinance.",
              [IL_JERUSALEM],
            ),
          },
        ],
      },
      {
        key: "palestine",
        role: "claims",
        lawAuthority: null,
        place: PALESTINE,
        basis: [{ ...PS_JERUSALEM, translator: PS_TRANSLATOR }, PS_CLAIM],
      },
    ],
    described: [
      {
        label: "UN Security Council, resolution 478 (1980), para. 3",
        quote: en(
          'Determines that all legislative and administrative measures and actions taken by Israel, the occupying Power, which have altered or purport to alter the character and status of the Holy City of Jerusalem, and in particular the recent "basic law" on Jerusalem, are null and void and must be rescinded forthwith;',
          [RES_478],
        ),
      },
      {
        label: "UN Security Council, resolution 2334 (2016), para. 1",
        quote: en(
          "Reaffirms that the establishment by Israel of settlements in the Palestinian territory occupied since 1967, including East Jerusalem, has no legal validity and constitutes a flagrant violation under international law and a major obstacle to the achievement of the two-State solution and a just, lasting and comprehensive peace;",
          [RES_2334],
        ),
      },
    ],
    provisions: [IL_JERUSALEM_TERRITORY, ...israel("israel"), ...palestine("palestine", true)],
    open: {
      en: "Israel is quoted from the Knesset's unofficial English translations of its Basic Laws, the State of Palestine from the Constitute Project's translation of its Amended Basic Law; tax rates are PwC's summaries, which are not the law. Not read yet: Israel's Nationality Law and Entry into Israel Law (which say what a resident of East Jerusalem who is not a citizen holds), the Knesset's rules on who may propose a bill, and each side's budget.",
      de: "Israel ist aus den inoffiziellen englischen Übersetzungen der Knesset seiner Grundgesetze zitiert, der Staat Palästina aus der Übersetzung seines geänderten Grundgesetzes durch das Constitute Project; Steuersätze sind Zusammenfassungen von PwC, nicht das Gesetz. Noch nicht gelesen: Israels Staatsangehörigkeitsgesetz und Einreisegesetz (die sagen, was eine Einwohnerin oder ein Einwohner Ostjerusalems ohne Staatsbürgerschaft hat), die Regeln der Knesset dazu, wer einen Gesetzesentwurf vorlegen darf, und der Haushalt jeder Seite.",
      fr: "Israël est cité d'après les traductions anglaises non officielles de ses Lois fondamentales publiées par la Knesset, l'État de Palestine d'après la traduction de sa Loi fondamentale amendée par le Constitute Project ; les taux d'imposition sont des résumés de PwC, qui ne sont pas la loi. Pas encore lus : la loi israélienne sur la nationalité et la loi sur l'entrée en Israël (qui disent ce que détient un résident de Jérusalem-Est qui n'est pas citoyen), les règles de la Knesset sur qui peut proposer un projet de loi et le budget de chaque partie.",
      it: "Israele è citato dalle traduzioni inglesi non ufficiali delle sue Leggi fondamentali pubblicate dalla Knesset, lo Stato di Palestina dalla traduzione della sua Legge fondamentale emendata del Constitute Project; le aliquote sono sintesi di PwC, che non sono la legge. Non ancora letti: la legge israeliana sulla cittadinanza e la legge sull'ingresso in Israele (che dicono che cosa ha un residente di Gerusalemme Est che non è cittadino), le regole della Knesset su chi può proporre un progetto di legge e il bilancio di ciascuna parte.",
      ru: "Израиль цитируется по неофициальным английским переводам его Основных законов, опубликованным Кнессетом, Государство Палестина — по переводу его Изменённого основного закона, сделанному Constitute Project; налоговые ставки — сводки PwC, а не сам закон. Ещё не прочитаны: израильские Закон о гражданстве и Закон о въезде в Израиль (которые говорят, какой статус у жителя Восточного Иерусалима, не являющегося гражданином), правила Кнессета о том, кто может вносить законопроект, и бюджет каждой стороны.",
    },
  },
  {
    place: "gaza-strip",
    sides: [
      {
        key: "board_of_peace",
        role: "administers",
        lawAuthority: null,
        names: {
          en: "Board of Peace",
          de: "Friedensrat (Board of Peace)",
          fr: "Conseil de la paix (Board of Peace)",
          it: "Consiglio per la pace (Board of Peace)",
          ru: "Совет мира (Board of Peace)",
        },
        basis: [
          {
            label: "UN Security Council, resolution 2803 (2025), para. 2",
            quote: en(
              "Welcomes the establishment of the Board of Peace (BoP) as a transitional administration with international legal personality that will set the framework, and coordinate funding for, the redevelopment of Gaza pursuant to the Comprehensive Plan, and in a manner consistent with relevant international legal principles, until such time as the Palestinian Authority (PA) has satisfactorily completed its reform program […] and can securely and effectively take back control of Gaza.",
              [RES_2803],
            ),
          },
        ],
      },
      {
        key: "palestine",
        role: "claims",
        lawAuthority: null,
        place: PALESTINE,
        basis: [SINGLE_UNIT, PS_CLAIM],
      },
    ],
    described: [
      {
        label: "UN Security Council, resolution 2803 (2025), para. 7",
        quote: en(
          "As the ISF establishes control and stability, the Israel Defense Forces (IDF) will withdraw from the Gaza Strip based on standards, milestones, and timeframes linked to demilitarization that will be agreed between the IDF, ISF, the guarantors, and the United States, save for a security perimeter presence that will remain until Gaza is properly secure from any resurgent terror threat.",
          [RES_2803],
        ),
      },
    ],
    provisions: palestine("palestine", false),
    open: {
      en: "Who administers the Gaza Strip is quoted from the Security Council's resolution 2803 of 17 November 2025, which names the Board of Peace as a transitional administration until the Palestinian Authority can take back control; who holds power on the ground on any later day is not stated here, because no source read for this page says so. The Board of Peace has no law Solon has read: every question is open on its side. Not read yet: the Comprehensive Plan's own text beyond the resolution, the Board's acts and reports to the Council, the law applied in Gaza since 2007, and Israel's Disengagement Plan Implementation Law of 2005.",
      de: "Wer den Gazastreifen verwaltet, ist aus der Resolution 2803 des Sicherheitsrats vom 17. November 2025 zitiert, die den Friedensrat als Übergangsverwaltung nennt, bis die Palästinensische Autonomiebehörde die Kontrolle zurücknehmen kann; wer an einem späteren Tag vor Ort die Macht hat, steht hier nicht, weil keine für diese Seite gelesene Quelle es sagt. Vom Friedensrat hat Solon kein Recht gelesen: Auf seiner Seite ist jede Frage offen. Noch nicht gelesen: der Text des umfassenden Plans selbst über die Resolution hinaus, die Akte des Rats und seine Berichte an den Sicherheitsrat, das seit 2007 in Gaza angewandte Recht und Israels Gesetz von 2005 zur Umsetzung des Abzugsplans.",
      fr: "Qui administre la bande de Gaza est cité d'après la résolution 2803 du Conseil de sécurité du 17 novembre 2025, qui désigne le Conseil de la paix comme administration transitoire jusqu'à ce que l'Autorité palestinienne puisse reprendre le contrôle ; qui détient le pouvoir sur le terrain à une date ultérieure n'est pas dit ici, car aucune source lue pour cette page ne le dit. Solon n'a lu aucun droit du Conseil de la paix : de son côté, chaque question reste ouverte. Pas encore lus : le texte du Plan global lui-même au-delà de la résolution, les actes du Conseil et ses rapports au Conseil de sécurité, le droit appliqué à Gaza depuis 2007 et la loi israélienne de 2005 sur la mise en œuvre du plan de désengagement.",
      it: "Chi amministra la Striscia di Gaza è citato dalla risoluzione 2803 del Consiglio di sicurezza del 17 novembre 2025, che indica il Consiglio per la pace come amministrazione transitoria finché l'Autorità palestinese non potrà riprendere il controllo; chi detenga il potere sul terreno in un giorno successivo non è detto qui, perché nessuna fonte letta per questa pagina lo dice. Del Consiglio per la pace Solon non ha letto alcun diritto: dalla sua parte ogni domanda è aperta. Non ancora letti: il testo del Piano globale stesso oltre la risoluzione, gli atti del Consiglio e i suoi rapporti al Consiglio di sicurezza, il diritto applicato a Gaza dal 2007 e la legge israeliana del 2005 sull'attuazione del piano di disimpegno.",
      ru: "Кто администрирует сектор Газа — цитата из резолюции 2803 Совета Безопасности от 17 ноября 2025 года, которая называет Совет мира переходной администрацией до тех пор, пока Палестинская администрация не сможет вернуть себе контроль; кто обладает властью на месте в любой более поздний день, здесь не сказано, потому что ни один источник, прочитанный для этой страницы, этого не говорит. Права Совета мира Solon не читал: с его стороны каждый вопрос открыт. Ещё не прочитаны: текст самого Всеобъемлющего плана сверх резолюции, акты Совета и его доклады Совету Безопасности, право, применяемое в Газе с 2007 года, и израильский Закон 2005 года об осуществлении плана размежевания.",
    },
  },
  {
    place: "golan-heights",
    sides: [
      {
        key: "israel",
        role: "governs",
        lawAuthority: null,
        place: "israel",
        basis: [
          {
            label: "Golan Heights Law (1981), Art. 1",
            translator: IL_GOLAN_TRANSLATOR,
            quote: en(
              "The Law, jurisdiction and administration of the state shall apply to the Golan Heights, as described in the Appendix.",
              [IL_GOLAN_LAW],
            ),
          },
        ],
      },
      {
        key: "syria",
        role: "claims",
        lawAuthority: null,
        place: "syria",
        basis: [
          {
            label: "Constitutional Declaration (2025), Art. 1",
            translator: SY_TRANSLATOR,
            quote: en(
              "The Syrian Arab Republic is an independent, fully sovereign state. It is an indivisible geographical and political unit, and no part of it may be relinquished.",
              [SY_DECLARATION],
            ),
          },
        ],
      },
    ],
    described: [
      {
        label: "UN Security Council, resolution 497 (1981), para. 1",
        quote: en(
          "Decides that the Israeli decision to impose its laws, jurisdiction and administration in the occupied Syrian Golan Heights is null and void and without international legal effect;",
          [RES_497],
        ),
      },
    ],
    provisions: [
      p(
        "territory",
        "israel",
        "Golan Heights Law (1981), Art. 1",
        "The Law, jurisdiction and administration of the state shall apply to the Golan Heights, as described in the Appendix.",
        [IL_GOLAN_LAW],
        IL_GOLAN_TRANSLATOR,
      ),
      ...israel("israel"),
      p(
        "territory",
        "syria",
        "Constitutional Declaration (2025), Art. 1 and 7",
        "1. The Syrian Arab Republic is an independent, fully sovereign state. It is an indivisible geographical and political unit, and no part of it may be relinquished. […]\n7. 1 - The State is committed to preserving the unity of Syrian territory, and criminalizes calls for division and secession, and requests for foreign intervention or external support.",
        [SY_DECLARATION],
        SY_TRANSLATOR,
      ),
      p(
        "lawmaking",
        "syria",
        "Constitutional Declaration (2025), Art. 30 and 39",
        "30. The People's Assembly shall undertake the following responsibilities: a. Proposing and approving laws. […]\n39. 1. The President of the Republic has the right to propose laws.",
        [SY_DECLARATION],
        SY_TRANSLATOR,
      ),
      p(
        "movement",
        "syria",
        "Constitutional Declaration (2025), Art. 13 para. 3",
        "The citizen has the freedom of movement, and the citizen may not be deported from his homeland or prevented from returning.",
        [SY_DECLARATION],
        SY_TRANSLATOR,
      ),
      p(
        "defence",
        "syria",
        "Constitutional Declaration (2025), Art. 9 para. 1",
        "The army is a professional national institution whose mission is to protect the country and preserve its security, safety, and territorial integrity, in accordance with the rule of law and the protection of human rights.",
        [SY_DECLARATION],
        SY_TRANSLATOR,
      ),
    ],
    open: {
      en: "Israel is quoted from the Knesset's unofficial English translations of its Basic Laws and a published translation of the Golan Heights Law (the Knesset publishes none in English); Syria from the unofficial, automated translation of its Constitutional Declaration of 13 March 2025, which replaced the Constitution of 2012. The localities Israel's Central Bureau of Statistics lists in its Golan subdistrict have their own pages. Not read yet: Syria's tax law and nationality law, Israel's Nationality Law (and what it says of residents of the Golan who are not citizens), the Knesset's rules on who may propose a bill, and each side's budget.",
      de: "Israel ist aus den inoffiziellen englischen Übersetzungen der Knesset seiner Grundgesetze und einer veröffentlichten Übersetzung des Golanhöhen-Gesetzes zitiert (die Knesset veröffentlicht keine englische); Syrien aus der inoffiziellen, automatischen Übersetzung seiner Verfassungserklärung vom 13. März 2025, die die Verfassung von 2012 ersetzt hat. Die Ortschaften, die das israelische Zentralbüro für Statistik in seinem Unterbezirk Golan führt, haben eigene Seiten. Noch nicht gelesen: Syriens Steuer- und Staatsangehörigkeitsrecht, Israels Staatsangehörigkeitsgesetz (und was es über Einwohnerinnen und Einwohner des Golan ohne Staatsbürgerschaft sagt), die Regeln der Knesset dazu, wer einen Gesetzesentwurf vorlegen darf, und der Haushalt jeder Seite.",
      fr: "Israël est cité d'après les traductions anglaises non officielles de ses Lois fondamentales publiées par la Knesset et une traduction publiée de la loi sur le plateau du Golan (la Knesset n'en publie aucune en anglais) ; la Syrie d'après la traduction non officielle et automatique de sa Déclaration constitutionnelle du 13 mars 2025, qui a remplacé la Constitution de 2012. Les localités que le Bureau central des statistiques d'Israël range dans son sous-district du Golan ont leurs propres pages. Pas encore lus : le droit fiscal et le droit de la nationalité syriens, la loi israélienne sur la nationalité (et ce qu'elle dit des résidents du Golan qui ne sont pas citoyens), les règles de la Knesset sur qui peut proposer un projet de loi et le budget de chaque partie.",
      it: "Israele è citato dalle traduzioni inglesi non ufficiali delle sue Leggi fondamentali pubblicate dalla Knesset e da una traduzione pubblicata della legge sulle alture del Golan (la Knesset non ne pubblica in inglese); la Siria dalla traduzione non ufficiale e automatica della sua Dichiarazione costituzionale del 13 marzo 2025, che ha sostituito la Costituzione del 2012. Le località che l'Ufficio centrale di statistica israeliano elenca nel suo sottodistretto del Golan hanno pagine proprie. Non ancora letti: il diritto tributario e il diritto di cittadinanza siriani, la legge israeliana sulla cittadinanza (e che cosa dice dei residenti del Golan che non sono cittadini), le regole della Knesset su chi può proporre un progetto di legge e il bilancio di ciascuna parte.",
      ru: "Израиль цитируется по неофициальным английским переводам его Основных законов, опубликованным Кнессетом, и по опубликованному переводу Закона о Голанских высотах (Кнессет не публикует его на английском); Сирия — по неофициальному автоматическому переводу её Конституционной декларации от 13 марта 2025 года, заменившей Конституцию 2012 года. Населённые пункты, которые Центральное статистическое бюро Израиля относит к своему подрайону Голан, имеют собственные страницы. Ещё не прочитаны: налоговое право и право гражданства Сирии, израильский Закон о гражданстве (и что он говорит о жителях Голан, не являющихся гражданами), правила Кнессета о том, кто может вносить законопроект, и бюджет каждой стороны.",
    },
  },
];
