/**
 * Starting to work for yourself, or a company, in Switzerland: the steps, in
 * order, for the two forms most people choose. Facts here, mechanism in the page.
 *
 * Every rule is cited as a provision Solon holds (`law`), which the page reads
 * and quotes from the published text; every office, fee and time is from the
 * office's own page (`source`), read on 2026-12-01. What no opened page said
 * is not written here: the notary's fee, EasyGov's services, how long the
 * compensation office takes. A canton is added by adding its `offices` entry;
 * until then its page shows the federal steps and says what is missing.
 *
 * Owner, 2026-12-01: "Let's say we want to start working or register a company
 * in Zurich. How do we do that? How do we ensure that it's done properly and as
 * easily as possible?"
 */
import type { ProvisionRef } from "@/lib/law/ask/refs";
import type { CountryGuide, FormFacts, GuideFee, GuideStep } from "./types";

const OR = (article: string): ProvisionRef => ({ authority: "ch", act: "220", article });
const HREGV = (article: string): ProvisionRef => ({ authority: "ch", act: "221.411", article });

const FORMS: FormFacts[] = [
  {
    id: "sole",
    kind: "sole",
    name: "Sole proprietorship (Einzelunternehmen)",
    capital: "None required",
    liability: "You, with everything you own",
    register: "Required once a year's turnover reaches CHF 100,000; allowed before",
    law: [OR("931")],
  },
  {
    id: "gmbh",
    kind: "company",
    name: "Limited company (GmbH)",
    capital: "At least CHF 20,000, paid in full at founding",
    liability: "Only the company's assets",
    register: "Always; the company exists only once it is entered",
    law: [OR("773"), OR("794"), OR("777c")],
  },
];

/** Per canton (ISO 3166-2): the commercial register office, as its own page states it. */
const OFFICES: Record<
  string,
  {
    /** The canton, as the page names it. */
    place: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    page: string;
    sole: { fee: GuideFee; page: string };
    gmbh: { fee: GuideFee; page: string };
    time: string;
    /** The compensation office (AHV) for the self-employed in this canton. */
    ahv: { name: string; page: string; form: string; calculator: string };
  }
> = {
  "CH-ZH": {
    place: "Canton of Zürich",
    name: "Handelsregisteramt des Kantons Zürich",
    address: "Schöntalstrasse 5, 8090 Zürich",
    phone: "+41 43 259 74 00",
    email: "kanzlei.hra@ji.zh.ch",
    page: "https://www.zh.ch/de/wirtschaft-arbeit/handelsregister.html",
    sole: {
      fee: { amount: 80, currency: "CHF" },
      page: "https://www.zh.ch/de/wirtschaft-arbeit/handelsregister/einzelunternehmen/neu-eintragen.html",
    },
    gmbh: {
      fee: { amount: 420, currency: "CHF" },
      page: "https://www.zh.ch/de/wirtschaft-arbeit/handelsregister/gmbh/neu-eintragen-bareinlage.html",
    },
    time: "The register checks for about a working week, then three working days; longer from May to July and November to January",
    ahv: {
      name: "SVA Zürich",
      page: "https://svazurich.ch/ihr-anliegen/privatpersonen/anliegen-betrifft-ahv/selbstaendig-werden.html",
      form: "https://svazurich.ch/formulare/2000_ak/2800_vb/2802_vb2_ahv_anmeldung_fuer_selbstaendigerwerbende.html",
      calculator:
        "https://svazurich.ch/online-services/rechner/ahv-beitraege-berechnen/beitraege-fuer-selbstaendigerwerbende.html",
    },
  },
};

const VAT_REGISTER = "https://www.estv.admin.ch/de/mwst-anmelden";
const VAT_LIABILITY = "https://www.estv.admin.ch/de/mwst-steuerpflicht";
const SEM_WORK = "https://www.sem.admin.ch/de/faq-arbeit";

/** The steps, in the order they are done; the page shows those of the chosen form. */
function stepsFor(region: string | null): GuideStep[] {
  const office = region ? OFFICES[region] : undefined;
  return [
    {
      id: "permit",
      ifForeign: true,
      office: "The cantonal migration office",
      forms: ["sole", "gmbh"],
      title: "If you are not Swiss: check that your permit allows it",
      body: "Working for yourself is a permit question before it is a business one. Foreign nationals from outside the EU and EFTA may be admitted to self-employment when it serves the economy as a whole and the business can carry them; the cantonal authority decides, with a business plan, the founding deed and the register extract. Where your status does not allow it, Causius sets out every lawful route open to you.",
      law: [{ authority: "ch", act: "142.20", article: "19" }],
      links: [{ label: "SEM: questions on work and permits", url: SEM_WORK }],
      causius: "own-account",
    },
    {
      id: "capital",
      office: "A bank",
      forms: ["gmbh"],
      title: "Pay the capital into a blocked bank account",
      body: "Every share is paid in full at founding, at least CHF 20,000 in all. Money goes into an account at a bank, at the company's sole disposal; the bank releases it only once the company is in the register.",
      law: [OR("773"), OR("777c"), OR("633")],
      links: [],
    },
    {
      id: "deed",
      office: "A notary",
      feeNote: "The notary's fee: no official page read states it",
      forms: ["gmbh"],
      title: "Sign the founding deed before a notary",
      body: "The founders declare in a public deed that they found the company, adopt its statutes and appoint its managing directors. At least one person who can represent the company must live in Switzerland and be a managing director or a director.",
      law: [OR("777"), OR("814"), HREGV("72")],
      links: [],
    },
    ...(office
      ? [
          {
            id: "register-sole",
            office: office.name,
            forms: ["sole"] as string[],
            title: `Enter it in the commercial register (${office.name})`,
            body: "Required once your business has reached CHF 100,000 turnover in its last business year; before that you may register if you choose to. Fill in the office's form, add a copy of your ID, and pay the fee in advance on its invoice. Send it online (each file as PDF/A with a qualified electronic signature, through IncaMail or PrivaSphere), by post, or at the counter; a new signature must be certified, by a notary, a Gemeindeammannamt or the office itself. Everything filed is public: leave out what need not be published.",
            fee: office.sole.fee,
            time: office.time,
            law: [OR("931")],
            links: [
              { label: "Register a sole proprietorship", url: office.sole.page },
              { label: `${office.name}: ${office.phone}, ${office.email}`, url: office.page },
            ],
            source: office.page,
          },
          {
            id: "register-gmbh",
            office: office.name,
            forms: ["gmbh"] as string[],
            title: `File the founding with the commercial register (${office.name})`,
            body: "The office asks for its application form, the founding deed, the statutes, the bank's certificate (unless the deed names the bank), each managing director's acceptance, a copy of their ID, a certified signature specimen, and the auditor's acceptance unless the founders opt out of the limited audit. The office publishes sample statutes and deed. Zürich's notaries make no digital copy of a deed, so the original goes by post or to the counter. The company exists from its entry. Since 1 October 2026 the company also reports who holds 25 percent or more of it, with this filing or within a month of the entry.",
            fee: office.gmbh.fee,
            time: office.time,
            law: [HREGV("71"), { authority: "ch", act: "955.3", article: "11" }],
            links: [
              { label: "Register a GmbH (cash contribution)", url: office.gmbh.page },
              { label: `${office.name}: ${office.phone}, ${office.email}`, url: office.page },
            ],
            source: office.page,
          },
          {
            id: "ahv",
            office: office.ahv.name,
            forms: ["sole"] as string[],
            title: `Register as self-employed with ${office.ahv.name}`,
            body: "Your old-age and survivors' contributions are set on your income from self-employment. Whether you count as self-employed is decided by the compensation office, case by case: apply with its form.",
            law: [{ authority: "ch", act: "831.10", article: "4" }],
            links: [
              { label: "Apply as self-employed", url: office.ahv.form },
              { label: "What it costs: contribution calculator", url: office.ahv.calculator },
              { label: `${office.ahv.name}: becoming self-employed`, url: office.ahv.page },
            ],
            source: office.ahv.page,
          },
          {
            id: "ahv-employer",
            office: office.ahv.name,
            forms: ["gmbh"] as string[],
            title: `Register the company as an employer with ${office.ahv.name}`,
            body: "When the company pays a salary, yours included, it deducts the contributions from each payment and pays them with its own share.",
            law: [{ authority: "ch", act: "831.10", article: "14" }],
            links: [{ label: office.ahv.name, url: "https://svazurich.ch/" }],
          },
        ]
      : []),
    {
      id: "vat",
      office: "Federal Tax Administration (ESTV)",
      forms: ["sole", "gmbh"],
      title: "VAT: register once you will reach CHF 100,000",
      body: "A business is exempt from VAT while its turnover stays below CHF 100,000 a year. A new business is liable from its start if it will likely reach that within twelve months; below it, it may register voluntarily. Registration is online, with the register extract and UID number (and the AHV number for a sole proprietorship); the answer comes within days, and nothing can be corrected once it is sent.",
      law: [{ authority: "ch", act: "641.20", article: "10" }],
      links: [
        { label: "Register for VAT (ESTV)", url: VAT_REGISTER },
        { label: "Who must register", url: VAT_LIABILITY },
      ],
      source: VAT_REGISTER,
    },
  ];
}

export const SWITZERLAND: CountryGuide = {
  country: "CH",
  name: "Switzerland",
  regions: Object.fromEntries(Object.entries(OFFICES).map(([code, o]) => [code, o.place])),
  forms: FORMS,
  steps: stepsFor,
  readOn: "2026-12-01",
};
