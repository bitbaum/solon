/** Founding in Delaware, moving a California company there, and moving back. Official pages, read once. */
import type { MoveCase, MoveStep } from "../../move";
import type { TaskText } from "../../types";

const en = (text: string): TaskText => ({ en: text });
const link = (label: string, url: string) => ({ label: en(label), url });
const NONE = en("None.");
const NO_DEADLINE = en("No deadline.");
const NOT_CHECKED = en("Not checked.");
const YOU = en("You.");

const SOS = "https://www.sos.ca.gov/business-programs/business-entities";
const HOW_TO_FORM = link("Delaware: how to form", "https://corp.delaware.gov/howtoform/");
const FEES = link(
  "Delaware fee schedule",
  "https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf",
);
const CONVERSION_PAGE = link("California: conversions", `${SOS}/conversion-information`);
const CA_FORMS = link("California business forms", `${SOS}/forms`);
const EIN = link(
  "IRS: employer identification number",
  "https://www.irs.gov/businesses/employer-identification-number",
);
const NEW_EIN = link(
  "IRS: when to get a new number",
  "https://www.irs.gov/businesses/small-businesses-self-employed/when-to-get-a-new-ein",
);

const TAX_METHODS = en(
  "Delaware counts a corporation's yearly tax in two ways: by authorised shares (at least $175) or by assumed par value (at least $400). With many authorised shares, the share count can come out far higher. Work out both before you pay.",
);
const ELECTION = en(
  "83(b) election: if you take stock that is not yet vested, you have 30 days from the day you get it. Not later.",
);

const AGENT: MoveStep = {
  title: en("Choose a registered agent in Delaware"),
  does: en("The agent needs a street address in Delaware. You must have one."),
  who: YOU,
  fee: en("The agent sets the price."),
  deadline: en("Before you file."),
  links: [HOW_TO_FORM],
};

const NAME_FEE = en("Holding a name for 120 days costs $75. You do not have to.");

const CORPORATION_YEARLY: MoveStep = {
  title: en("Every year in Delaware: annual report and franchise tax"),
  who: en("The corporation."),
  fee: en(
    "$50 for the report, plus tax: at least $175 (share method) or $400 (assumed par value), at most $200,000 ($250,000 for large filers). Late: $200 and 1.5% a month.",
  ),
  deadline: en("March 1. If the tax is $5,000 or more, you pay estimates each quarter."),
  alert: TAX_METHODS,
  links: [
    link("Delaware franchise tax", "https://corp.delaware.gov/frtax/"),
    link("The law, 8 Del. C. § 503", "https://delcode.delaware.gov/title8/c005/index.html"),
  ],
};

const LLC_YEARLY: MoveStep = {
  title: en("Every year in Delaware: pay the LLC tax"),
  does: en("There is no annual report."),
  who: en("The LLC."),
  fee: en("$400 (raised from $300 for 2026, first paid in 2027). Late: $200 and 1.5% a month."),
  deadline: en("June 1."),
  links: [
    link("Delaware LLC tax", "https://corp.delaware.gov/alt-entitytaxinstructions/"),
    link("The 2026 law", "https://corpfiles.delaware.gov/2026_Legislation/House_Bill_400.pdf"),
  ],
};

const CA_REGISTER = (kind: "corporation" | "llc"): MoveStep => ({
  title: en("Register the Delaware company in California"),
  does: en(
    kind === "corporation"
      ? "Form S&DC-S/N, with a certificate of good standing from Delaware. A company that does business here without registering still owes the franchise tax."
      : "Form LLC-5.",
  ),
  who: en("The company."),
  fee: en(kind === "corporation" ? "$100." : "$70."),
  deadline: NOT_CHECKED,
  links: [
    link(
      "California: registering a company from another state",
      kind === "corporation"
        ? `${SOS}/forms/corporations-foreign-out-state-or-out-country`
        : `${SOS}/forms/limited-liability-companies-foreign-out-state-or-out-country`,
    ),
  ],
});

const CA_STATEMENT = (kind: "corporation" | "llc"): MoveStep => ({
  title: en(`Send California a statement of information (${kind === "llc" ? "LLC-12" : "SI-550"})`),
  does: en(
    "To file online you first need “User Access” set up (since 2026-08-01). A missing statement can bring penalties and suspension.",
  ),
  who: en("The company."),
  fee: NOT_CHECKED,
  deadline: en(`Within 90 days of registering, then every ${kind === "llc" ? "2 years" : "year"}.`),
  links: [CA_FORMS],
});

const CA_TAX = (kind: "corporation" | "llc", moved: boolean): MoveStep =>
  kind === "corporation"
    ? {
        title: en("Pay California's franchise tax every year"),
        does: en(
          moved
            ? "New and newly registered corporations are excused the minimum in their first tax year. Whether that covers a moved company is not checked."
            : "New and newly registered corporations are excused the minimum in their first tax year.",
        ),
        who: en("The corporation."),
        fee: en("At least $800 a year."),
        deadline: en("On the Franchise Tax Board's dates for estimates and returns."),
        links: [
          link(
            "Franchise Tax Board: corporations",
            "https://www.ftb.ca.gov/file/business/types/corporations/index.html",
          ),
        ],
      }
    : {
        title: en("Pay California's LLC tax every year"),
        does: en("Form FTB 3522 for the tax, Form 568 for the return. No first-year excuse."),
        who: en("The LLC."),
        fee: en("At least $800 a year, plus a fee on income above $250,000."),
        deadline: en(
          "15th day of the 4th month. The estimate of the fee: 15th day of the 6th month.",
        ),
        links: [
          link(
            "Franchise Tax Board: LLCs",
            "https://www.ftb.ca.gov/file/business/types/limited-liability-company/index.html",
          ),
        ],
      };

const SAN_FRANCISCO: MoveStep = {
  title: en("Register with San Francisco"),
  does: en("Online. Businesses that only run an administrative office have another fee table."),
  who: en("The business."),
  fee: en("From $55 plus $4 for the state (receipts up to $100,000, 2026-27)."),
  deadline: en("Within 30 days of starting. Renew by the last day of February."),
  links: [link("San Francisco Treasurer", "https://sftreasurer.org/business/register-business")],
};

const afterwards = (kind: "corporation" | "llc", moved: boolean): MoveStep[] => [
  CA_REGISTER(kind),
  CA_STATEMENT(kind),
  CA_TAX(kind, moved),
  SAN_FRANCISCO,
];

const RESPONSIBLE: MoveStep = {
  title: en("If the person the IRS has on file changes: tell the IRS"),
  does: en("Form 8822-B."),
  who: en("The company."),
  fee: NONE,
  deadline: en("60 days."),
  links: [link("IRS Form 8822-B", "https://www.irs.gov/forms-pubs/about-form-8822-b")],
};

const APPROVE: MoveStep = {
  title: en("Approve the move inside the company"),
  does: en(
    "Follow your company's own rules and California law. Delaware also wants the new certificate approved the same way. What vote California asks for: not checked. Look at your contracts, licences and loans too.",
  ),
  who: en("The company's owners or directors, as its rules say."),
  fee: NONE,
  deadline: NOT_CHECKED,
  links: [CONVERSION_PAGE],
};

const CALIFORNIA_OUT = (kind: "corporation" | "llc"): MoveStep => ({
  title: en("File the conversion in California (Form CONV-1A)"),
  does: en(
    "On bizfileonline, by mail or in person. What to attach, and whether California or Delaware goes first, is not checked: ask both offices for the same effective date.",
  ),
  who: en(
    kind === "corporation"
      ? "The chairman, president or a vice president, and also the secretary, CFO, treasurer or an assistant."
      : "All members (member-managed) or all managers, unless your articles or operating agreement allow fewer.",
  ),
  fee: en(kind === "corporation" ? "$150." : "$30. $150 if a California corporation is involved."),
  deadline: NOT_CHECKED,
  links: [CONVERSION_PAGE, link("bizfileonline", "https://bizfileonline.sos.ca.gov/")],
});

const MERGER: MoveStep = {
  title: en("Only if you cannot convert: merge instead"),
  does: en(
    "You form a new Delaware company and merge the California one into it. This needs a second company and an agreement of merger. A conversion keeps one company that goes on.",
  ),
  who: en("Both companies. In Delaware an authorised officer signs."),
  fee: en("Delaware: $259 (corporation) or $220 (LLC). California's fee: not checked."),
  deadline: NOT_CHECKED,
  links: [link("Delaware merger forms", "https://corp.delaware.gov/mergers09/"), CA_FORMS],
};

export const DELAWARE_CASES: readonly MoveCase[] = [
  {
    id: "new-corporation",
    title: en("Start a new corporation"),
    alerts: [ELECTION, TAX_METHODS],
    paper: "corporation",
    steps: [
      {
        title: en("Pick a name"),
        does: en("It needs a word such as Corporation, Company, Incorporated or Limited."),
        who: YOU,
        fee: NAME_FEE,
        deadline: NO_DEADLINE,
        links: [HOW_TO_FORM],
      },
      AGENT,
      {
        title: en("Sign the Certificate of Incorporation"),
        who: en("The incorporator. A signature is enough."),
        fee: NONE,
        deadline: NO_DEADLINE,
        links: [
          link(
            "Delaware's form",
            "https://corpfiles.delaware.gov/Corp_Forms/Incorporation%20-%20Stock.pdf",
          ),
        ],
      },
      {
        title: en("File it with the Division of Corporations"),
        does: en("Upload it online, or mail it with a cover memo."),
        who: en("You."),
        fee: en(
          "At least $109, more with more authorised stock, $9 for each extra page. Faster: next day $50-100, same day $100-200, 2 hours $500, 1 hour $1,000. A certified copy: $50.",
        ),
        deadline: en("No deadline. How long the normal way takes: not checked."),
        links: [
          link("Cover memo", "https://corp.delaware.gov/cvrmemo/"),
          link("Faster filing", "https://corp.delaware.gov/expserv/"),
          FEES,
        ],
      },
      {
        title: en("Adopt bylaws and elect directors"),
        does: en(
          "At a first meeting or by written consent. Then officers and stock: not checked here.",
        ),
        who: en("The incorporator, or the directors if the certificate names them."),
        fee: NONE,
        deadline: NOT_CHECKED,
        links: [link("The law, § 108", "https://delcode.delaware.gov/title8/c001/sc01/index.html")],
      },
      {
        title: en("File the 83(b) election"),
        does: en("Only for stock that is not yet vested. Form 15620."),
        who: en("Each founder who got such stock."),
        fee: NONE,
        deadline: en("30 days after you get the stock."),
        alert: ELECTION,
        links: [link("IRS Form 15620", "https://www.irs.gov/pub/irs-pdf/f15620.pdf")],
      },
      {
        title: en("Get an employer identification number (EIN)"),
        does: en("Online at the IRS, or with Form SS-4."),
        who: en("The company."),
        fee: NOT_CHECKED,
        deadline: NOT_CHECKED,
        links: [EIN],
      },
      ...afterwards("corporation", false),
      CORPORATION_YEARLY,
    ],
  },
  {
    id: "new-llc",
    title: en("Start a new LLC"),
    alerts: [],
    paper: "llc",
    steps: [
      {
        title: en("Pick a name"),
        does: en("It must contain “Limited Liability Company”, “L.L.C.” or “LLC”."),
        who: YOU,
        fee: NONE,
        deadline: NO_DEADLINE,
        links: [HOW_TO_FORM],
      },
      AGENT,
      {
        title: en("Sign and file the Certificate of Formation"),
        who: en("An authorised person."),
        fee: en("$110. Within 24 hours: $50 more. Same day: $100 more."),
        deadline: NO_DEADLINE,
        links: [
          link("Delaware's form", "https://corpfiles.delaware.gov/LLC_Forms/LLC%20Formation.pdf"),
          FEES,
        ],
      },
      {
        title: en("Make an LLC agreement"),
        does: en("Delaware has no form for it and you do not file it."),
        who: en("The members."),
        fee: NONE,
        deadline: en("Before, at or after filing. There must be one."),
        links: [
          link("The law, § 18-201", "https://delcode.delaware.gov/title6/c018/sc02/index.html"),
        ],
      },
      {
        title: en("Get an employer identification number (EIN)"),
        does: en("Online at the IRS, or with Form SS-4."),
        who: en("The company."),
        fee: NOT_CHECKED,
        deadline: NOT_CHECKED,
        links: [EIN],
      },
      ...afterwards("llc", false),
      LLC_YEARLY,
    ],
  },
  {
    id: "move-corporation",
    title: en("Move my California corporation"),
    alerts: [TAX_METHODS],
    steps: [
      APPROVE,
      AGENT,
      {
        title: en("File two certificates in Delaware, together"),
        does: en("A Certificate of Conversion and a Certificate of Incorporation."),
        who: en("A person allowed to sign for the California corporation."),
        fee: en("$184 for the conversion, at least $109 for the incorporation."),
        deadline: NOT_CHECKED,
        links: [
          link(
            "Delaware's form",
            "https://corpfiles.delaware.gov/Corp_Forms/Non-DE%20Corp%20to%20DE%20Corp.pdf",
          ),
          link("Changing the kind of company too", "https://corp.delaware.gov/conversions09/"),
        ],
      },
      CALIFORNIA_OUT("corporation"),
      {
        title: en("Keep your employer identification number (EIN)"),
        does: en(
          "The IRS says a corporation that converts at the state level, without changing how the business is set up, needs no new number. Federal tax effects: not checked.",
        ),
        who: en("The company."),
        fee: NONE,
        deadline: NO_DEADLINE,
        links: [NEW_EIN],
      },
      ...afterwards("corporation", true),
      RESPONSIBLE,
      CORPORATION_YEARLY,
      MERGER,
    ],
  },
  {
    id: "move-llc",
    title: en("Move my California LLC"),
    alerts: [],
    steps: [
      APPROVE,
      AGENT,
      {
        title: en("File two certificates in Delaware, together"),
        does: en("A Certificate of Conversion and a Certificate of Formation."),
        who: en("An authorised person."),
        fee: en("$220 for the conversion, $110 for the formation."),
        deadline: NOT_CHECKED,
        links: [
          link(
            "Delaware's form",
            "https://corpfiles.delaware.gov/LLC_Forms/Non-DE%20LLC%20to%20DE%20LLC.pdf",
          ),
          link("Changing the kind of company too", "https://corp.delaware.gov/conversions09/"),
        ],
      },
      CALIFORNIA_OUT("llc"),
      {
        title: en("Check your employer identification number (EIN)"),
        does: en(
          "The IRS asks for a new number if you end an LLC and form a corporation or partnership. Check its page for your case. Federal tax effects: not checked.",
        ),
        who: en("The company."),
        fee: NONE,
        deadline: NOT_CHECKED,
        links: [NEW_EIN],
      },
      ...afterwards("llc", true),
      RESPONSIBLE,
      LLC_YEARLY,
      MERGER,
    ],
  },
];

const INTO_CALIFORNIA = (kind: "corporation" | "llc"): MoveStep => ({
  title: en(
    kind === "corporation"
      ? "File Articles of Incorporation in California"
      : "File Articles of Organization (LLC-1A) in California",
  ),
  does: en("With a statement of conversion."),
  who: en("As Delaware law says who signs."),
  fee: en(kind === "corporation" ? "$150." : "$70. $150 if a California corporation is involved."),
  deadline: NOT_CHECKED,
  links: [CONVERSION_PAGE],
});
const OUT_FORMS = link("Delaware conversion forms", "https://corp.delaware.gov/conversions09/");

export const DELAWARE_BACK: readonly MoveCase[] = [
  {
    id: "back-corporation",
    title: en("A Delaware corporation"),
    alerts: [],
    steps: [
      {
        title: en("Approve the move"),
        does: en("What the board and the stockholders must do: not checked (8 Del. C. § 266)."),
        who: en("The corporation."),
        fee: NONE,
        deadline: NOT_CHECKED,
        links: [OUT_FORMS],
      },
      {
        title: en("File the certificate of conversion in Delaware"),
        does: en("First pay the franchise taxes and file the annual report."),
        who: en("An authorised officer."),
        fee: en("$234."),
        deadline: NOT_CHECKED,
        links: [OUT_FORMS, FEES],
      },
      INTO_CALIFORNIA("corporation"),
    ],
  },
  {
    id: "back-llc",
    title: en("A Delaware LLC"),
    alerts: [],
    steps: [
      {
        title: en("Approve the move"),
        does: en("As your LLC agreement says."),
        who: en("The members, as the agreement says."),
        fee: NONE,
        deadline: NOT_CHECKED,
        links: [OUT_FORMS],
      },
      {
        title: en("File the certificate of conversion in Delaware"),
        does: en("Pay the yearly taxes first."),
        who: en("An authorised person."),
        fee: en("$220."),
        deadline: NOT_CHECKED,
        links: [OUT_FORMS, FEES],
      },
      INTO_CALIFORNIA("llc"),
    ],
  },
];
