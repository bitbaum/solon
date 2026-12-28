/** Starting a business in Zürich, as one plan (../life-event.ts). Pages and law read on 2026-12-28. */
import { COMPANY, foundingQuestions, ROOMS, SOLE } from "../founding";
import type { LifeEvent } from "../life-event";
import { FREE, OTHER } from "../moving";
import { link, t } from "../process";
import { CANTON } from "./processes/shape";

const OR = "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de#art_";
const REGISTER = `${CANTON}/wirtschaft-arbeit/handelsregister`;
const OWNERS_LAW = "https://www.fedlex.admin.ch/eli/cc/2026/323/de#art_";
const NOTARIES = "https://www.notariate-zh.ch/de";

export const FOUNDING: LifeEvent = {
  id: "starting-a-business",
  title: t("Starting a business", "Eine Firma gründen"),
  lead: t(
    "Your steps in order, with the dates and the papers written for you. For a GmbH you leave this site three times: for the bank, the notary and the register.",
    "Ihre Schritte der Reihe nach, mit Terminen und fertig geschriebenen Papieren. Für eine GmbH verlassen Sie diese Seite dreimal: für die Bank, das Notariat und das Handelsregister.",
  ),
  answers: ["gmbh", "sole-business"],
  beside: ["restaurant"],
  plan: foundingQuestions({
    own: t("Swiss", "Schweiz"),
    free: t("EU or EFTA", "EU oder EFTA"),
    means: {
      own: "Swiss citizens only",
      free: "citizens of an EU country, Norway, Iceland or Liechtenstein",
    },
    extras: [
      {
        id: "sales",
        label: t("Sales of CHF 100,000 a year or more", "Umsatz ab Fr. 100'000 im Jahr"),
        means: "they expect a turnover of 100,000 francs a year or more",
      },
      { id: "staff", label: t("Employees", "Angestellte") },
      { id: "food", label: t("Food or drink", "Essen oder Getränke") },
      ROOMS,
    ],
    example: t(
      "Example: I want to open a software company with a friend on 1 March",
      "Beispiel: Ich will am 1. März mit einer Freundin eine Softwarefirma gründen",
    ),
  }),
  steps: [
    {
      id: "permit",
      title: t("Check what your permit allows", "Prüfen, was Ihr Ausweis erlaubt"),
      when: t("First of all", "Zuallererst"),
      note: t(
        "Working for yourself is a question of your permit before anything else. The page of your form, in the next steps, answers it for each permit.",
        "Selbständig arbeiten ist zuerst eine Frage Ihres Ausweises. Die Seite Ihrer Rechtsform in den nächsten Schritten beantwortet sie für jeden Ausweis.",
      ),
      if: { who: [FREE, OTHER] },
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
      process: "gmbh",
      id: "papers",
      title: t("Check the name and make your papers", "Namen prüfen und Papiere erstellen"),
      when: t("About six weeks before", "Etwa sechs Wochen vorher"),
      note: t(
        "Open this step: it checks the name in the federal register and writes the articles, the order to the notary, the registration and the report on the owners.",
        "Diesen Schritt öffnen: Er prüft den Namen im Register des Bundes und schreibt die Statuten, den Auftrag an das Notariat, die Anmeldung und die Meldung der Eigentümer.",
      ),
      if: { form: [COMPANY] },
      due: { by: { days: -42 } },
      bring: [],
      links: [],
    },
    {
      id: "bank",
      title: t("Pay in the capital", "Das Kapital einzahlen"),
      when: t("About four weeks before", "Etwa vier Wochen vorher"),
      note: t(
        "Ask a bank for a capital deposit account (Kapitaleinzahlungskonto) and pay in all of it, at least CHF 20,000. It is blocked until the company is in the register; after that the company may spend it. Ask for the bank's certificate and what the account costs.",
        "Bei einer Bank ein Kapitaleinzahlungskonto verlangen und alles einzahlen, mindestens Fr. 20'000. Es ist gesperrt, bis die Firma im Register steht; danach darf sie es ausgeben. Die Bescheinigung der Bank verlangen und nach den Kosten fragen.",
      ),
      if: { form: [COMPANY] },
      due: { by: { days: -28 } },
      bring: [
        t("Your draft articles", "Ihr Entwurf der Statuten"),
        t("Pass, ID or residence permit of each founder", "Pass, ID oder Ausweis aller Gründer"),
      ],
      links: [
        link("At least CHF 20,000: Art. 773 OR", "Mindestens Fr. 20'000: Art. 773 OR", `${OR}773`),
        link("Paid in full: Art. 777c OR", "Voll einbezahlt: Art. 777c OR", `${OR}777_c`),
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
      if: { form: [COMPANY] },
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
        "Post it, or bring it to the counter: Handelsregisteramt, Schöntalstrasse 5, Postfach, 8090 Zürich, 8 to 16.30. Zürich's notaries make no digital deed, so the original has to travel. Checking takes about a working week, then three working days until the entry shows; longer from May to July and November to January. The entry costs CHF 420.",
        "Per Post oder am Schalter: Handelsregisteramt, Schöntalstrasse 5, Postfach, 8090 Zürich, 8 bis 16.30 Uhr. Zürcher Notariate machen keine digitale Urkunde, darum muss das Original hin. Die Prüfung dauert rund eine Arbeitswoche, bis zum sichtbaren Eintrag weitere drei Arbeitstage; von Mai bis Juli und von November bis Januar länger. Der Eintrag kostet Fr. 420.",
      ),
      if: { form: [COMPANY] },
      due: { by: { days: -18 } },
      bring: [
        t(
          "The registration, signatures certified",
          "Die Anmeldung mit beglaubigten Unterschriften",
        ),
        t("The deed (original) and the articles", "Die Urkunde im Original und die Statuten"),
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
      ],
    },
    {
      id: "owners",
      title: t("Report who owns the company", "Melden, wem die Firma gehört"),
      when: t("With the registration", "Mit der Anmeldung"),
      note: t(
        "Law since 1 October 2026: whoever holds 25 percent or more is reported, at the latest one month after the entry. The easiest way is to put the report made here in the same envelope. It is not public. Report every later change within a month.",
        "Pflicht seit dem 1. Oktober 2026: Wer 25 Prozent oder mehr hält, wird gemeldet, spätestens einen Monat nach dem Eintrag. Am einfachsten kommt die hier erstellte Meldung in den gleichen Umschlag. Sie ist nicht öffentlich. Spätere Änderungen innert eines Monats melden.",
      ),
      if: { form: [COMPANY] },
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
      process: "sole-business",
      when: t("On your first day", "Am ersten Tag"),
      note: t(
        "Your business exists once you start working. Its name must carry your surname.",
        "Ihre Firma besteht, sobald Sie zu arbeiten beginnen. Der Name muss Ihren Familiennamen enthalten.",
      ),
      if: { form: [SOLE] },
      due: { by: { days: 0 } },
      links: [],
    },
    {
      id: "register-sole",
      title: t("Enter the commercial register", "Ins Handelsregister eintragen"),
      when: t("From CHF 100,000 of sales a year", "Ab Fr. 100'000 Umsatz im Jahr"),
      note: t(
        "Below that you may, but need not. The page of the step before writes the registration. It costs CHF 80, paid in advance on the office's invoice.",
        "Darunter dürfen Sie, müssen aber nicht. Die Seite des Schritts davor schreibt die Anmeldung. Sie kostet Fr. 80, im Voraus auf Rechnung des Amts.",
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
      if: { form: [SOLE] },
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
      id: "employer",
      title: t("Register as an employer", "Als Arbeitgeber anmelden"),
      when: t("Before the first salary", "Vor dem ersten Lohn"),
      note: t(
        "Your own salary from the GmbH counts too. SVA Zürich or an association's compensation office takes the registration.",
        "Auch Ihr eigener Lohn aus der GmbH zählt. Die Anmeldung nimmt die SVA Zürich oder eine Verbandsausgleichskasse entgegen.",
      ),
      if: { form: [COMPANY] },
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
      if: { with: ["food"] },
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
        "Alone and under CHF 500,000 of sales, a list of what comes in, what goes out and what you own is enough. A GmbH keeps full accounts.",
        "Allein und unter Fr. 500'000 Umsatz genügt eine Liste der Einnahmen, der Ausgaben und des Vermögens. Eine GmbH führt eine vollständige Buchhaltung.",
      ),
      due: { from: { days: 0 } },
      links: [link("Art. 957 OR", "Art. 957 OR", `${OR}957`)],
    },
    {
      process: "tax-return",
      when: t("Every year", "Jedes Jahr"),
      due: { by: { nextYear: "03-31" } },
    },
  ],
};
