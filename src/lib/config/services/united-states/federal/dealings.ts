/** What the United States decides itself. Facts from the pages named, read on 2026-12-31. */
import type { Process } from "../../process";
import { dealing, to } from "../dealing";

const STATE = "https://travel.state.gov/en/passports";
const USCIS = "https://www.uscis.gov";
const IRS = "https://www.irs.gov";
const DV =
  "https://sf.courts.ca.gov/divisions/unified-family-court/restraining-orders-domestic-violence";

export const FEDERAL_DEALINGS: readonly Process[] = [
  dealing({
    id: "us-passport",
    topic: "residence",
    title: "Get a US passport",
    office: "US Department of State",
    body: "A US passport shows that you are a US citizen or national. The first one you apply for in person.",
    who: "US citizens. People with a green card cannot get a US passport.",
    bring: [
      "Form DS-11",
      "Proof of citizenship, a photo ID, and a copy of each",
      "A passport photo",
    ],
    steps: [
      "First passport, or an old one that was lost, damaged, issued 15 or more years ago or before age 16: fill in form DS-11.",
      "Take it with your papers to a place that accepts passport applications. Many post offices do, often by appointment.",
      "Renewing may be possible by mail or online. Check the page.",
      "Travelling within 14 days: make an appointment at the passport agency, 877-487-2778.",
    ],
    fee: "A $35 acceptance fee on top of the passport fee. Faster service costs $60 more. See the fee page for the passport fee.",
    time: "4 to 6 weeks, or 2 to 3 weeks for faster service, plus up to 2 weeks of mail each way.",
    source: `${STATE}/apply/help/fees.html`,
    links: [
      to("How to apply", `${STATE}/apply/adults.html`),
      to("Fees", `${STATE}/apply/help/fees.html`),
      to("Waiting times", `${STATE}/apply/help/processing-time.html`),
    ],
  }),
  dealing({
    id: "us-asylum",
    topic: "residence",
    title: "Ask for asylum",
    office: "US Citizenship and Immigration Services (USCIS), or the immigration court",
    body: "Asylum protects a person who fears harm in their own country. You normally have to ask within 1 year of arriving. This is not legal advice: get help from a lawyer or an accredited helper.",
    steps: [
      "Fill in form I-589. You can include your husband or wife and unmarried children under 21.",
      "If you have a case in immigration court, file it with the court. If not, file it with USCIS.",
      "Keep proof of the day you sent it.",
    ],
    fee: "$100 when you file, and a yearly fee while the case waits ($105 online). Check the fee list.",
    next: "If asylum is granted, you can ask for a green card after 1 year, and for family members within 2 years.",
    source: `${USCIS}/i-589`,
    links: [to("Form I-589", `${USCIS}/i-589`), to("Fee list", `${USCIS}/g-1055`)],
  }),
  dealing({
    id: "us-work-permit",
    topic: "residence",
    title: "Get a work permit",
    office: "US Citizenship and Immigration Services (USCIS)",
    body: "A work permit (EAD) lets some people who are not citizens work. Which people, depends on their category. After asking for asylum, you can apply once your case has waited 150 days.",
    steps: [
      "Find your category on the page of form I-765.",
      "Asylum applicants: apply 150 days after filing. The permit comes no sooner than day 180. Delays you cause stop the count.",
      "Fill in form I-765 and send it to the address named for your category.",
    ],
    fee: "It depends on the category. For asylum applicants the first one has a $570 fee. Check the fee list.",
    source: `${USCIS}/i-765`,
    links: [to("Form I-765", `${USCIS}/i-765`), to("Fee list", `${USCIS}/g-1055`)],
  }),
  dealing({
    id: "us-tax-return",
    topic: "money",
    title: "File your tax return",
    office: "Internal Revenue Service (IRS)",
    body: "Whether you must file depends on your income, not on whether you are a citizen. There is free help for people with lower incomes.",
    steps: [
      "Collect your pay forms and other income papers.",
      "Free help: VITA, 800-906-9887, generally for income of about $70,000 or less.",
      "IRS Free File is closed now. The page says to look again in January 2027.",
      "State tax in California is a separate return.",
    ],
    source: `${IRS}/individuals/free-tax-return-preparation-for-qualifying-taxpayers`,
    links: [
      to(
        "Free help with your return",
        `${IRS}/individuals/free-tax-return-preparation-for-qualifying-taxpayers`,
      ),
      to("Dates to pay", `${IRS}/payments/pay-taxes-on-time`),
    ],
  }),
  dealing({
    id: "us-itin",
    topic: "money",
    title: "Get a tax number without a Social Security number (ITIN)",
    office: "Internal Revenue Service (IRS)",
    body: "An ITIN is a tax number for people who cannot get a Social Security number. Any immigration status can apply.",
    bring: ["Form W-7", "Your tax return", "Papers that show who you are and your status abroad"],
    steps: [
      "Fill in form W-7 and put it with your tax return.",
      "Send it by mail, or take it to an IRS help office (appointment) or a VITA site that does ITINs.",
    ],
    fee: "Free.",
    source: `${IRS}/tin/itin/how-to-apply-for-an-itin`,
  }),
  dealing({
    id: "us-ein",
    topic: "business",
    title: "Get a business tax number (EIN)",
    office: "Internal Revenue Service (IRS)",
    body: "A business needs an EIN, for example to hire people. Form your company with the state first. The online tool is closed until 2027-01-04.",
    who: "Online: a business formed in the US, whose responsible person has a Social Security number or an ITIN. Others apply by phone, fax or mail.",
    bring: ["The kind of business", "The responsible person's Social Security number or ITIN"],
    steps: [
      "Form the company with the state.",
      "Apply in one sitting. The page closes after 15 minutes without use.",
    ],
    fee: "Free.",
    time: "Right away if approved.",
    source: `${IRS}/businesses/small-businesses-self-employed/get-an-employer-identification-number`,
  }),
  dealing({
    id: "us-crisis",
    topic: "everyday",
    title: "Talk to somebody in a crisis: 988",
    office: "988 Suicide & Crisis Lifeline",
    body: "If you think about ending your life, or cannot cope, call or text 988. It is free, private and open day and night. If somebody is in danger now, call 911.",
    who: "Everyone. You can also call about a friend or a family member.",
    steps: ["Call or text 988, or use the chat on the page."],
    fee: "Free.",
    source: "https://988lifeline.org/",
  }),
  dealing({
    id: "us-violence",
    topic: "family",
    title: "Violence at home",
    office: "National Domestic Violence Hotline",
    body: "If you are in danger now, call 911. The hotline 1-800-799-7233 answers day and night (TDD 1-800-787-3224).",
    steps: [
      "In danger now: call 911.",
      "Call the hotline and say what is happening. They can help you make a safety plan.",
      "A court can order the other person to stay away from you (a restraining order).",
    ],
    fee: "The hotline is free.",
    source: DV,
  }),
];
