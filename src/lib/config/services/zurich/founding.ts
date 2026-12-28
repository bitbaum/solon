/**
 * Starting a business in Zürich, as one plan (../life-event.ts): every form a
 * person or a company can own, the trades that need a permit, and what is
 * different for who has a job, is out of work, is under 18 or lives abroad.
 * Pages and law read on 2026-12-28.
 */
import {
  AG,
  ALONE,
  BY_FIRM,
  CHOICE_TITLE,
  CLUB,
  COMPANIES,
  COMPANY,
  COMPANY_FORM,
  foundingAsk,
  NOTHING,
  OWNERS,
  PARTNERS,
  PASSPORT,
  RISK,
  ROOMS,
  SHIELD,
  SMALL,
  SOLE,
  SOLE_FORM,
  TOGETHER,
} from "../founding";
import type { LifeEvent, OtherWay, PlanFact, PlanQuestion } from "../life-event";
import { FREE, OTHER } from "../moving";
import { link, t } from "../process";
import { CANTON } from "./processes/shape";

const OR = "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de#art_";
const REGISTER = `${CANTON}/wirtschaft-arbeit/handelsregister`;
const TRADES = `${CANTON}/wirtschaft-arbeit/gewerbe-betriebsbewilligungen`;
const OWNERS_LAW = "https://www.fedlex.admin.ch/eli/cc/2026/323/de#art_";
const NOTARIES = "https://www.notariate-zh.ch/de";
const BUSINESSES = [SOLE, PARTNERS, ...COMPANIES];
const EASYGOV = "https://www.easygov.swiss/";

/** What they will do, as far as it changes what they need. */
const TRADE: PlanQuestion = {
  id: "what",
  ask: t("What will you do?", "Was werden Sie tun?"),
  options: [
    {
      id: "desk",
      label: t("Office work, advice, software, design", "Büro, Beratung, Software, Gestaltung"),
      means: "also teaching, art, writing, photography, cleaning, trade between firms",
    },
    {
      id: "shop",
      label: t("A shop, also online", "Ein Laden, auch online"),
      means: "selling goods, not food for eating on the spot",
    },
    {
      id: "food",
      label: t("Food or drink", "Essen oder Getränke"),
      means: "café, bar, restaurant, catering, bakery, takeaway",
    },
    {
      id: "market",
      label: t("Market stall or food truck", "Marktstand oder Foodtruck"),
      means: "selling from a stall, a van or door to door",
    },
    {
      id: "build",
      label: t("Building, repairs, electrical work", "Bau, Reparaturen, Elektroarbeiten"),
      means: "trades such as painter, plumber, electrician, gardener, garage",
    },
    {
      id: "beauty",
      label: t("Hair, beauty, massage", "Haare, Kosmetik, Massage"),
      means: "hairdresser, nails, cosmetics, massage, yoga, fitness",
    },
    {
      id: "health",
      label: t("Treating or nursing people", "Menschen behandeln oder pflegen"),
      means: "doctor, physiotherapy, psychotherapy, nursing, midwife, dentist, pharmacy",
    },
    {
      id: "children",
      label: t("Looking after children", "Kinder betreuen"),
      means: "nursery, childminding, a private school",
    },
    {
      id: "driving",
      label: t("Driving people", "Personen fahren"),
      means: "taxi, limousine, shuttle",
    },
    {
      id: "strict",
      label: t(
        "Security, lending out staff, managing money",
        "Sicherheit, Personalverleih, Geldgeschäfte",
      ),
      means: "security guards, job placement, temporary staff, credit, asset management, insurance",
    },
    {
      id: "cause",
      label: t("A club or a good cause, no profit", "Ein Verein oder guter Zweck, ohne Gewinn"),
      means: "a non-profit project, a sports or cultural club",
    },
    { id: "else", label: t("Something else", "Etwas anderes") },
  ],
};
const PAYING = TRADE.options.map((o) => o.id).filter((id) => id !== "cause");
const MONEY: PlanQuestion = {
  id: "money",
  ask: t("Can you put in CHF 20,000?", "Können Sie Fr. 20'000 einbringen?"),
  hint: t(
    "It stays the company's money. After the founding, it may spend it.",
    "Es bleibt das Geld der Firma. Nach der Gründung darf sie es ausgeben.",
  ),
  if: { risk: [SHIELD], what: PAYING },
  options: [
    { id: "cash", label: t("Yes, in money", "Ja, in Geld") },
    {
      id: "things",
      label: t("Yes, but in things", "Ja, aber in Sachen"),
      means: "machines, a car, stock, a website or an existing business instead of money",
    },
    {
      id: "investors",
      label: t(
        "Yes, CHF 50,000 or more, and I want investors",
        "Ja, Fr. 50'000 oder mehr, und ich will Investoren",
      ),
      means: "they want shares that are easy to sell, or investors, or an AG",
    },
    { id: "no", label: t("No", "Nein") },
  ],
};
const NOW: PlanQuestion = {
  id: "now",
  ask: t("What is true today?", "Was trifft heute zu?"),
  several: true,
  if: { what: PAYING },
  options: [
    { id: "job", label: t("I have a job and keep it", "Ich habe eine Stelle und behalte sie") },
    { id: "rav", label: t("I am out of work", "Ich bin arbeitslos"), means: "with the RAV" },
    {
      id: "running",
      label: t("The business exists already", "Das Geschäft gibt es schon"),
      means: "they already run it as a sole business and want to turn it into a company",
    },
    { id: "young", label: t("I am under 18", "Ich bin unter 18") },
    NOTHING,
  ],
};
const SIGNER: PlanQuestion = {
  id: "live",
  ask: t(
    "Does one of you who will sign live in Switzerland?",
    "Wohnt jemand, der unterschreiben wird, in der Schweiz?",
  ),
  hint: t("The law asks for one such person.", "Das Gesetz verlangt eine solche Person."),
  if: { form: COMPANIES },
  options: [
    { id: "yes", label: t("Yes", "Ja") },
    { id: "abroad", label: t("No", "Nein"), means: "all of them live abroad" },
  ],
};
const PARTS: PlanQuestion = {
  id: "with",
  ask: t("What belongs to it?", "Was gehört dazu?"),
  several: true,
  if: { what: PAYING },
  options: [
    {
      id: "sales",
      label: t("Sales of CHF 100,000 a year or more", "Umsatz ab Fr. 100'000 im Jahr"),
      means: "they expect a turnover of 100,000 francs a year or more",
    },
    { id: "staff", label: t("Employees", "Angestellte") },
    { id: "alcohol", label: t("Selling alcohol", "Verkauf von Alkohol") },
    ROOMS,
    {
      id: "land",
      label: t("Buying and selling land or houses", "Handel mit Land oder Häusern"),
    },
    NOTHING,
  ],
};

const FACTS: readonly PlanFact[] = [
  {
    label: t("What it costs", "Was es kostet"),
    of: [
      {
        if: { form: [SOLE] },
        text: t(
          "Nothing. CHF 80 if you enter the register.",
          "Nichts. Fr. 80, wenn Sie sich ins Register eintragen.",
        ),
      },
      {
        if: { form: [PARTNERS] },
        text: t(
          "The register's fee, on its invoice, and about CHF 20 for each certified signature. No capital.",
          "Die Gebühr des Handelsregisters, auf Rechnung, und etwa Fr. 20 pro beglaubigte Unterschrift. Kein Kapital.",
        ),
      },
      {
        if: { form: [COMPANY] },
        text: t(
          "The notary, the bank's account and CHF 420 for the register. Ask two notaries for their price. The CHF 20,000 is not a cost: it stays in the company.",
          "Das Notariat, das Konto der Bank und Fr. 420 fürs Register. Zwei Notariate nach dem Preis fragen. Die Fr. 20'000 sind keine Kosten: Sie bleiben in der Firma.",
        ),
      },
      {
        if: { form: [AG] },
        text: t(
          "The notary, the bank's account and CHF 420 for the register. The capital is CHF 100,000 or more, of which at least CHF 50,000 is paid in.",
          "Das Notariat, das Konto der Bank und Fr. 420 fürs Register. Das Kapital beträgt mindestens Fr. 100'000, davon sind mindestens Fr. 50'000 einbezahlt.",
        ),
      },
      { if: { form: [CLUB] }, text: t("Nothing.", "Nichts.") },
    ],
  },
  {
    label: t("How long it takes", "Wie lange es dauert"),
    of: [
      {
        if: { form: [SOLE] },
        text: t("It exists the day you start working.", "Sie besteht ab dem ersten Arbeitstag."),
      },
      {
        if: { form: [PARTNERS] },
        text: t(
          "It exists the day you start together; the entry takes about two weeks.",
          "Sie besteht, sobald Sie gemeinsam anfangen; der Eintrag dauert rund zwei Wochen.",
        ),
      },
      {
        if: { form: COMPANIES },
        text: t(
          "About six weeks: bank, notary, register. It exists once it is in the register.",
          "Etwa sechs Wochen: Bank, Notariat, Register. Sie besteht mit dem Eintrag.",
        ),
      },
      {
        if: { form: [CLUB] },
        text: t("One meeting.", "Eine Versammlung."),
      },
    ],
  },
  {
    label: t("Permit for the work", "Bewilligung für die Arbeit"),
    of: [
      {
        if: { what: ["desk", "shop", "beauty"] },
        text: t("None. You may simply start.", "Keine. Sie dürfen einfach anfangen."),
      },
      {
        if: { what: ["build"] },
        text: t(
          "None for most of it. Electrical work needs one.",
          "Meist keine. Für Elektroarbeiten braucht es eine.",
        ),
      },
      {
        if: { what: ["food", "market", "health", "children", "driving", "strict"] },
        text: t(
          "Yes. Your steps say which, and where to get it.",
          "Ja. Ihre Schritte sagen, welche und wo.",
        ),
      },
      { if: { what: ["cause"] }, text: t("None.", "Keine.") },
      {
        if: { what: ["else"] },
        text: t(
          "Most work needs none. Your steps show how to check.",
          "Die meisten Tätigkeiten brauchen keine. Ihre Schritte zeigen, wie Sie es prüfen.",
        ),
      },
    ],
  },
];

const WAYS: readonly OtherWay[] = [
  {
    name: t("Here", "Hier"),
    cost: t("Free", "Gratis"),
    text: t(
      "Tells you which form fits and why, which permit your work needs, and writes the papers. Names and addresses stay on your device. You sign and send yourself.",
      "Sagt Ihnen, welche Form passt und warum, welche Bewilligung Ihre Arbeit braucht, und schreibt die Papiere. Namen und Adressen bleiben auf Ihrem Gerät. Unterschreiben und einreichen müssen Sie selbst.",
    ),
  },
  {
    name: t("EasyGov, the federal site", "EasyGov, die Seite des Bundes"),
    cost: t("Free", "Gratis"),
    text: t(
      "Better if you know your form and have a login: it files a sole business or a partnership with the register directly. For a GmbH or an AG it prepares the notary's order, as we do.",
      "Besser, wenn Sie Ihre Form kennen und ein Login haben: Es meldet Einzelfirma und Kollektivgesellschaft direkt beim Register an. Für GmbH und AG bereitet es den Auftrag ans Notariat vor, wie wir.",
    ),
    link: link("EasyGov", "EasyGov", EASYGOV),
  },
  {
    name: t("Paid founding services", "Bezahlte Gründungsdienste"),
    cost: t("From CHF 290 for a GmbH", "Ab Fr. 290 für eine GmbH"),
    text: t(
      "Better if you want a person to talk to: advice and the notary can be included. The register's fee, certified signatures and often the bank come on top. Some are cheap because a partner bank or insurer pays them.",
      "Besser, wenn Sie mit jemandem reden wollen: Beratung und Notariat können dabei sein. Registergebühr, Beglaubigungen und oft die Bank kommen dazu. Manche sind günstig, weil eine Partnerbank oder Versicherung sie bezahlt.",
    ),
    link: link(
      "Example: prices of Fasoon",
      "Beispiel: Preise von Fasoon",
      "https://www.fasoon.ch/preise",
    ),
  },
  {
    name: t("The same in Britain", "Dasselbe in Grossbritannien"),
    cost: t("GBP 100", "100 Pfund"),
    text: t(
      "Online, usually within 24 hours, with ready-made articles and no notary. No capital is asked for. It could be so here: the law would have to change.",
      "Online, meist innert 24 Stunden, mit fertigen Statuten und ohne Notariat. Kapital wird keines verlangt. So könnte es auch hier sein: Dafür müsste das Gesetz geändert werden.",
    ),
    link: link(
      "Registering a company in Britain",
      "Firmengründung in Grossbritannien",
      "https://www.gov.uk/limited-company-formation/register-your-company",
    ),
  },
];

/** What a notary needs to know of a founding that is not a plain one: sent as it stands. */
const toNotary = (subject: string, text: string) => ({
  subject,
  text: `${text}\n\nBitte schreiben Sie mir, welche Unterlagen Sie brauchen, was es kostet und welche Termine Sie im Moment haben.`,
});

export const FOUNDING: LifeEvent = {
  id: "starting-a-business",
  title: t("Starting a business", "Eine Firma gründen"),
  lead: t(
    "A few short questions, one tap each. Then you know what fits you, what it costs and what to do first. The papers are written for you.",
    "Ein paar kurze Fragen, je ein Tipp. Dann wissen Sie, was zu Ihnen passt, was es kostet und was zuerst kommt. Die Papiere werden für Sie geschrieben.",
  ),
  answers: ["gmbh", "sole-business"],
  beside: ["restaurant"],
  facts: FACTS,
  ways: WAYS,
  plan: foundingAsk({
    example: t(
      "Example: I want to open a software company with a friend on 1 March",
      "Beispiel: Ich will am 1. März mit einer Freundin eine Softwarefirma gründen",
    ),
    questions: [
      TRADE,
      { ...OWNERS, if: { what: PAYING } },
      { ...RISK, if: { alone: [ALONE, TOGETHER], what: PAYING } },
      MONEY,
      NOW,
      {
        ...PASSPORT({
          own: t("Swiss", "Schweiz"),
          free: t("EU or EFTA", "EU oder EFTA"),
          means: {
            own: "Swiss citizens only",
            free: "citizens of an EU country, Norway, Iceland or Liechtenstein",
          },
        }),
        if: { what: PAYING },
      },
      SIGNER,
      PARTS,
    ],
    choice: {
      id: "form",
      title: CHOICE_TITLE,
      options: [
        SOLE_FORM,
        {
          id: PARTNERS,
          label: t("A partnership (Kollektivgesellschaft)", "Kollektivgesellschaft"),
          gist: t(
            "Two or more people, no capital, no notary. Each is liable for all debts.",
            "Zwei oder mehr Personen, kein Kapital, kein Notariat. Jede haftet für alle Schulden.",
          ),
          means: "a general partnership of people, Kollektivgesellschaft, KlG",
        },
        COMPANY_FORM,
        {
          id: AG,
          label: t("A company with shares (AG)", "Aktiengesellschaft (AG)"),
          gist: t(
            "Like a GmbH, with more capital. Shares change hands easily, and owners are not named in the register.",
            "Wie eine GmbH, mit mehr Kapital. Aktien wechseln leicht die Hand, und die Eigentümer stehen nicht im Register.",
          ),
          means: "a stock corporation, Aktiengesellschaft, AG, SA",
        },
        {
          id: CLUB,
          label: t("An association (Verein)", "Verein"),
          gist: t(
            "For a purpose that is not profit. Written statutes are enough.",
            "Für einen Zweck ohne Gewinn. Schriftliche Statuten genügen.",
          ),
          means: "an association, a club, Verein",
        },
      ],
      rules: [
        {
          option: CLUB,
          if: { what: ["cause"] },
          why: t(
            "You do not want a profit. An association costs nothing, needs no notary, and its members are not liable for its debts.",
            "Sie wollen keinen Gewinn. Ein Verein kostet nichts, braucht kein Notariat, und die Mitglieder haften nicht für seine Schulden.",
          ),
        },
        {
          option: AG,
          if: { money: ["investors"] },
          why: t(
            "Investors are used to it: shares are easy to sell, and only the company is liable.",
            "Investoren kennen sie: Aktien lassen sich leicht verkaufen, und nur die Firma haftet.",
          ),
        },
        {
          option: COMPANY,
          if: { alone: [BY_FIRM] },
          why: t(
            "A company may own a GmbH, wholly or in part. It cannot own a sole business or join a partnership.",
            "Eine Firma darf eine GmbH ganz oder teilweise besitzen. Eine Einzelfirma oder eine Kollektivgesellschaft geht nicht.",
          ),
        },
        {
          option: COMPANY,
          if: { money: ["cash", "things"] },
          why: t(
            "Your own money stays safe: only the company is liable. You have the capital it needs.",
            "Ihr privates Geld bleibt geschützt: Nur die Firma haftet. Das nötige Kapital haben Sie.",
          ),
        },
        {
          option: SOLE,
          if: { alone: [ALONE], money: ["no"] },
          why: t(
            "A GmbH needs CHF 20,000. Start alone, insure the big risks, and turn it into a GmbH once the money is there.",
            "Eine GmbH braucht Fr. 20'000. Fangen Sie allein an, versichern Sie die grossen Risiken und wechseln Sie zur GmbH, sobald das Geld da ist.",
          ),
        },
        {
          option: PARTNERS,
          if: { alone: [TOGETHER], money: ["no"] },
          why: t(
            "A GmbH needs CHF 20,000. Together you can start without it, but each of you is liable for all debts. Insure the big risks, and choose each other well.",
            "Eine GmbH braucht Fr. 20'000. Zusammen können Sie ohne anfangen, aber jede Person haftet für alle Schulden. Versichern Sie die grossen Risiken und wählen Sie einander gut aus.",
          ),
        },
        {
          option: SOLE,
          if: { alone: [ALONE], risk: [SMALL] },
          why: t(
            "You are alone and risk little. This is the simplest way: no capital, no notary, and you can start today.",
            "Sie sind allein und riskieren wenig. Das ist der einfachste Weg: kein Kapital, kein Notariat, und Sie können heute anfangen.",
          ),
        },
        {
          option: PARTNERS,
          if: { alone: [TOGETHER], risk: [SMALL] },
          why: t(
            "You are several and risk little. No capital and no notary, but each of you is liable for all debts.",
            "Sie sind mehrere und riskieren wenig. Kein Kapital, kein Notariat, aber jede Person haftet für alle Schulden.",
          ),
        },
        {
          option: COMPANY,
          if: { risk: [SHIELD] },
          why: t(
            "Your own money stays safe: only the company is liable. It needs CHF 20,000 of capital.",
            "Ihr privates Geld bleibt geschützt: Nur die Firma haftet. Sie braucht Fr. 20'000 Kapital.",
          ),
        },
        {
          option: SOLE,
          if: { alone: [ALONE] },
          why: t(
            "Alone, this is the simplest way to begin. You can turn it into a GmbH later.",
            "Allein ist das der einfachste Anfang. Später können Sie zur GmbH wechseln.",
          ),
        },
        {
          option: PARTNERS,
          if: { alone: [TOGETHER] },
          why: t(
            "Together, this is the simplest way to begin, but each of you is liable for all debts. You can turn it into a GmbH later.",
            "Zusammen ist das der einfachste Anfang, aber jede Person haftet für alle Schulden. Später können Sie zur GmbH wechseln.",
          ),
        },
        {
          option: SOLE,
          if: {},
          why: t(
            "You are still unsure. Begin with the simplest way: it costs nothing, and you can change to another form later.",
            "Sie sind noch unsicher. Fangen Sie mit dem einfachsten Weg an: Er kostet nichts, und Sie können später die Form wechseln.",
          ),
        },
      ],
    },
  }),
  steps: [
    {
      id: "permit",
      process: "sole-business",
      title: t("Check what your permit allows", "Prüfen, was Ihr Ausweis erlaubt"),
      when: t("First of all", "Zuallererst"),
      note: t(
        "Whether you may work for yourself depends on your permit. Choose yours on this page and you see the answer.",
        "Ob Sie selbständig arbeiten dürfen, hängt von Ihrem Ausweis ab. Wählen Sie ihn auf dieser Seite, dann sehen Sie die Antwort.",
      ),
      if: { who: [FREE, OTHER], form: BUSINESSES },
      due: { by: { days: -60 } },
      links: [
        link(
          "Questions on work and permits (SEM)",
          "Fragen zu Arbeit und Bewilligung (SEM)",
          "https://www.sem.admin.ch/de/faq-arbeit",
        ),
      ],
    },
    {
      id: "young",
      title: t("Have your parents agree in writing", "Ihre Eltern schriftlich zustimmen lassen"),
      when: t("First of all", "Zuallererst"),
      note: t(
        "Under 18 you may only bind yourself with the consent of a parent or guardian. Banks and notaries ask for it.",
        "Unter 18 dürfen Sie sich nur mit Zustimmung der Eltern oder der gesetzlichen Vertretung verpflichten. Bank und Notariat verlangen sie.",
      ),
      if: { now: ["young"] },
      due: { by: { days: -60 } },
      links: [
        link(
          "Art. 19 of the Civil Code",
          "Art. 19 ZGB",
          "https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de#art_19",
        ),
      ],
    },
    {
      id: "rav",
      title: t("Talk to the RAV before you start", "Vor dem Start mit dem RAV reden"),
      when: t("Before you begin anything", "Bevor Sie irgendetwas anfangen"),
      note: t(
        "While you plan, you can get up to 90 daily allowances without looking for work, if you are 20 or older, lost your job through no fault of your own and have a first outline of your idea. Ask before you start: afterwards it is too late.",
        "Während der Planung können Sie bis zu 90 Taggelder erhalten, ohne Stellen zu suchen, wenn Sie mindestens 20 sind, unverschuldet arbeitslos wurden und eine Skizze Ihrer Idee haben. Vor dem Start fragen: Danach ist es zu spät.",
      ),
      if: { now: ["rav"] },
      due: { by: { days: -120 } },
      links: [
        link(
          "Art. 71a and 71b AVIG",
          "Art. 71a und 71b AVIG",
          "https://www.fedlex.admin.ch/eli/cc/1982/2184_2184_2184/de#art_71_a",
        ),
      ],
    },
    {
      id: "job",
      title: t("Read your work contract", "Ihren Arbeitsvertrag lesen"),
      when: t("Before you tell customers", "Bevor Sie Kunden werben"),
      note: t(
        "You may have a business beside your job, but not one that competes with your employer. Some contracts ask you to get their consent first.",
        "Sie dürfen neben der Stelle ein Geschäft haben, aber keines, das den Arbeitgeber konkurrenziert. Manche Verträge verlangen, dass Sie vorher fragen.",
      ),
      if: { now: ["job"] },
      due: { by: { days: -45 } },
      links: [link("Art. 321a OR", "Art. 321a OR", `${OR}321_a`)],
    },
    {
      id: "signer",
      title: t(
        "Find somebody in Switzerland who may sign",
        "Eine Person in der Schweiz finden, die zeichnen darf",
      ),
      when: t("First of all", "Zuallererst"),
      note: t(
        "One manager or director who may sign for the company must live in Switzerland and have access to the list of owners. It can be a friend, an employee or a trustee who offers this for a yearly fee. Choose well: this person can bind the company.",
        "Eine Person aus Geschäftsführung, Verwaltungsrat oder Direktion, die für die Firma zeichnen darf, muss in der Schweiz wohnen und Zugang zum Verzeichnis der Eigentümer haben. Das kann eine Freundin, ein Angestellter oder ein Treuhandbüro gegen Jahresgebühr sein. Gut auswählen: Diese Person kann die Firma verpflichten.",
      ),
      if: { form: COMPANIES, live: ["abroad"] },
      due: { by: { days: -60 } },
      links: [
        link("Art. 814 OR", "Art. 814 OR", `${OR}814`),
        link("AG: Art. 718 OR", "AG: Art. 718 OR", `${OR}718`),
      ],
    },
    {
      id: "things",
      title: t("Send your list to a notary", "Ihre Liste einem Notariat schicken"),
      when: t("About eight weeks before", "Etwa acht Wochen vorher"),
      note: t(
        "Things can be the capital, but the law wants proof of what they are worth: a contract, a report by the founders and the confirmation of a licensed auditor. A notary writes this with you. The message is ready; add your list. Quicker: pay in money and let the company buy the things afterwards, at a fair price; ask the notary about that too.",
        "Sachen können das Kapital sein, aber das Gesetz verlangt einen Beleg für ihren Wert: einen Vertrag, einen Bericht der Gründer und die Bestätigung eines zugelassenen Revisors. Ein Notariat schreibt das mit Ihnen. Die Nachricht ist bereit; ergänzen Sie Ihre Liste. Schneller geht es mit Geld: Die Firma kauft die Sachen danach zum fairen Preis; fragen Sie das Notariat auch danach.",
      ),
      if: { form: COMPANIES, money: ["things"] },
      due: { by: { days: -56 } },
      bring: [
        t(
          "A list of the things with their value today",
          "Eine Liste der Sachen mit ihrem heutigen Wert",
        ),
        t("Receipts or valuations", "Quittungen oder Schätzungen"),
      ],
      links: [
        link("Find a notary", "Notariat finden", NOTARIES),
        link("Art. 634 OR", "Art. 634 OR", `${OR}634`),
        link(
          "Confirmed by an auditor: Art. 635a OR",
          "Bestätigt durch Revisor: Art. 635a OR",
          `${OR}635_a`,
        ),
      ],
      letter: toNotary(
        "Gründung mit Sacheinlage",
        "Ich möchte auf den {day} eine Firma gründen und das Kapital ganz oder teilweise in Sachen einbringen:\n\n– … (Gegenstand, heutiger Wert)\n– … (Gegenstand, heutiger Wert)\n\nIch bitte um den Entwurf des Sacheinlagevertrags, der Statuten und der Urkunde und um Rat, ob eine Gründung mit Geld und ein späterer Kauf der Sachen durch die Firma einfacher wäre.",
      ),
    },
    {
      id: "running",
      title: t("Bring your running business in", "Ihr laufendes Geschäft einbringen"),
      when: t("About eight weeks before", "Etwa acht Wochen vorher"),
      note: t(
        "Two ways. Found the company with money and move over: customers, contracts and things one by one. Or transfer the whole business at once with a contract the notary and the register handle; for that the sole business must be in the register. Ask a trustee about the tax before you choose.",
        "Zwei Wege. Die Firma mit Geld gründen und umziehen: Kunden, Verträge und Sachen einzeln. Oder das ganze Geschäft mit einem Vertrag auf einmal übertragen; dafür muss die Einzelfirma im Handelsregister stehen. Vor der Wahl ein Treuhandbüro nach den Steuern fragen.",
      ),
      if: { form: COMPANIES, now: ["running"] },
      due: { by: { days: -56 } },
      links: [
        link(
          "The register's page on a GmbH",
          "Seite des Registers zur GmbH",
          `${REGISTER}/gmbh.html`,
        ),
      ],
      letter: toNotary(
        "Einzelfirma in eine GmbH oder AG überführen",
        "Ich führe ein Einzelunternehmen und möchte es auf den {day} in eine GmbH oder AG überführen.\n\nIm Handelsregister eingetragen: …\nJahresumsatz: …\nWas übergehen soll (Verträge, Sachen, Schulden): …\n\nWelcher Weg passt besser: eine Gründung mit Geld oder eine Übertragung des ganzen Geschäfts?",
      ),
    },
    {
      id: "firm-papers",
      title: t("Get the papers of the company that owns it", "Papiere der beteiligten Firma holen"),
      when: t("About six weeks before", "Etwa sechs Wochen vorher"),
      note: t(
        "The company that puts in money founds yours like a person does. Its board decides it, and somebody who may sign for it comes to the notary. A foreign company needs an extract of its register, often with a certified translation.",
        "Die Firma, die Geld einbringt, gründet wie eine Person mit. Ihre Leitung beschliesst es, und jemand mit Unterschrift kommt ins Notariat. Eine ausländische Firma braucht einen Auszug ihres Registers, oft mit beglaubigter Übersetzung.",
      ),
      if: { form: COMPANIES, alone: [BY_FIRM] },
      due: { by: { days: -42 } },
      bring: [
        t("Its register extract, a recent one", "Ein aktueller Registerauszug"),
        t("The decision to take part", "Der Beschluss, sich zu beteiligen"),
        t(
          "A power of attorney, if somebody else signs",
          "Eine Vollmacht, falls jemand anderes unterschreibt",
        ),
      ],
      links: [link("Allowed: Art. 772 OR", "Erlaubt: Art. 772 OR", `${OR}772`)],
    },
    {
      id: "papers",
      papers: "company",
      title: t("Check the name and make your papers", "Namen prüfen und Papiere erstellen"),
      when: t("About six weeks before", "Etwa sechs Wochen vorher"),
      note: t(
        "A few questions, about ten minutes. You get the articles, the order to the notary, the registration and the report on the owners.",
        "Ein paar Fragen, etwa zehn Minuten. Sie erhalten die Statuten, den Auftrag ans Notariat, die Anmeldung und die Meldung der Eigentümer.",
      ),
      if: { form: [COMPANY], money: ["cash", "investors", "no"] },
      due: { by: { days: -42 } },
    },
    {
      id: "papers-ag",
      papers: "ag",
      title: t("Check the name and make your papers", "Namen prüfen und Papiere erstellen"),
      when: t("About six weeks before", "Etwa sechs Wochen vorher"),
      note: t(
        "A few questions, about ten minutes. You get the articles, the order to the notary, the board's minutes, the registration and the report on the owners.",
        "Ein paar Fragen, etwa zehn Minuten. Sie erhalten die Statuten, den Auftrag ans Notariat, das Protokoll des Verwaltungsrats, die Anmeldung und die Meldung der Eigentümer.",
      ),
      if: { form: [AG], money: ["cash", "investors", "no"] },
      due: { by: { days: -42 } },
    },
    {
      id: "bank",
      title: t("Pay in the capital", "Das Kapital einzahlen"),
      when: t("About four weeks before", "Etwa vier Wochen vorher"),
      note: t(
        "Ask a bank for a capital deposit account (Kapitaleinzahlungskonto) and pay in the capital: all of it for a GmbH, at least CHF 50,000 for an AG. It is blocked until the company is in the register; after that the company may spend it. Ask for the bank's certificate and what the account costs.",
        "Bei einer Bank ein Kapitaleinzahlungskonto verlangen und das Kapital einzahlen: bei der GmbH alles, bei der AG mindestens Fr. 50'000. Es ist gesperrt, bis die Firma im Register steht; danach darf sie es ausgeben. Die Bescheinigung der Bank verlangen und nach den Kosten fragen.",
      ),
      if: { form: COMPANIES, money: ["cash", "investors", "no"] },
      due: { by: { days: -28 } },
      bring: [
        t("Your draft articles", "Ihr Entwurf der Statuten"),
        t("Pass, ID or residence permit of each founder", "Pass, ID oder Ausweis aller Gründer"),
      ],
      links: [
        link("At least CHF 20,000: Art. 773 OR", "Mindestens Fr. 20'000: Art. 773 OR", `${OR}773`),
        link("Paid in full: Art. 777c OR", "Voll einbezahlt: Art. 777c OR", `${OR}777_c`),
        link("For an AG: Art. 632 OR", "Für die AG: Art. 632 OR", `${OR}632`),
      ],
    },
    {
      id: "notary",
      title: t("Sign at the notary", "Beim Notariat unterschreiben"),
      when: t("About three weeks before", "Etwa drei Wochen vorher"),
      note: t(
        "Send any notary in the canton your order and the draft articles by email, and ask for a date and the fee. At the appointment, have the signatures on the registration certified too: usually CHF 20 for each person. The notary may ask you to change something in the articles.",
        "Einem Notariat im Kanton den Auftrag und den Entwurf der Statuten mailen und nach Termin und Gebühr fragen. Am Termin auch die Unterschriften auf der Anmeldung beglaubigen lassen: in der Regel Fr. 20 pro Person. Vielleicht verlangt das Notariat eine Änderung an den Statuten.",
      ),
      if: { form: COMPANIES },
      due: { by: { days: -21 } },
      bring: [
        t("The order to the notary and the articles", "Der Auftrag und die Statuten"),
        t("The bank's certificate", "Die Bescheinigung der Bank"),
        t("The registration, not yet signed", "Die Anmeldung, noch nicht unterschrieben"),
        t("Pass, ID or residence permit", "Pass, ID oder Ausländerausweis"),
      ],
      links: [
        link("Find a notary", "Notariat finden", NOTARIES),
        link(
          "How a founding runs there",
          "So läuft eine Gründung dort ab",
          `${NOTARIES}/notariat/gesellschaftsrecht/gmbh/gruendung-einer-gmbh`,
        ),
      ],
    },
    {
      id: "register",
      title: t("Send everything to the register", "Alles ans Handelsregister schicken"),
      when: t("Right after the notary", "Gleich nach dem Notariat"),
      note: t(
        "Post it, or bring it to the counter: Handelsregisteramt, Schöntalstrasse 5, Postfach, 8090 Zürich, 8 to 16.30. Zürich's notaries make no digital deed, so the original has to travel. Checking takes about a working week, then three working days until the entry shows; longer from May to July and November to January. The entry costs CHF 420. Unsure about something? The office checks drafts beforehand, usually for CHF 200 to 500.",
        "Per Post oder am Schalter: Handelsregisteramt, Schöntalstrasse 5, Postfach, 8090 Zürich, 8 bis 16.30 Uhr. Zürcher Notariate machen keine digitale Urkunde, darum muss das Original hin. Die Prüfung dauert rund eine Arbeitswoche, bis zum sichtbaren Eintrag weitere drei Arbeitstage; von Mai bis Juli und von November bis Januar länger. Der Eintrag kostet Fr. 420. Unsicher? Das Amt prüft Entwürfe vorab, in der Regel für Fr. 200 bis 500.",
      ),
      if: { form: COMPANIES },
      due: { by: { days: -18 } },
      bring: [
        t(
          "The registration, signatures certified",
          "Die Anmeldung mit beglaubigten Unterschriften",
        ),
        t("The deed (original) and the articles", "Die Urkunde im Original und die Statuten"),
        t("For an AG: the board's minutes", "Bei der AG: das Protokoll des Verwaltungsrats"),
        t("A copy of each manager's and founder's ID", "Ausweiskopie aller Einzutragenden"),
        t("The report on the owners", "Die Meldung der wirtschaftlich Berechtigten"),
        t(
          "With somebody else's address: their declaration",
          "Bei fremder Adresse: die Erklärung zum Rechtsdomizil",
        ),
      ],
      links: [
        link(
          "The register's own page",
          "Die Seite des Handelsregisters",
          `${REGISTER}/gmbh/neu-eintragen-bareinlage.html`,
        ),
        link("Have drafts checked", "Entwürfe vorprüfen lassen", `${REGISTER}/vorpruefen.html`),
      ],
    },
    {
      id: "owners",
      title: t("Report who owns the company", "Melden, wem die Firma gehört"),
      when: t("With the registration", "Mit der Anmeldung"),
      note: t(
        "Law since 1 October 2026: whoever holds 25 percent or more is reported, at the latest one month after the entry. The easiest way is to put the report made here in the same envelope. That works when each of them is named in the register: a GmbH's owners always are, an AG's only if they sit on the board. Otherwise report them on EasyGov. It is not public. Report every later change within a month.",
        "Pflicht seit dem 1. Oktober 2026: Wer 25 Prozent oder mehr hält, wird gemeldet, spätestens einen Monat nach dem Eintrag. Am einfachsten kommt die hier erstellte Meldung in den gleichen Umschlag. Das geht, wenn alle davon im Register stehen: bei der GmbH immer, bei der AG nur, wer im Verwaltungsrat sitzt. Sonst auf EasyGov melden. Die Meldung ist nicht öffentlich. Spätere Änderungen innert eines Monats melden.",
      ),
      if: { form: COMPANIES, alone: [ALONE, TOGETHER] },
      due: { by: { days: -18 } },
      links: [
        link(
          "With the register: Art. 11 TJPG",
          "Mit dem Register: Art. 11 TJPG",
          `${OWNERS_LAW}11`,
        ),
        link("One month: Art. 9 TJPG", "Ein Monat: Art. 9 TJPG", `${OWNERS_LAW}9`),
      ],
    },
    {
      id: "owners-behind",
      title: t("Report who stands behind it", "Melden, wer dahintersteht"),
      when: t("Within a month of the entry", "Innert eines Monats nach dem Eintrag"),
      note: t(
        "A company owns part of yours, so the people who count are the ones behind it: whoever holds 25 percent or more of your company through others. Report their name, date of birth, nationality and home to the federal transparency register, online on EasyGov. It is not public.",
        "Ihre Firma gehört teilweise einer anderen. Darum zählen die Menschen dahinter: wer über andere 25 Prozent oder mehr an Ihrer Firma hält. Name, Geburtsdatum, Nationalität und Wohnort dem Transparenzregister des Bundes melden, online auf EasyGov. Die Meldung ist nicht öffentlich.",
      ),
      if: { form: COMPANIES, alone: [BY_FIRM] },
      due: { by: { days: 30 } },
      links: [
        link("Report it on EasyGov", "Auf EasyGov melden", EASYGOV),
        link("Who counts: Art. 4 TJPG", "Wer zählt: Art. 4 TJPG", `${OWNERS_LAW}4`),
        link("One month: Art. 9 TJPG", "Ein Monat: Art. 9 TJPG", `${OWNERS_LAW}9`),
      ],
    },
    {
      id: "partner-papers",
      papers: "partners",
      title: t("Write your agreement and the registration", "Vertrag und Anmeldung schreiben"),
      when: t("Before you start together", "Bevor Sie gemeinsam anfangen"),
      note: t(
        "A few questions. You get a short agreement between you, on money, work and leaving, and the registration.",
        "Ein paar Fragen. Sie erhalten einen kurzen Vertrag zwischen Ihnen, über Geld, Arbeit und Ausstieg, und die Anmeldung.",
      ),
      if: { form: [PARTNERS] },
      due: { by: { days: -14 } },
      links: [link("Each is liable: Art. 568 OR", "Jede Person haftet: Art. 568 OR", `${OR}568`)],
    },
    {
      id: "register-partners",
      title: t("Enter the commercial register", "Ins Handelsregister eintragen"),
      when: t("When you start", "Wenn Sie anfangen"),
      note: t(
        "A partnership has to be entered. All of you sign the registration: at the register's counter, or with certified signatures by post. Handelsregisteramt, Schöntalstrasse 5, Postfach, 8090 Zürich, 8 to 16.30.",
        "Eine Kollektivgesellschaft muss eingetragen werden. Alle unterschreiben die Anmeldung: am Schalter des Handelsregisteramts oder mit beglaubigten Unterschriften per Post. Schöntalstrasse 5, Postfach, 8090 Zürich, 8 bis 16.30 Uhr.",
      ),
      if: { form: [PARTNERS] },
      due: { by: { days: 0 } },
      bring: [
        t("The registration", "Die Anmeldung"),
        t("Pass, ID or residence permit of each of you", "Pass, ID oder Ausweis von Ihnen allen"),
      ],
      links: [
        link(
          "The register's own page",
          "Die Seite des Handelsregisters",
          `${REGISTER}/kollektivgesellschaft/neu-eintragen.html`,
        ),
        link("All sign: Art. 556 OR", "Alle unterschreiben: Art. 556 OR", `${OR}556`),
      ],
    },
    {
      process: "association",
      when: t("At your first meeting", "An der ersten Versammlung"),
      note: t(
        "At least two of you. The page of this step writes the statutes and the minutes.",
        "Mindestens zu zweit. Die Seite dieses Schritts schreibt die Statuten und das Protokoll.",
      ),
      if: { form: [CLUB] },
      due: { by: { days: 0 } },
    },
    {
      process: "sole-business",
      title: t("Choose a name and start working", "Namen wählen und anfangen"),
      when: t("On your first day", "Am ersten Tag"),
      note: t(
        "Your business exists once you start working. Its name must carry your surname.",
        "Ihre Firma besteht, sobald Sie zu arbeiten beginnen. Der Name muss Ihren Familiennamen enthalten.",
      ),
      if: { form: [SOLE] },
      due: { by: { days: 0 } },
    },
    {
      id: "register-sole",
      papers: "sole",
      title: t("Enter the commercial register", "Ins Handelsregister eintragen"),
      when: t("From CHF 100,000 of sales a year", "Ab Fr. 100'000 Umsatz im Jahr"),
      note: t(
        "Below that you may, but need not. The registration is written here. It costs CHF 80, paid in advance on the office's invoice.",
        "Darunter dürfen Sie, müssen aber nicht. Die Anmeldung wird hier geschrieben. Sie kostet Fr. 80, im Voraus auf Rechnung des Amts.",
      ),
      if: { form: [SOLE], with: ["sales"] },
      links: [
        link(
          "The register's own page",
          "Die Seite des Handelsregisters",
          `${REGISTER}/einzelunternehmen/neu-eintragen.html`,
        ),
        link("From when: Art. 931 OR", "Ab wann: Art. 931 OR", `${OR}931`),
      ],
    },
    {
      id: "ahv",
      title: t("Register as self-employed (AHV)", "Als selbständig anmelden (AHV)"),
      when: t("When you start", "Wenn Sie anfangen"),
      note: t(
        "SVA Zürich decides whether you count as self-employed, and sets your contributions. Have your first orders, offers or invoices ready.",
        "Die SVA Zürich entscheidet, ob Sie als selbständig gelten, und legt Ihre Beiträge fest. Erste Aufträge, Offerten oder Rechnungen bereithalten.",
      ),
      if: { form: [SOLE, PARTNERS] },
      due: { by: { days: 0 } },
      links: [
        link(
          "Register with SVA Zürich",
          "Bei der SVA Zürich anmelden",
          "https://svazurich.ch/formulare/2000_ak/2800_vb/2802_vb2_ahv_anmeldung_fuer_selbstaendigerwerbende.html",
        ),
      ],
    },
    {
      id: "cover",
      title: t("Insure yourself", "Sich selbst versichern"),
      when: t(
        "Before you leave your job, or on day one",
        "Bevor Sie die Stelle aufgeben oder am ersten Tag",
      ),
      note: t(
        "Nobody insures you any more when you work for yourself. Tell your health insurer to cover accidents again, and think about lost pay in illness, liability and old age. You may take out your pension fund's money to start with; if you are married, your spouse has to agree, and the money is then missing later.",
        "Wer selbständig arbeitet, ist nicht mehr über den Betrieb versichert. Die Krankenkasse soll Unfälle wieder decken; denken Sie auch an Lohnausfall bei Krankheit, Haftpflicht und Alter. Das Geld der Pensionskasse dürfen Sie für den Start beziehen; sind Sie verheiratet, muss die andere Person zustimmen, und das Geld fehlt später.",
      ),
      if: { form: [SOLE, PARTNERS] },
      due: { by: { days: 0 } },
      links: [
        link(
          "Accidents: Art. 8 KVG",
          "Unfall: Art. 8 KVG",
          "https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de#art_8",
        ),
        link(
          "Pension money: Art. 5 FZG",
          "Pensionskasse: Art. 5 FZG",
          "https://www.fedlex.admin.ch/eli/cc/1994/2386_2386_2386/de#art_5",
        ),
      ],
    },
    {
      id: "food-control",
      title: t("Tell the food inspectors", "Der Lebensmittelkontrolle melden"),
      when: t("Before you open", "Vor der Eröffnung"),
      note: t(
        "Everybody who makes or sells food registers with the cantonal laboratory, a kitchen at home included. Meat, fish or milk that you process for other shops may need a permit as well.",
        "Wer Lebensmittel herstellt oder verkauft, meldet sich beim Kantonalen Labor, auch mit einer Küche zu Hause. Wer Fleisch, Fisch oder Milch für andere Läden verarbeitet, braucht vielleicht auch eine Bewilligung.",
      ),
      if: { what: ["food", "market"] },
      due: { by: { days: -28 } },
      links: [
        link(
          "Food: the canton's page",
          "Lebensmittel: Seite des Kantons",
          `${CANTON}/gesundheit/lebensmittel-gebrauchsgegenstaende/lebensmittel.html`,
        ),
      ],
    },
    {
      id: "travelling",
      title: t("Get the card for travelling trade", "Die Bewilligung für Reisende holen"),
      when: t("Before your first stall", "Vor dem ersten Stand"),
      note: t(
        "Selling from door to door, from a van or in the street usually needs this card. For a place at a market, ask the commune too.",
        "Wer an der Haustür, ab Wagen oder auf der Strasse verkauft, braucht meist diese Bewilligung. Für einen Platz am Markt auch die Gemeinde fragen.",
      ),
      if: { what: ["market"] },
      due: { by: { days: -28 } },
      links: [link("Travelling trade", "Reisendengewerbe", `${TRADES}/reisendengewerbe.html`)],
    },
    {
      id: "alcohol",
      title: t("Get the licence to sell alcohol", "Das Patent für Alkohol holen"),
      when: t("Before you sell the first bottle", "Vor der ersten Flasche"),
      note: t(
        "The commune where you sell gives it, for a shop as for a bar.",
        "Die Gemeinde, in der Sie verkaufen, erteilt es, für einen Laden wie für eine Bar.",
      ),
      if: { with: ["alcohol"] },
      due: { by: { days: -28 } },
      links: [
        link("Licences for food and drink", "Patente", `${TRADES}/gastwirtschaftspatent.html`),
      ],
    },
    {
      id: "electric",
      title: t("Electrical work: get your permit", "Elektroarbeiten: Bewilligung holen"),
      when: t("Before the first job", "Vor dem ersten Auftrag"),
      note: t(
        "Only for electrical installations. Painting, tiling, gardening or repairs need none.",
        "Nur für Elektroinstallationen. Malen, Plättli, Garten oder Reparaturen brauchen keine.",
      ),
      if: { what: ["build"] },
      due: { by: { days: -45 } },
      links: [
        link(
          "Which trades need a permit",
          "Welche Tätigkeiten eine Bewilligung brauchen",
          `${TRADES}.html`,
        ),
      ],
    },
    {
      id: "health-permit",
      title: t("Get your professional permit", "Berufsausübungsbewilligung holen"),
      when: t("Two to three months before", "Zwei bis drei Monate vorher"),
      note: t(
        "You may not treat anybody before you have it. Apply at the earliest three months before; it takes about six weeks. You also need a liability insurance. Medical massage and most complementary medicine need no permit.",
        "Vorher dürfen Sie niemanden behandeln. Frühestens drei Monate vorher einreichen; es dauert rund sechs Wochen. Dazu gehört eine Haftpflichtversicherung. Medizinische Massage und die meiste Komplementärmedizin brauchen keine Bewilligung.",
      ),
      if: { what: ["health"] },
      due: { from: { days: -90 }, by: { days: -50 } },
      links: [
        link(
          "Permits for health professions",
          "Bewilligungen für Gesundheitsberufe",
          `${CANTON}/gesundheit/gesundheitsberufe/bewilligungen.html`,
        ),
      ],
    },
    {
      id: "children-permit",
      title: t(
        "Ask the commune about looking after children",
        "Die Gemeinde zur Kinderbetreuung fragen",
      ),
      when: t("Months ahead", "Monate vorher"),
      note: t(
        "A nursery needs a permit from the commune before the first child comes. Looking after children in your own home may have to be reported.",
        "Eine Kita braucht eine Bewilligung der Gemeinde, bevor das erste Kind kommt. Die Betreuung bei Ihnen zu Hause ist vielleicht meldepflichtig.",
      ),
      if: { what: ["children"] },
      due: { by: { days: -120 } },
      links: [
        link(
          "The canton's list of permits",
          "Liste der Bewilligungen des Kantons",
          `${TRADES}.html`,
        ),
      ],
    },
    {
      id: "driving-permit",
      title: t("Get the entry in your driving licence", "Den Eintrag im Führerausweis holen"),
      when: t("Two months ahead", "Zwei Monate vorher"),
      note: t(
        "Driving people for money needs its own entry in your licence. With more than nine seats the business needs a transport permit too.",
        "Wer Personen gegen Geld fährt, braucht einen eigenen Eintrag im Führerausweis. Ab mehr als neun Plätzen braucht auch der Betrieb eine Bewilligung.",
      ),
      if: { what: ["driving"] },
      due: { by: { days: -60 } },
      links: [
        link(
          "Transport of people",
          "Personentransporte",
          `${CANTON}/mobilitaet/transportbewilligungen/personentransporte.html`,
        ),
      ],
    },
    {
      id: "strict-permit",
      title: t("Get the permit for your trade", "Die Bewilligung für Ihr Gewerbe holen"),
      when: t("Months ahead", "Monate vorher"),
      note: t(
        "Without it you may not start. Choose what you do: each has its own office and its own conditions.",
        "Ohne sie dürfen Sie nicht anfangen. Wählen Sie, was Sie tun: Jedes hat seine Stelle und seine Bedingungen.",
      ),
      if: { what: ["strict"] },
      due: { by: { days: -120 } },
      links: [
        link("Security", "Sicherheit", `${TRADES}/private-sicherheitsunternehmen.html`),
        link(
          "Job placement and lending out staff",
          "Arbeitsvermittlung und Personalverleih",
          `${TRADES}/private-arbeitsvermittlung-und-personalverleih.html`,
        ),
        link(
          "Money (FINMA)",
          "Geldgeschäfte (FINMA)",
          "https://www.finma.ch/de/bewilligung/alles-zur-bewilligung/",
        ),
      ],
    },
    {
      id: "check-trade",
      title: t(
        "See if your work needs a permit",
        "Prüfen, ob Ihre Arbeit eine Bewilligung braucht",
      ),
      when: t("Two months ahead", "Zwei Monate vorher"),
      note: t(
        "Look for your work in the canton's list. If it is not there, you may simply start.",
        "Suchen Sie Ihre Arbeit in der Liste des Kantons. Steht sie nicht dort, dürfen Sie einfach anfangen.",
      ),
      if: { what: ["else"] },
      due: { by: { days: -60 } },
      links: [link("The canton's list", "Liste des Kantons", `${TRADES}.html`)],
    },
    {
      id: "land",
      title: t(
        "Declare that no foreign money buys land",
        "Erklären, dass kein ausländisches Geld Land kauft",
      ),
      when: t("With the registration", "Mit der Anmeldung"),
      note: t(
        "A company whose main purpose is dealing in land files one more declaration (Lex Koller). The form is on the register's page. If people living abroad take part, ask the notary first: they may need a permit.",
        "Eine Firma, die hauptsächlich mit Land handelt, reicht eine weitere Erklärung ein (Lex Koller). Das Formular steht auf der Seite des Registers. Sind Personen im Ausland beteiligt, zuerst das Notariat fragen: Vielleicht braucht es eine Bewilligung.",
      ),
      if: { form: COMPANIES, with: ["land"] },
      due: { by: { days: -21 } },
      links: [
        link(
          "The register's own page",
          "Die Seite des Handelsregisters",
          `${REGISTER}/gmbh/neu-eintragen-bareinlage.html`,
        ),
      ],
    },
    {
      id: "employer",
      title: t("Register as an employer", "Als Arbeitgeber anmelden"),
      when: t("Before the first salary", "Vor dem ersten Lohn"),
      note: t(
        "Your own salary from the company counts too. SVA Zürich or an association's compensation office takes the registration.",
        "Auch Ihr eigener Lohn aus der Firma zählt. Die Anmeldung nimmt die SVA Zürich oder eine Verbandsausgleichskasse entgegen.",
      ),
      if: { form: COMPANIES },
      due: { by: { days: 0 } },
      links: [link("SVA Zürich", "SVA Zürich", "https://svazurich.ch/")],
    },
    {
      id: "staff",
      title: t("Insure your employees", "Angestellte versichern"),
      when: t("Before their first day", "Vor dem ersten Arbeitstag"),
      note: t(
        "Accident insurance and a pension fund, besides the AHV.",
        "Unfallversicherung und Pensionskasse, neben der AHV.",
      ),
      if: { with: ["staff"] },
      due: { by: { days: 0 } },
    },
    {
      id: "vat",
      title: t("Register for VAT", "Für die Mehrwertsteuer anmelden"),
      when: t(
        "Once you will reach CHF 100,000 within twelve months",
        "Sobald Sie innert zwölf Monaten Fr. 100'000 erreichen",
      ),
      note: t(
        "Online with the Federal Tax Administration. Have your register entry and company number (UID) ready. Check it well: nothing can be corrected once it is sent.",
        "Online bei der Eidgenössischen Steuerverwaltung. Handelsregisterauszug und Firmennummer (UID) bereithalten. Gut prüfen: Nach dem Senden lässt sich nichts mehr korrigieren.",
      ),
      if: { with: ["sales"] },
      due: { by: { days: 0 } },
      links: [
        link(
          "Register for VAT",
          "Mehrwertsteuer anmelden",
          "https://www.estv.admin.ch/de/mwst-anmelden",
        ),
      ],
    },
    {
      process: "restaurant",
      when: t(
        "Four weeks before opening at the latest",
        "Spätestens vier Wochen vor der Eröffnung",
      ),
      if: { what: ["food"] },
      due: { by: { days: -28 } },
    },
    {
      process: "building-permit",
      when: t("Months ahead", "Monate vorher"),
      if: { with: ["rooms"] },
      due: { by: { months: -5 } },
    },
    {
      id: "books",
      title: t("Keep your books from the first day", "Vom ersten Tag an Buch führen"),
      when: t("From the first day", "Ab dem ersten Tag"),
      note: t(
        "Alone or as partners, under CHF 500,000 of sales, a list of what comes in, what goes out and what you own is enough. A GmbH or an AG keeps full accounts.",
        "Allein oder als Kollektivgesellschaft genügt unter Fr. 500'000 Umsatz eine Liste der Einnahmen, der Ausgaben und des Vermögens. GmbH und AG führen eine vollständige Buchhaltung.",
      ),
      if: { form: BUSINESSES },
      due: { from: { days: 0 } },
      links: [link("Art. 957 OR", "Art. 957 OR", `${OR}957`)],
    },
    {
      process: "tax-return",
      when: t("Every year", "Jedes Jahr"),
      if: { form: BUSINESSES },
      due: { by: { nextYear: "03-31" } },
    },
  ],
};
