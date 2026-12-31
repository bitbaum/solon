/**
 * Georgia's State Budget for 2023, in two documents kept apart because they
 * answer different questions.
 *
 * As carried out: the report its Ministry of Finance publishes (mof.ge,
 * "შესრულების ანგარიში", 12 months): chapter I for the totals, the report's
 * summary for what the grants are made of, and the report's own table of
 * payments by function. It is a report, not a law: Solon found no act of
 * Parliament on it that this reader could open.
 *
 * As enacted: the Law on the State Budget for 2023 as last amended (6 October
 * 2023), from the Legislative Herald (matsne.gov.ge), whose document pages a
 * program can read since 2026-12-31 at the 10-second delay its robots.txt asks
 * for. It prints each tax on a line of its own, which the report does not.
 *
 * Every line is the publisher's own, in its words and amounts. Where each is
 * placed on the standard taxonomies is Solon's reading, said so on the page.
 */
import type { BudgetDocumentInput } from "@/lib/budgets/documents";
import { STATE_BUDGET } from "../scopes";

const READ = "2026-12-29";
const HOLDER = { scheme: "iso_3166_1", value: "GE" };
const MINISTRY = "Ministry of Finance of Georgia";
const FILES = "https://www.mof.ge/files/download";

/** The ministry's list of the report's files for 2023, the page its site fills the budget page from. */
export const GE_BUDGET_2023_REPORT = {
  publisher: `${MINISTRY}: the report on the execution of the State Budget for 2023 (the list of its files), as read`,
  url: "https://www.mof.ge/ka/GovBudget/GetData?year=2023&categoryId=3&showOnlyHidden=false",
  read: READ,
  expect: [
    "2023 წლის შესრულების ანგარიში",
    "თავი I – 2023 წლის 12 თვის საქართველოს სახელმწიფო ბიუჯეტის შესრულების მაჩვენებლები",
    "2023 წლის სახელმწიფო ბიუჯეტის გადასახდელების შესრულება ფუნქციონალურ ჭრილში",
  ],
};

/** Chapter I, a Word file (sha256 ba62f2dc…183b, 315,595 bytes on 2026-12-29): the table of totals. */
const CHAPTER_1 = {
  publisher: `${MINISTRY}: chapter I of the report, “2023 წლის 12 თვის საქართველოს სახელმწიფო ბიუჯეტის შესრულების მაჩვენებლები” (a Word file), as read`,
  url: `${FILES}/TAVI%20I%20wliuri.docx/65053416-29a5-4408-978a-5378005eb141`,
  read: READ,
  unchecked: true as const,
};

/** The report's summary, a Word file (sha256 66e4adb0…d2f7, 2,529,966 bytes on 2026-12-29): revenue, and what the grants are. */
const SUMMARY = {
  publisher: `${MINISTRY}: the report's summary, “ზოგადი ინფორმაცია 2023 წელს საქართველოს ეკონომიკური მდგომარეობის და ბიუჯეტის შესრულების შესახებ” (a Word file), as read`,
  url: `${FILES}/9.2023%20mokle%20informacia.docx/83804577-289b-4ef0-bbd4-34027ede7806`,
  read: READ,
  unchecked: true as const,
};

/** The report's leaflet, a PDF (sha256 94803aec…4ba0 on 2026-12-29): it prints the revenue total in words a program can read. */
const LEAFLET = {
  publisher: `${MINISTRY}: the leaflet on the report on the execution of the State Budget for 2023, as read`,
  url: `${FILES}/2023%20wlis%20wliuri%20broshura.pdf/7f81ae63-6706-4976-965c-ac186ecdbced`,
  read: READ,
  expect: ["18 239 900.0", "18 716 484.4"],
};

/** Payments by function, form E11, a PDF of 47 pages (sha256 7f7a0a51…20b5 on 2026-12-29). */
const BY_FUNCTION = {
  publisher: `${MINISTRY}: “2023 წლის სახელმწიფო ბიუჯეტის გადასახდელების შესრულება ფუნქციონალურ ჭრილში” (payments of the State Budget for 2023 by function, form E11), as read`,
  url: `${FILES}/14.%E1%83%A4%E1%83%A3%E1%83%9C%E1%83%A5%E1%83%AA%E1%83%98%E1%83%9D%E1%83%9C%E1%83%90%E1%83%9A%E1%83%A3%E1%83%A0%20%E1%83%AD%E1%83%A0%E1%83%98%E1%83%9A%E1%83%A8%E1%83%98.pdf/1132b9b5-cea9-413b-bace-5cf94e187d44`,
  read: READ,
  expect: [
    "2023 წლის სახელმწიფო ბიუჯეტის გადასახდელების შესრულება",
    "20,901,371,048.98",
    "16,928,572,247.37",
    "3,972,798,801.61",
    "3,012,155,255.44",
    "1,331,674,644.10",
    "1,899,742,365.63",
    "3,869,490,613.64",
    "173,703,040.53",
    "339,748,223.05",
    "1,709,854,639.61",
    "505,545,408.10",
    "2,324,435,066.48",
    "5,735,021,792.40",
  ],
};

/** Chapter VI, a Word file (sha256 200be9d5…c8e8 on 2026-12-31): payments by programme, one line for each body the budget pays. */
const CHAPTER_6 = {
  publisher: `${MINISTRY}: chapter VI of the report, “2023 წლის 12 თვის სახელმწიფო ბიუჯეტის გადასახდელები პროგრამული კლასიფიკაციის მიხედვით” (a Word file), as read`,
  url: `${FILES}/TAVI%20VI%20wliuri.docx/7f35179b-3bba-4400-8af4-ea8065c7394f`,
  read: "2026-12-31",
  unchecked: true as const,
};

/** The Law on the State Budget for 2023, consolidated with its amendment of 6 October 2023. */
const LAW_2023 = {
  publisher:
    "Legislative Herald of Georgia: the Law of Georgia on the State Budget of Georgia for 2023 (No 2383, 15 December 2022), as amended on 6 October 2023, as read",
  url: "https://matsne.gov.ge/ka/document/view/5652523",
  read: "2026-12-31",
  expect: [
    "18,239,900.00 ათასი ლარის ოდენობით",
    "16,710,350.00 ათასი ლარის ოდენობით",
    "(-2,415,678.1) ათასი ლარის ოდენობით",
    "20,855,578.1",
    "5,486,350.0",
    "6,804,000.0",
    "5,712,562.0",
    "სამხრეთ ოსეთის ადმინისტრაცია",
    "2,830.0",
  ],
};

const GIVERS = {
  en: "Grants, as the report calls them; it does not name who gave them",
  ka: "გრანტები",
};

const PLACEMENT = {
  en: "The report prints the State Budget's taxes as one line, and its other revenue as one line, so neither fits a single category of the European System of Accounts: both are counted in the total only. This page, not the report, places the budget-support grants and what public-law entities paid in as other current transfers and the grants within investment projects as capital transfers. Spending is the report's own table by function, whose ten groups are the ten divisions of the Classification of the Functions of Government (COFOG); each is placed on the division of the same number. That table adds up expenses (16,928,572.2 thousand lari) and the purchase of non-financial assets (3,972,798.8), so the total here is 20,901,371.0; the report's “payments” of 22,350,179.4 also count loans given and debt repaid. The balance is the report's own “overall balance”, which counts 203,359.0 from the sale of non-financial assets. Chapter VI has a line for the body Georgia's law calls the “Administration of the temporary administrative-territorial unit on the territory of the former Autonomous Region of South Ossetia”: 2,818.0 thousand lari paid, of 2,830.0 allocated. What the other lines spend for people from the contested territory, or in it, the report does not say.",
};

/** Who the law says the grants come from: the headings of its Article 5. */
const LAW_GIVERS = {
  IO: { ka: "საერთაშორისო ორგანიზაციები", en: "International organisations" },
  FG: { ka: "უცხო სახელმწიფოთა მთავრობები", en: "Foreign governments" },
  FL: { ka: "უცხოეთის იურიდიული პირი", en: "A foreign legal entity" },
};

const LAW_PLACEMENT = {
  en: "Revenue is read from Articles 4 to 6 of the law, spending from Article 9, the balance from Article 10; the number before a line's name is its article. This page, not the law, places the taxes on income and profit as taxes on income; value added tax as such; excise and import tax as taxes on production and imports; income from property as property income; sales and fees as sales; fines, grants for current purposes and transfers not classified elsewhere as other current transfers; grants for capital purposes as capital transfers. “Other taxes” are not explained in the law and are counted in the total only. Spending is expenses (16,899,923.2 thousand lari) and the purchase of non-financial assets (3,955,654.9); the balance also counts 200,000.0 from their sale. This is what was allocated, not what was spent.",
};

/** The table's amounts are in lari; the document's unit is the thousand lari the report's chapters use. */
const lari = (amount: number) => amount / 1000;

export const GEORGIA_BUDGETS: readonly BudgetDocumentInput[] = [
  {
    key: "ge-state-2023-executed",
    holder: HOLDER,
    scope: STATE_BUDGET.key,
    year: 2023,
    basis: "executed",
    currency: "GEL",
    unit: 1000,
    lang: "ka",
    title: "საქართველოს 2023 წლის სახელმწიფო ბიუჯეტის 12 თვის შესრულების მიმოხილვა",
    titleTranslation: {
      en: "Review of the execution of the State Budget of Georgia for 2023 over 12 months (a report of the Ministry of Finance, not a law)",
    },
    act: null,
    quote: {
      text: "2023 წლის სახელმწიფო ბიუჯეტის შემოსავლების საპროგნოზო მაჩვენებელი განისაზღვრა 18 239 900.0 ათასი ლარით, საანგარიშო პერიოდში მობილიზებულ იქნა 18 716 484.4 ათასი ლარი, ანუ საპროგნოზო მაჩვენებლის 102.6%.",
      lang: "ka",
      translation: {
        en: "The forecast for the revenue of the State Budget for 2023 was set at 18,239,900.0 thousand lari; in the reporting period 18,716,484.4 thousand lari were collected, that is 102.6% of the forecast.",
      },
      evidence: [SUMMARY, LEAFLET],
    },
    totals: { revenue: 18716484.4, expenditure: 20901371.04898, balance: -1981527.6 },
    lines: [
      {
        side: "revenue",
        code: "taxes",
        label: { ka: "გადასახადები", en: "Taxes" },
        amount: 16994174.9,
        category: null,
        origin: "own",
      },
      {
        side: "revenue",
        code: "grants-budget-support",
        label: {
          ka: "ბიუჯეტის მხარდამჭერი გრანტები",
          en: "Grants: in support of the budget",
        },
        amount: 60048.0,
        category: "D7REC",
        origin: "received",
        from: GIVERS,
      },
      {
        side: "revenue",
        code: "grants-investment-projects",
        label: {
          ka: "გრანტები საინვესტიციო პროექტების ფარგლებში",
          en: "Grants: within investment projects",
        },
        amount: 45010.9,
        category: "D9REC",
        origin: "received",
        from: GIVERS,
      },
      {
        side: "revenue",
        code: "grants-registry",
        label: {
          ka: "ხაზინის ანგარიშზე რიცხული ე.წ. რეესტრის გრანტები",
          en: "Grants: the “registry grants” held on the Treasury's account",
        },
        amount: 90406.2,
        category: null,
        origin: "received",
        from: GIVERS,
      },
      {
        side: "revenue",
        code: "grants-public-law-entities",
        label: {
          ka: "სსიპ-ების მიერ სახელმწიფო ბიუჯეტში მიმართული სახსრები",
          en: "Grants: paid into the State Budget by Georgia's legal entities of public law",
        },
        amount: 130324.6,
        category: "D7REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "other-revenue",
        label: { ka: "სხვა შემოსავლები", en: "Other revenue" },
        amount: 1396519.8,
        category: null,
        origin: "own",
      },
      {
        side: "expenditure",
        code: "7.1",
        label: {
          ka: "საერთო დანიშნულების სახელმწიფო მომსახურება",
          en: "General public services",
        },
        amount: lari(3012155255.44),
        category: "GF01",
      },
      {
        side: "expenditure",
        code: "7.2",
        label: { ka: "თავდაცვა", en: "Defence" },
        amount: lari(1331674644.1),
        category: "GF02",
      },
      {
        side: "expenditure",
        code: "7.3",
        label: {
          ka: "საზოგადოებრივი წესრიგი და უსაფრთხოება",
          en: "Public order and safety",
        },
        amount: lari(1899742365.63),
        category: "GF03",
      },
      {
        side: "expenditure",
        code: "7.4",
        label: { ka: "ეკონომიკური საქმიანობა", en: "Economic affairs" },
        amount: lari(3869490613.64),
        category: "GF04",
      },
      {
        side: "expenditure",
        code: "7.5",
        label: { ka: "გარემოს დაცვა", en: "Environmental protection" },
        amount: lari(173703040.53),
        category: "GF05",
      },
      {
        side: "expenditure",
        code: "7.6",
        label: { ka: "საბინაო-კომუნალური მეურნეობა", en: "Housing and community amenities" },
        amount: lari(339748223.05),
        category: "GF06",
      },
      {
        side: "expenditure",
        code: "7.7",
        label: { ka: "ჯანმრთელობის დაცვა", en: "Health" },
        amount: lari(1709854639.61),
        category: "GF07",
      },
      {
        side: "expenditure",
        code: "7.8",
        label: { ka: "დასვენება, კულტურა და რელიგია", en: "Recreation, culture and religion" },
        amount: lari(505545408.1),
        category: "GF08",
      },
      {
        side: "expenditure",
        code: "7.9",
        label: { ka: "განათლება", en: "Education" },
        amount: lari(2324435066.48),
        category: "GF09",
      },
      {
        side: "expenditure",
        code: "7.10",
        label: { ka: "სოციალური დაცვა", en: "Social protection" },
        amount: lari(5735021792.4),
        category: "GF10",
      },
    ],
    placement: PLACEMENT,
    evidence: [GE_BUDGET_2023_REPORT, CHAPTER_1, SUMMARY, LEAFLET, BY_FUNCTION, CHAPTER_6],
  },
  {
    key: "ge-state-2023-enacted",
    holder: HOLDER,
    scope: STATE_BUDGET.key,
    year: 2023,
    basis: "enacted",
    currency: "GEL",
    unit: 1000,
    lang: "ka",
    title: "საქართველოს კანონი „საქართველოს 2023 წლის სახელმწიფო ბიუჯეტის შესახებ“",
    titleTranslation: {
      en: "Law of Georgia on the State Budget of Georgia for 2023, as amended on 6 October 2023",
    },
    act: null,
    quote: {
      text: "განისაზღვროს საქართველოს სახელმწიფო ბიუჯეტის შემოსავლები 18,239,900.00 ათასი ლარის ოდენობით […] განისაზღვროს საქართველოს სახელმწიფო ბიუჯეტის მთლიანი სალდო (-2,415,678.1) ათასი ლარის ოდენობით.",
      lang: "ka",
      translation: {
        en: "The revenue of the State Budget of Georgia shall be set at 18,239,900.00 thousand lari […] The overall balance of the State Budget of Georgia shall be set at (-2,415,678.1) thousand lari.",
      },
      evidence: [LAW_2023],
    },
    totals: { revenue: 18239900.0, expenditure: 20855578.1, balance: -2415678.1 },
    lines: [
      {
        side: "revenue",
        code: "4: income tax",
        label: { ka: "საშემოსავლო გადასახადი", en: "Personal income tax" },
        amount: 5486350.0,
        category: "D51REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "4: profit tax",
        label: { ka: "მოგების გადასახადი", en: "Profit tax" },
        amount: 2000000.0,
        category: "D51REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "4: value added tax",
        label: { ka: "დამატებული ღირებულების გადასახადი", en: "Value added tax" },
        amount: 6804000.0,
        category: "D211REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "4: excise",
        label: { ka: "აქციზი", en: "Excise" },
        amount: 2220000.0,
        category: "D2REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "4: import tax",
        label: { ka: "იმპორტის გადასახადი", en: "Import tax" },
        amount: 150000.0,
        category: "D2REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "4: other taxes",
        label: { ka: "სხვა გადასახადები", en: "Other taxes" },
        amount: 50000.0,
        category: null,
        origin: "own",
      },
      {
        side: "revenue",
        code: "5: international organisations, current",
        label: {
          ka: "საერთაშორისო ორგანიზაციებიდან მიღებული გრანტები: მიმდინარე დანიშნულების გრანტები",
          en: "Grants from international organisations: for current purposes",
        },
        amount: 145300.0,
        category: "D7REC",
        origin: "received",
        from: LAW_GIVERS.IO,
      },
      {
        side: "revenue",
        code: "5: international organisations, capital",
        label: {
          ka: "საერთაშორისო ორგანიზაციებიდან მიღებული გრანტები: კაპიტალური დანიშნულების გრანტები",
          en: "Grants from international organisations: for capital purposes",
        },
        amount: 23350.0,
        category: "D9REC",
        origin: "received",
        from: LAW_GIVERS.IO,
      },
      {
        side: "revenue",
        code: "5: foreign governments, current",
        label: {
          ka: "უცხო სახელმწიფოთა მთავრობებიდან მიღებული გრანტები: მიმდინარე დანიშნულების გრანტები",
          en: "Grants from foreign governments: for current purposes",
        },
        amount: 2100.0,
        category: "D7REC",
        origin: "received",
        from: LAW_GIVERS.FG,
      },
      {
        side: "revenue",
        code: "5: foreign governments, capital",
        label: {
          ka: "უცხო სახელმწიფოთა მთავრობებიდან მიღებული გრანტები: კაპიტალური დანიშნულების გრანტები",
          en: "Grants from foreign governments: for capital purposes",
        },
        amount: 5500.0,
        category: "D9REC",
        origin: "received",
        from: LAW_GIVERS.FG,
      },
      {
        side: "revenue",
        code: "5: foreign legal entity, capital",
        label: {
          ka: "უცხოეთის იურიდიული პირი: კაპიტალური დანიშნულების გრანტები",
          en: "Grants from a foreign legal entity: for capital purposes",
        },
        amount: 3300.0,
        category: "D9REC",
        origin: "received",
        from: LAW_GIVERS.FL,
      },
      {
        side: "revenue",
        code: "5: public-law entities",
        label: {
          ka: "მიმდინარე გრანტები ცენტრალური სსიპ-ებიდან/ა(ა)იპ-ებიდან",
          en: "Grants: paid into the State Budget by Georgia's legal entities of public law",
        },
        amount: 100000.0,
        category: "D7REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "6: property",
        label: { ka: "შემოსავლები საკუთრებიდან", en: "Income from property" },
        amount: 755000.0,
        category: "D4REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "6: goods and services",
        label: {
          ka: "საქონლისა და მომსახურების რეალიზაცია",
          en: "Sales of goods and services, and administrative fees",
        },
        amount: 93000.0,
        category: "P11_P12_P131",
        origin: "own",
      },
      {
        side: "revenue",
        code: "6: fines",
        label: { ka: "სანქციები (ჯარიმები და საურავები)", en: "Sanctions (fines and penalties)" },
        amount: 150000.0,
        category: "D7REC",
        origin: "own",
      },
      {
        side: "revenue",
        code: "6: other transfers",
        label: {
          ka: "ტრანსფერები, რომლებიც სხვაგან არ არის კლასიფიცირებული",
          en: "Transfers not classified elsewhere",
        },
        amount: 252000.0,
        category: "D7REC",
        origin: "own",
      },
      {
        side: "expenditure",
        code: "7.1",
        label: { ka: "საერთო დანიშნულების სახელმწიფო მომსახურება", en: "General public services" },
        amount: 3065533.4,
        category: "GF01",
      },
      {
        side: "expenditure",
        code: "7.2",
        label: { ka: "თავდაცვა", en: "Defence" },
        amount: 1334095.0,
        category: "GF02",
      },
      {
        side: "expenditure",
        code: "7.3",
        label: { ka: "საზოგადოებრივი წესრიგი და უსაფრთხოება", en: "Public order and safety" },
        amount: 1894829.0,
        category: "GF03",
      },
      {
        side: "expenditure",
        code: "7.4",
        label: { ka: "ეკონომიკური საქმიანობა", en: "Economic affairs" },
        amount: 3762505.0,
        category: "GF04",
      },
      {
        side: "expenditure",
        code: "7.5",
        label: { ka: "გარემოს დაცვა", en: "Environmental protection" },
        amount: 166540.0,
        category: "GF05",
      },
      {
        side: "expenditure",
        code: "7.6",
        label: { ka: "საბინაო-კომუნალური მეურნეობა", en: "Housing and community amenities" },
        amount: 328600.0,
        category: "GF06",
      },
      {
        side: "expenditure",
        code: "7.7",
        label: { ka: "ჯანმრთელობის დაცვა", en: "Health" },
        amount: 1727738.0,
        category: "GF07",
      },
      {
        side: "expenditure",
        code: "7.8",
        label: { ka: "დასვენება, კულტურა და რელიგია", en: "Recreation, culture and religion" },
        amount: 497503.0,
        category: "GF08",
      },
      {
        side: "expenditure",
        code: "7.9",
        label: { ka: "განათლება", en: "Education" },
        amount: 2365672.7,
        category: "GF09",
      },
      {
        side: "expenditure",
        code: "7.10",
        label: { ka: "სოციალური დაცვა", en: "Social protection" },
        amount: 5712562.0,
        category: "GF10",
      },
    ],
    placement: LAW_PLACEMENT,
    evidence: [LAW_2023],
  },
];
