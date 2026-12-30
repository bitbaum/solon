/**
 * Georgia's State Budget for 2023 as carried out, from the report its Ministry
 * of Finance publishes (mof.ge, "შესრულების ანგარიში", 12 months): chapter I
 * for the totals, the report's summary for what the grants are made of, and
 * the report's own table of payments by function. It is a report, not a law:
 * Solon found no act of Parliament on it that this reader could open.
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

const GIVERS = {
  en: "Grants, as the report calls them; it does not name who gave them",
  ka: "გრანტები",
};

const PLACEMENT = {
  en: "The report prints the State Budget's taxes as one line, and its other revenue as one line, so neither fits a single category of the European System of Accounts: both are counted in the total only. Solon placed the budget-support grants and what public-law entities paid in as other current transfers and the grants within investment projects as capital transfers. Spending is the report's own table by function, whose ten groups are the ten divisions of the Classification of the Functions of Government (COFOG); Solon placed each on the division of the same number. That table adds up expenses (16,928,572.2 thousand lari) and the purchase of non-financial assets (3,972,798.8), so the total here is 20,901,371.0; the report's “payments” of 22,350,179.4 also count loans given and debt repaid. The balance is the report's own “overall balance”, which counts 203,359.0 from the sale of non-financial assets. The report covers the budget Georgia's own authorities carry out; it does not say what part is spent for or in the territory that is contested.",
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
    evidence: [GE_BUDGET_2023_REPORT, CHAPTER_1, SUMMARY, LEAFLET, BY_FUNCTION],
  },
];
