/**
 * Starting to work for yourself, or a company, in Germany: the steps in order
 * for a sole trader, a GmbH and a UG. Rules are provisions Solon holds (federal
 * law from gesetze-im-internet.de, by the acts' abbreviations); Berlin's
 * offices, fees and channels are from service.berlin.de, read on 2026-12-01.
 *
 * What no opened page said is not written: the notary's and the register
 * court's fees, a processing time for the trade notice, a deadline for the tax
 * questionnaire. Another Land gets the federal steps and the page says its
 * offices are not filled in yet.
 */
import type { ProvisionRef } from "@/lib/law/ask/refs";
import type { CountryGuide, FormFacts, GuideStep } from "./types";

const de = (act: string, article: string): ProvisionRef => ({ authority: "de", act, article });

const FORMS: FormFacts[] = [
  {
    id: "sole",
    kind: "sole",
    name: "Sole trader (Einzelunternehmen)",
    capital: "None required",
    liability: "You, with everything you own",
    register: "A trade notice when the trade starts; freelance professions give none",
    law: [de("GewO", "14")],
  },
  {
    id: "gmbh",
    kind: "company",
    name: "Limited company (GmbH)",
    capital:
      "At least EUR 25,000; a quarter of each share, and at least half the minimum in all, paid before filing",
    liability: "Only the company's assets",
    register: "Commercial register at the court of its seat",
    law: [de("GmbHG", "5"), de("GmbHG", "7")],
  },
  {
    id: "ug",
    kind: "company",
    name: "Mini-GmbH (UG, haftungsbeschränkt)",
    capital:
      "Less than EUR 25,000, paid in full and in cash before filing; a quarter of each year's profit kept as a reserve",
    liability: "Only the company's assets",
    register: "Commercial register at the court of its seat",
    law: [de("GmbHG", "5a")],
  },
];

/** Per Land (ISO 3166-2): the offices, as their own pages state them. */
const OFFICES: Record<
  string,
  {
    place: string;
    trade: { office: string; page: string };
    help: { name: string; page: string };
    immigration: { name: string; page: string };
  }
> = {
  "DE-BE": {
    place: "Berlin",
    trade: {
      office: "The Ordnungsamt of your Bezirk",
      page: "https://service.berlin.de/dienstleistung/121921/",
    },
    help: { name: "Einheitlicher Ansprechpartner Berlin", page: "https://www.berlin.de/ea/" },
    immigration: {
      name: "Landesamt für Einwanderung",
      page: "https://www.berlin.de/einwanderung/",
    },
  },
};

function stepsFor(region: string | null): GuideStep[] {
  const office = region ? OFFICES[region] : undefined;
  return [
    {
      id: "permit",
      ifForeign: true,
      forms: ["sole", "gmbh", "ug"],
      title: "If you are not an EU national: check that your permit allows it",
      body: "A residence permit for self-employment may be granted where there is an economic interest or a regional need, the business can be expected to help the economy, and its financing is secured by own capital or a loan commitment. A freelance profession can be permitted once its professional licence is granted or promised. The trade office asks non-EU nationals for their residence title. Where your status does not allow it, Causius sets out every lawful route open to you.",
      office: office?.immigration.name ?? "The immigration office (Ausländerbehörde)",
      law: [de("AufenthG", "21")],
      links: office ? [{ label: office.immigration.name, url: office.immigration.page }] : [],
      causius: "own-account",
    },
    {
      id: "capital",
      forms: ["gmbh", "ug"],
      title: "Pay in the capital",
      body: "A GmbH may be filed for registration once a quarter of each share is paid, and at least half of the EUR 25,000 minimum in all. A UG only once its capital is paid in full, and only in cash.",
      office: "A bank",
      law: [de("GmbHG", "7"), de("GmbHG", "5a")],
      links: [],
    },
    {
      id: "deed",
      forms: ["gmbh", "ug"],
      title: "Have the company agreement notarised",
      body: "The company agreement needs a notary's form and every shareholder's signature; it can also be done by video. A company with at most three shareholders and one managing director can use the statutory sample protocol (Musterprotokoll), with nothing added to it.",
      office: "A notary",
      feeNote: "The notary's fee: no official page read states it",
      law: [de("GmbHG", "2")],
      links: [],
    },
    {
      id: "register",
      forms: ["gmbh", "ug"],
      title: "Filing with the commercial register",
      body: "The company is filed for entry in the commercial register at the court of the district where it has its seat.",
      office: "The register court (Amtsgericht)",
      feeNote: "The court's fee: no official page read states it",
      law: [de("GmbHG", "7")],
      links: [],
    },
    ...(["sole", "company"] as const).map((who): GuideStep => ({
      id: who === "sole" ? "trade" : "trade-company",
      forms: who === "sole" ? ["sole"] : ["gmbh", "ug"],
      title: office ? `Give notice of the trade (${office.place})` : "Give notice of the trade",
      body: office
        ? `Give notice when the trade starts, to the Ordnungsamt of the Bezirk where the business sits${who === "company" ? "; for a GmbH or UG its managing directors do it, with the notarised agreement while the company is being formed" : ""}. Online with a BundID account, by PDF form or in person, with your ID and, if you are not an EU national, your residence title. The office passes the notice on to the tax office, the chamber (IHK or Handwerkskammer), the register court and the employers' liability insurer.${who === "sole" ? " Freelance professions (doctors, lawyers, tax advisers, artists, writers, scientists) give no trade notice." : ""}`
        : `Give notice when the trade starts, to the trade office of the municipality where the business sits.${who === "sole" ? " Freelance professions give no trade notice." : ""}`,
      office: office?.trade.office ?? "The municipality's trade office",
      ...(office
        ? {
            fee: { amount: who === "sole" ? 26 : 31, currency: "EUR" },
            feeNote:
              who === "sole"
                ? "EUR 26; EUR 15 online"
                : "EUR 31 with one legal representative, EUR 13 for each further one; EUR 15 online",
          }
        : {}),
      law: [de("GewO", "14")],
      links: office
        ? [{ label: "Trade notice in Berlin (Gewerbeanmeldung)", url: office.trade.page }]
        : [],
      ...(office ? { source: office.trade.page } : {}),
    })),
    {
      id: "tax",
      forms: ["sole", "gmbh", "ug"],
      title: "Tell the tax office about the business",
      body: "Opening a business is notified to the municipality, which informs the tax office; a freelance profession is notified to the tax office directly. The tax office then asks for the facts that matter for taxation, sent as the official electronic data set (ELSTER), on paper only by its leave.",
      office: "The tax office (Finanzamt)",
      law: [de("AO", "138")],
      links: [{ label: "ELSTER, the tax office's online service", url: "https://www.elster.de/" }],
    },
    {
      id: "vat",
      forms: ["sole", "gmbh", "ug"],
      title: "VAT: small business or not",
      body: "A business is exempt from VAT as a small business (Kleinunternehmer) when its turnover did not exceed EUR 25,000 last year and does not exceed EUR 100,000 this year; it may waive the exemption, which then binds it for at least five years.",
      office: "The tax office (Finanzamt)",
      law: [de("UStG", "19")],
      links: [],
    },
  ];
}

export const GERMANY: CountryGuide = {
  country: "DE",
  name: "Germany",
  regions: Object.fromEntries(Object.entries(OFFICES).map(([code, o]) => [code, o.place])),
  forms: FORMS,
  steps: stepsFor,
  readOn: "2026-12-01",
};

/** Free official help in a region, where one exists. */
export const HELP: Record<string, { name: string; page: string; note: string }> = {
  "DE-BE": {
    name: "Einheitlicher Ansprechpartner Berlin",
    page: "https://www.berlin.de/ea/",
    note: "Explains the steps, documents, offices, costs and time, and passes online applications on to the offices. It charges nothing; the offices' own fees still apply.",
  },
};
