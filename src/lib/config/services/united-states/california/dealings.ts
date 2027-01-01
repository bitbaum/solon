/** What California decides itself. Facts from the pages named, read on 2026-12-31. */
import type { Process } from "../../process";
import { dealing, to } from "../dealing";

const DMV = "https://www.dmv.ca.gov/portal";
const SOS = "https://www.sos.ca.gov/business-programs/business-entities";
const EDD = "https://edd.ca.gov/en";
const DIR = "https://www.dir.ca.gov";
const CSLB = "https://www.cslb.ca.gov";

export const CALIFORNIA_DEALINGS: readonly Process[] = [
  dealing({
    id: "ca-company",
    topic: "business",
    title: "Register a company (LLC or corporation)",
    office: "California Secretary of State",
    body: "A company is registered with a state, not with a city. For California you file with the Secretary of State. If the company works in San Francisco, it also registers with the city.",
    steps: [
      "Choose the kind of business. A sole proprietor files nothing with the Secretary of State.",
      "LLC: file the Articles of Organization online at bizfile. Corporation: file the Articles of Incorporation.",
      "LLC: file a Statement of Information within 90 days, then every 2 years.",
      "Register with the city where you work, for example San Francisco.",
      "A company formed in another state, such as Delaware, registers in California too: see the next dealing.",
    ],
    fee: "An LLC also pays a yearly tax of $800 to the state, the first one by the 15th day of the 4th month after filing. Faster filing costs more ($350 for 24 hours).",
    source: `${SOS}/starting-business/types`,
    links: [
      to("File online (bizfile)", "https://bizfileonline.sos.ca.gov"),
      to("Kinds of business", `${SOS}/starting-business/types`),
      to(
        "LLC tax",
        "https://www.ftb.ca.gov/file/business/types/limited-liability-company/index.html",
      ),
    ],
  }),
  dealing({
    id: "ca-company-outside",
    topic: "business",
    title: "A company from another state (such as Delaware) working in California",
    office: "California Secretary of State",
    body: "A company is formed in one state. If it does business again and again in California, it must first register with the California Secretary of State. It also registers with the city where it works.",
    who: "Corporations, LLCs and limited partnerships formed outside California. The Secretary of State cannot tell you whether your business must register; a lawyer can.",
    bring: ["A certificate of good standing from the state where the company was formed"],
    steps: [
      "Get the certificate of good standing from that state.",
      "Corporation: file a Statement and Designation by Foreign Corporation online. LLC: file a Registration of Out-of-State LLC.",
      "Register with the city, for example San Francisco.",
    ],
    source: `${SOS}/faqs`,
  }),
  dealing({
    id: "ca-seller-permit",
    topic: "business",
    title: "Get a seller's permit",
    office: "California Department of Tax and Fee Administration (CDTFA)",
    body: "You need a seller's permit to sell or rent out goods that are taxed. For sales of 90 days or less at one place there is a temporary permit.",
    who: "Anyone who sells taxable goods. Not needed for up to two one-off sales in 12 months.",
    steps: [
      "Register online with CDTFA.",
      "Show the permit where you sell. You may need one for each place.",
    ],
    fee: "No fee. A security deposit may be asked.",
    source: "https://www.cdtfa.ca.gov/taxes-and-fees/faqseller.htm",
  }),
  dealing({
    id: "ca-alcohol",
    topic: "business",
    title: "Get a licence to sell alcohol",
    office: "California Alcoholic Beverage Control (ABC)",
    body: "To serve beer, wine or spirits you need a state licence. Start early. The fees rise on 2027-01-01.",
    steps: [
      "Choose the licence type: 41 is beer and wine with food, 47 is all alcohol with food.",
      "Apply at the ABC office, 33 New Montgomery St., Suite 1230, San Francisco, (415) 356-6500.",
    ],
    fee: "From 2027-01-01: type 41 costs $1,170 to apply and $580 a year. Type 47 costs $1,595 a year in San Francisco.",
    source:
      "https://www.abc.ca.gov/licensing/license-fees/upcoming-license-fees/annual-fee-schedule/",
    links: [
      to(
        "Application fees",
        "https://www.abc.ca.gov/licensing/license-fees/upcoming-license-fees/application-fee-schedules/",
      ),
      to("ABC offices", "https://www.abc.ca.gov/contact/district-offices/"),
    ],
  }),
  dealing({
    id: "ca-employer",
    topic: "business",
    title: "Hire your first worker",
    office: "California Employment Development Department (EDD)",
    body: "Before and after the first hire there are a few things to do. Cities can ask more, for example a higher minimum wage.",
    steps: [
      "Get a business tax number (EIN) from the IRS.",
      "Buy workers' compensation insurance. You need it from the first worker.",
      "Fill in form I-9 for each new worker, and form W-4 before the first pay.",
      "Register with EDD within 15 days of paying more than $100 in wages in a quarter.",
      "Pay at least the minimum wage: $17.40 an hour in California from 2027-01-01. Some cities ask more.",
    ],
    source: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de44-26.pdf",
    links: [
      to("Workers' compensation", `${DIR}/dwc/employer.htm`),
      to("Form I-9", "https://www.uscis.gov/i-9"),
      to("Report a new worker", `${EDD}/payroll_taxes/New_Hire_Reporting/`),
      to("Minimum wage", `${DIR}/dlse/minimum_wage.htm`),
    ],
  }),
  dealing({
    id: "ca-id",
    topic: "residence",
    title: "Get a California ID card or REAL ID",
    office: "California Department of Motor Vehicles (DMV)",
    body: "A state ID shows who you are. A REAL ID is needed to fly inside the US. It needs proof that you are in the US lawfully. A state ID for people without that proof is to start no later than 2027-07-01.",
    bring: [
      "One paper with your full name and birth date",
      "Your Social Security number",
      "Two papers that show you live in California",
      "If your names differ, proof of the name change",
    ],
    steps: [
      "Apply online (MyDMV) and upload your papers.",
      "Go to the DMV with the originals and your code. In San Francisco: 1377 Fell St, 800-777-0133 (interpreters too).",
      "They take your thumbprint and photo.",
    ],
    fee: "$40. $11 with some assistance programs. Free at 62 and over, or if you are homeless.",
    time: "The card comes by mail in 3 to 4 weeks.",
    source: `${DMV}/driver-licenses-identification-cards/identification-id-cards/`,
    links: [
      to("ID cards", `${DMV}/driver-licenses-identification-cards/identification-id-cards/`),
      to(
        "REAL ID checklist",
        `${DMV}/driver-licenses-identification-cards/real-id/real-id-checklist/`,
      ),
    ],
  }),
  dealing({
    id: "ca-driver-licence",
    topic: "everyday",
    title: "Get a driver's licence",
    office: "California Department of Motor Vehicles (DMV)",
    body: "Anyone who lives in California and passes the tests can get a licence. If you cannot show lawful presence in the US, ask for an AB 60 licence. An AB 60 licence is not a REAL ID.",
    bring: [
      "Proof of who you are",
      "Proof that you live in California",
      "Your Social Security number, if you have or can get one",
    ],
    steps: [
      "Apply online.",
      "Take the knowledge test. It is offered in more than 40 languages.",
      "Bring your papers to the DMV. You get a permit to learn.",
      "Take the driving test. The card comes by mail.",
      "Ages 15 to 17 and a half also need driver education.",
    ],
    fee: "$46 for a car licence. A new test drive costs $9.",
    source: `${DMV}/driver-licenses-identification-cards/assembly-bill-ab-60-driver-licenses/`,
    links: [
      to(
        "AB 60 licence",
        `${DMV}/driver-licenses-identification-cards/assembly-bill-ab-60-driver-licenses/`,
      ),
      to(
        "How to get a licence",
        `${DMV}/handbook/california-driver-handbook/getting-an-instruction-permit-and-drivers-license/`,
      ),
    ],
  }),
  dealing({
    id: "ca-car",
    topic: "everyday",
    title: "Register a car",
    office: "California Department of Motor Vehicles (DMV)",
    body: "A car from another state must be registered within 20 days of your moving to California or starting a job there. A car bought from a person must be put in your name within 10 days. You need insurance to drive.",
    bring: [
      "Form REG 343, signed by all owners",
      "The last title from the other state, or the signed title",
      "A smog certificate (most vehicles)",
      "Proof of the car's number (VIN check)",
    ],
    steps: ["Collect the papers.", "Go to the DMV or send them by mail.", "Pay the fees."],
    fee: "It depends on the car's value and the county. Use the DMV fee calculator. Being late costs more.",
    source: `${DMV}/file/how-to-register-an-out-of-state-vehicle-htvr9/`,
  }),
  dealing({
    id: "ca-record",
    topic: "everyday",
    title: "See your California criminal record",
    office: "California Department of Justice",
    body: "You can ask to see your own record. This copy cannot be used for a visa or immigration.",
    bring: ["Form BCIA 8016RR, marked Record Review"],
    steps: ["Fill in the form.", "Have your fingerprints taken at a Live Scan site."],
    fee: "$25 to the state (can be waived), plus the Live Scan site's own fee.",
    source: "https://oag.ca.gov/fingerprints/record-review",
  }),
  dealing({
    id: "ca-unemployment",
    topic: "work",
    title: "Get unemployment pay",
    office: "California Employment Development Department (EDD)",
    body: "If you lost your job or hours through no fault of your own, you may get $40 to $450 a week. If you quit or were fired, you may still apply.",
    who: "You need a Social Security number, permission to work, enough earlier pay, and to be able and ready to work.",
    steps: [
      "Apply online, by phone (800-300-5616), mail or fax.",
      "Every two weeks, send in the form that says you still qualify.",
      "Register on CalJOBS within 21 days of the notice, and keep a list of your job search.",
    ],
    fee: "No fee. The first week is not paid.",
    source: `${EDD}/unemployment/eligibility/`,
    links: [
      to("Unemployment", `${EDD}/unemployment/`),
      to("Phone numbers in other languages", `${EDD}/about_edd/contact_edd/`),
    ],
  }),
  dealing({
    id: "ca-wage-claim",
    topic: "work",
    title: "Claim pay you are owed",
    office: "California Labor Commissioner",
    body: "Workers can claim unpaid pay, whatever their immigration status. There are time limits: 3 years for minimum wage and overtime.",
    bring: ["Pay stubs", "Your hours", "The employer's name and address"],
    steps: [
      "File online, by email, mail or in person. In San Francisco: 455 Golden Gate Ave, 9th floor, 415-703-5300.",
      "There is a meeting to try to settle.",
      "If it is not settled, there is a hearing.",
    ],
    source: `${DIR}/dlse/howtofilewageclaim.htm`,
    links: [
      to("How to file", `${DIR}/dlse/howtofilewageclaim.htm`),
      to("Offices", `${DIR}/dlse/DistrictOffices.htm`),
    ],
  }),
  dealing({
    id: "ca-deposit",
    topic: "home",
    title: "Get your rent deposit back",
    office: "California courts",
    body: "After you move out, the landlord has 21 days to give back the deposit, with a list of anything taken off.",
    steps: [
      "Give the landlord your new address.",
      "Wait up to 21 days.",
      "If money is missing, read the court's guide on what you can do.",
    ],
    source: "https://selfhelp.courts.ca.gov/guide-security-deposits-california",
  }),
  dealing({
    id: "ca-contractor",
    topic: "home",
    title: "Find a licensed builder or repairer",
    office: "Contractors State License Board (CSLB)",
    body: "A licence is needed for work that needs a building permit, uses workers, or costs $1,000 or more in labour and materials. You can check a licence for free.",
    steps: [
      "Choose the kind of licence the job needs.",
      "Check the licence online or call 800-321-2752, day and night.",
      "Sign a written contract and pay only as the work is done.",
    ],
    source: `${CSLB}/Consumers/Hire_A_Contractor/What_Kind_Of_Contractor.aspx`,
    links: [
      to("Kinds of contractor", `${CSLB}/Consumers/Hire_A_Contractor/What_Kind_Of_Contractor.aspx`),
      to("Contact the board", `${CSLB}/About_Us/Contact_CSLB.aspx`),
    ],
  }),
];
