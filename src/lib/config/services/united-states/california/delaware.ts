/** California to Delaware: what changes, what stays, and how Delaware has been changing. */
import type { Move } from "../../move";
import type { TaskText } from "../../types";
import { DELAWARE_BACK, DELAWARE_CASES } from "./delaware-steps";

const en = (text: string): TaskText => ({ en: text });
const from = (text: string, label: string, url: string) => ({
  text: en(text),
  source: { label: en(label), url },
});
const dated = (date: string, who: string, text: string, label: string, url: string) => ({
  date,
  who: en(who),
  ...from(text, label, url),
});

const BILL = "https://legis.delaware.gov/BillDetail?LegislationId=";
const OPINION = "https://courts.delaware.gov/Opinions/Download.aspx?id=";
const ANNUAL: [string, string] = [
  "Delaware Division of Corporations, 2025 report",
  "https://corpfiles.delaware.gov/Annual-Reports/Division-of-Corporations-2025-Annual-Report.pdf",
];
const ANALYSIS: [string, string] = [
  "Analysis Group, a consultancy",
  "https://www.analysisgroup.com/Insights/ag-feature/dexit-trends-tracking-reincorporations-away-from-delaware/",
];
const GLASS_LEWIS: [string, string] = [
  "Glass Lewis, on the Harvard Law School Forum",
  "https://corpgov.law.harvard.edu/2026/03/31/the-state-of-us-reincorporations-post-proxy-season-2025/",
];

export const TO_DELAWARE: Move = {
  id: "delaware",
  title: en("Start in Delaware, or move there"),
  readOn: "2026-12-31",
  changes: [
    en("The company is formed under Delaware law."),
    en("You need a registered agent in Delaware."),
    en("Each year Delaware wants its own payment: a corporation by March 1, an LLC by June 1."),
  ],
  stays: [
    en("While the company works in California, it also registers in California."),
    en("California takes at least $800 a year. A new corporation is excused the first year."),
    en("San Francisco still wants the business registered."),
    en("So you pay both states."),
  ],
  cases: DELAWARE_CASES,
  back: DELAWARE_BACK,
  direction: {
    changes: [
      dated(
        "2024-07-17",
        "Delaware's legislature and Governor",
        "Signed SB 313: new rules on contracts between a company and its stockholders, and on mergers. It answers court rulings in Moelis, Activision and Crispo v. Musk.",
        "SB 313",
        `${BILL}141480`,
      ),
      dated(
        "2025-03-25",
        "Delaware's legislature and Governor Meyer",
        "Signed SB 21: protected ways to approve deals with directors, officers and controlling stockholders; a definition of who controls; a narrower right to see books and records. It reaches back, except for cases and requests pending on 2025-02-17.",
        "SB 21",
        `${BILL}141930`,
      ),
      dated(
        "2025-12-19",
        "Delaware Supreme Court",
        "In re Tesla: kept part of the lower court's ruling and reversed part.",
        "The opinion",
        `${OPINION}389200`,
      ),
      dated(
        "2026-02-27",
        "Delaware Supreme Court, all judges",
        "Decided Rutledge v. Clearway. What it held is not checked here.",
        "The opinion",
        `${OPINION}392120`,
      ),
      dated(
        "2026",
        "Delaware's legislature and Governor",
        "Signed HB 400: the LLC and partnership tax went from $300 to $400, and some fees rose.",
        "HB 400",
        "https://corpfiles.delaware.gov/2026_Legislation/House_Bill_400.pdf",
      ),
      dated(
        "2026-06-10",
        "Delaware's legislature and Governor Meyer",
        "Signed HB 353, in force since 2026-08-01. What it changes is not checked here.",
        "The Governor's notice",
        "https://governor.delaware.gov/legislative-advisories/legislative-advisories-44/",
      ),
    ],
    left: [
      from(
        "From January 2024 to June 2026, of companies worth over $250 million, 33 left Delaware and 5 came in.",
        ...ANALYSIS,
      ),
      from(
        "Dillard's moved to Texas, naming its operations there and the cost of lawsuits and insurance in Delaware. One holder controls it.",
        ...GLASS_LEWIS,
      ),
      from(
        "Coinbase moved to Texas by its controlling holder's written consent, naming the legal setting and Texas's written rule on judging directors.",
        ...GLASS_LEWIS,
      ),
    ],
    stayed: [
      from(
        "New Delaware companies: 298,165 in 2023, 289,810 in 2024, 334,461 in 2025. 2.29 million in all, over two thirds of the Fortune 500, nearly 70% of US stock market debuts. The report does not count who left.",
        ...ANNUAL,
      ),
      from(
        "Of stock market debuts of companies over $250 million, Delaware had 77% in 2025 and 87% in the first half of 2026. By value it had only 7% in that half, mostly because SpaceX chose Texas.",
        ...ANALYSIS,
      ),
      from("Archer Aviation's vote to move to Texas failed, with 30.82%.", ...ANALYSIS),
      from(
        "“Companies are not heading for the exits in large numbers.” 8 of 10 deal-related proposals chose Delaware, mostly companies leaving the Cayman Islands. Some proposals to leave failed.",
        ...GLASS_LEWIS,
      ),
    ],
    reasons: [
      from(
        "Second half of 2025, reasons companies gave for moving: legal setting 81%, franchise taxes and fees 50%, lawsuit risk 38%, business operations 25%.",
        ...GLASS_LEWIS,
      ),
      from(
        "Moves earlier in 2025 were more often by companies that one holder controls (55%) than later ones (29%).",
        ...GLASS_LEWIS,
      ),
    ],
  },
  notChecked: [
    en(
      "Whether California applies parts of its own company law to a Delaware corporation based here (Corporations Code § 2115). Worth checking before you move.",
    ),
    en("The California vote a conversion needs."),
    en("California's fees for registering an out-of-state company."),
    en("How long Delaware and California take."),
    en("Federal tax effects of moving."),
  ],
};
