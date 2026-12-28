/** Starting a business, running a restaurant or an event, and building. Pages read on 2026-12-25. */
import { OWN_BUSINESS } from "./permits";
import { BUILDING, CANTON, federal, link, PERMITS, t, type Process } from "./shape";

const FOUND = `${CANTON}/wirtschaft-arbeit/unternehmensportal/opu/firma-gruenden/rechtsform-waehlen`;
const REGISTER = "handelsregisteramt-kanton-zuerich";

export const BUSINESS: readonly Process[] = [
  {
    id: "sole-business",
    topic: "business",
    maker: "sole",
    permits: OWN_BUSINESS,
    title: t("Working for yourself (sole business)", "Einzelfirma gründen"),
    office: "Handelsregisteramt des Kantons Zürich; SVA Zürich",
    offices: [REGISTER, "sozialversicherungsanstalt-des-kantons-zuerich-sva-zuerich"],
    body: t(
      "The simplest and cheapest form: it exists as soon as you start working. No minimum capital, but you are liable with everything you own.",
      "Die einfachste und günstigste Form: Sie entsteht, sobald Sie zu arbeiten beginnen. Kein Mindestkapital, aber Sie haften mit Ihrem ganzen Vermögen.",
    ),
    who: t(
      "One person going into business alone.",
      "Eine Person, die sich allein selbständig macht.",
    ),
    steps: [
      t(
        "Choose a name. It must contain your surname: “Müller Consulting”.",
        "Einen Namen wählen. Er muss Ihren Familiennamen enthalten: «Müller Consulting».",
      ),
      t("Start work.", "Mit der Arbeit beginnen."),
      t(
        "Register with the SVA Zürich or an association's compensation office as self-employed.",
        "Sich bei der SVA Zürich oder einer Verbandsausgleichskasse als selbständig anmelden.",
      ),
      t(
        "From CHF 100,000 turnover a year: enter the commercial register, and check whether you owe VAT.",
        "Ab Fr. 100'000 Jahresumsatz: ins Handelsregister eintragen und die Mehrwertsteuerpflicht prüfen.",
      ),
      t("Take out the insurance you need.", "Die nötigen Versicherungen abschliessen."),
    ],
    links: [link("Step by step", "Schritt für Schritt", `${FOUND}/einzelfirma.html`)],
    words:
      "freelancer open self-employed freelance start a company business firm selbständig Firma gründen",
    law: federal("220", "931", "945"),
    source: `${FOUND}/einzelfirma.html`,
  },
  {
    id: "gmbh",
    topic: "business",
    maker: "company",
    permits: OWN_BUSINESS,
    title: t("Founding a limited company (GmbH)", "GmbH gründen"),
    office: "Handelsregisteramt des Kantons Zürich",
    offices: [REGISTER],
    body: t(
      "CHF 20,000 of capital, a notary and the commercial register. The company exists once it is registered, and only its own money is at stake.",
      "Fr. 20'000 Kapital, ein Notariat und das Handelsregister. Die Firma besteht mit dem Eintrag und haftet nur mit ihrem eigenen Vermögen.",
    ),
    bring: [
      t(
        "Articles of association: name, seat, purpose, capital",
        "Statuten: Name, Sitz, Zweck, Stammkapital",
      ),
      t(
        "The bank's receipt for CHF 20,000 on a blocked account",
        "Quittung der Bank über Fr. 20'000 auf einem Sperrkonto",
      ),
    ],
    steps: [
      t(
        "Write the articles and settle who holds which shares; a notary can advise.",
        "Statuten erstellen und Anteile verteilen; ein Notariat kann beraten.",
      ),
      t("Pay the capital into a blocked account.", "Das Kapital auf ein Sperrkonto einzahlen."),
      t("Have the founding notarised.", "Die Gründung notariell beurkunden lassen."),
      t(
        "Send the deed and the application form to the commercial register.",
        "Urkunde und Anmeldeformular dem Handelsregisteramt einreichen.",
      ),
      t(
        "Report who holds 25 percent or more, with the registration or within a month of the entry: law since 1 October 2026.",
        "Melden, wer 25 Prozent oder mehr hält, mit der Anmeldung oder innert eines Monats nach dem Eintrag: Pflicht seit dem 1. Oktober 2026.",
      ),
      t(
        "Before the first salary, your own included, register with a compensation office. Check VAT from CHF 100,000 turnover.",
        "Vor dem ersten Lohn, auch dem eigenen, bei einer Ausgleichskasse anmelden. Mehrwertsteuer ab Fr. 100'000 Umsatz prüfen.",
      ),
      t(
        "With employees: accident insurance and pension fund.",
        "Mit Angestellten: Unfallversicherung und Pensionskasse.",
      ),
    ],
    time: t(
      "The register checks for about a working week, then three working days; longer from May to July and November to January",
      "Das Handelsregister prüft rund eine Arbeitswoche, dann drei Arbeitstage; von Mai bis Juli und November bis Januar länger",
    ),
    answerDays: 10,
    remedy: "authority",
    links: [
      link("Step by step", "Schritt für Schritt", `${FOUND}/gmbh-gruenden.html`),
      link(
        "Enter it in the register",
        "Ins Handelsregister eintragen",
        `${CANTON}/wirtschaft-arbeit/handelsregister/gmbh.html`,
      ),
    ],
    words: "open found company limited start-up LLC incorporate business Firma gründen Startup",
    law: [...federal("220", "773", "777", "779"), ...federal("955.3", "9", "11")],
    readOn: "2026-12-28",
    source: `${FOUND}/gmbh-gruenden.html`,
  },
  {
    id: "restaurant",
    topic: "business",
    permits: OWN_BUSINESS,
    title: t("Opening a restaurant or bar", "Restaurant oder Bar eröffnen"),
    office: "Stadtpolizei Zürich, Kommissariat Verwaltungspolizei",
    offices: ["stadtpolizei", "amt-fuer-baubewilligungen", "umwelt-und-gesundheitsschutz"],
    body: t(
      "You need a licence for the person (Gastwirtschaftspatent) and approval for the premises. The building permit comes first.",
      "Sie brauchen ein Patent für die Person und eine Bewilligung für die Räume. Zuerst kommt die Baubewilligung.",
    ),
    bring: [
      t("Certificate of legal capacity, the original", "Handlungsfähigkeitszeugnis im Original"),
      t("Recent extract from the criminal record", "Aktueller Auszug aus dem Strafregister"),
      t("Copy of ID or passport, or residence permit", "Kopie von ID, Pass oder Ausländerausweis"),
    ],
    steps: [
      t(
        "Get the building permit and the project approval for the premises.",
        "Baubewilligung und Projektbewilligung für die Räume einholen.",
      ),
      t(
        "Send the complete application at least four weeks before opening.",
        "Das vollständige Gesuch mindestens vier Wochen vor der Eröffnung einreichen.",
      ),
      t(
        "Tell the Umwelt- und Gesundheitsschutz when the premises are ready; the authorities inspect them together.",
        "Dem Umwelt- und Gesundheitsschutz melden, wenn der Betrieb bereit ist; die Behörden nehmen ihn gemeinsam ab.",
      ),
    ],
    fee: t(
      "Licence CHF 341, with inspection CHF 451; spirits cost extra by quantity",
      "Patent Fr. 341, mit Betriebsabnahme Fr. 451; gebrannte Wasser kosten je nach Menge extra",
    ),
    time: t("At least four weeks before opening", "Mindestens vier Wochen vor der Eröffnung"),
    remedy: "authority",
    links: [
      link(
        "Forms and leaflets",
        "Gesuche und Merkblätter",
        `${PERMITS}/gastgewerbe/der-weg-zum-restaurant.html`,
      ),
    ],
    words: "cafe bar pub licence food Gastwirtschaft Patent Lokal Wirtepatent",
    source: `${PERMITS}/gastgewerbe/der-weg-zum-restaurant.html`,
  },
  {
    id: "public-event",
    topic: "business",
    title: t("An event in a public place", "Veranstaltung auf öffentlichem Grund"),
    office: "Stadtpolizei Zürich, Bewilligungen",
    offices: ["stadtpolizei"],
    body: t(
      "A neighbourhood party, a sports day, an open-air cinema: anything on a street, square or park needs a permit, applied for online.",
      "Quartierfest, Sportanlass, Open-Air-Kino: Was auf Strasse, Platz oder in einem Park stattfindet, braucht eine Bewilligung, online beantragt.",
    ),
    who: t(
      "Organisers of leisure and commercial events. Political, religious and charitable events have their own route.",
      "Veranstalter*innen von Freizeit- und gewerblichen Anlässen. Für politische, religiöse und gemeinnützige Anlässe gilt ein eigenes Verfahren.",
    ),
    bring: [
      t(
        "A plan with everything you will set up, with measurements",
        "Ein Belegungsplan mit aller Infrastruktur und Massen",
      ),
      t(
        "The waste form of Entsorgung + Recycling Zürich",
        "Das Abfallkonzept (Formular von Entsorgung + Recycling Zürich)",
      ),
      t(
        "Risk analysis from 500 people, safety plan from 5,000, first-aid plan from 10,000",
        "Risikoanalyse ab 500, Sicherheitskonzept ab 5000, Sanitätskonzept ab 10'000 Personen",
      ),
    ],
    steps: [
      t(
        "Check that place, time and noise fit the city's guidelines.",
        "Prüfen, ob Ort, Zeit und Lärm zu den Veranstaltungsrichtlinien passen.",
      ),
      t(
        "Apply online with AGOV. The first identity check takes about half an hour, or some days by letter.",
        "Online mit AGOV beantragen. Die erste Identitätsprüfung dauert rund eine halbe Stunde, per Brief einige Tage.",
      ),
    ],
    fee: t(
      "Usually CHF 190 to 700, plus a charge for the space",
      "In der Regel Fr. 190 bis 700, dazu die Nutzung des Grunds",
    ),
    remedy: "authority",
    links: [
      link(
        "Apply",
        "Gesuch einreichen",
        `${PERMITS}/veranstaltungen/veranstaltung-oeffentlicher-grund.html`,
      ),
      link(
        "A political event or demonstration",
        "Politische Veranstaltung oder Demonstration",
        `${PERMITS}/veranstaltungen/politische-veranstaltung-oeffentlicher-grund.html`,
      ),
    ],
    words:
      "street party festival demonstration protest public space Fest Demo Kundgebung Quartierfest",
    source: `${PERMITS}/veranstaltungen/veranstaltung-oeffentlicher-grund.html`,
  },
  {
    id: "building-permit",
    topic: "home",
    title: t("Building permit", "Baubewilligung"),
    office: "Amt für Baubewilligungen",
    offices: ["amt-fuer-baubewilligungen"],
    body: t(
      "Building, converting or changing what a space is used for needs a permit, and the request is online only. A decision takes about two, three or five months, depending on the size.",
      "Bauen, Umbauen oder Umnutzen braucht eine Bewilligung, das Gesuch geht nur online. Der Entscheid dauert je nach Grösse rund zwei, drei oder fünf Monate.",
    ),
    who: t(
      "Owners and their architects. Small works may need only a notice (Anzeigeverfahren).",
      "Eigentümer*innen und ihre Planenden. Für Kleineres genügt oft das Anzeigeverfahren.",
    ),
    bring: [
      t(
        "The plans and forms on the online checklist",
        "Pläne und Formulare gemäss Checkliste im Portal",
      ),
      t(
        "Signatures: a qualified electronic one, or the printed sheet by post",
        "Unterschriften: qualifiziert elektronisch oder das ausgedruckte Blatt per Post",
      ),
    ],
    steps: [
      t(
        "Look up your plot's zone and rules in the land information (Katasterauskunft).",
        "In der Katasterauskunft Zone und Vorschriften Ihres Grundstücks nachsehen.",
      ),
      t(
        "Book a consultation with the district architect before you submit.",
        "Vor dem Einreichen einen Termin bei der Kreisarchitektin oder dem Kreisarchitekten buchen.",
      ),
      t(
        "Submit on eBaugesucheZH. It counts as submitted once every signature has arrived.",
        "Auf eBaugesucheZH einreichen. Es gilt als eingereicht, wenn alle Unterschriften da sind.",
      ),
      t(
        "The city checks within 21 days whether it is complete. If something is missing, the 21 days start again.",
        "Die Stadt prüft innert 21 Tagen, ob alles da ist. Fehlt etwas, beginnen die 21 Tage neu.",
      ),
    ],
    fee: t(
      "New buildings by volume, conversions by building cost; there is a calculator",
      "Neubauten nach Volumen, Umbauten nach Baukosten; es gibt einen Rechner",
    ),
    time: t(
      "About 2 months (notice), 3 months (smaller works), 5 months (new and large)",
      "Rund 2 Monate (Anzeige), 3 Monate (kleinere Umbauten), 5 Monate (Neubau und Grosses)",
    ),
    answerDays: 150,
    next: t(
      "You can watch the state of the request on the platform; the decision comes there too.",
      "Den Stand sehen Sie jederzeit auf der Plattform; auch der Bauentscheid kommt dort.",
    ),
    remedy: "building",
    links: [
      link(
        "Submit (eBaugesucheZH)",
        "Einreichen (eBaugesucheZH)",
        "https://portal.ebaugesuche.zh.ch/",
      ),
      link("How it runs, step by step", "Ablauf Schritt für Schritt", `${BUILDING}/ablauf.html`),
      link(
        "Times, fees and calculator",
        "Fristen, Gebühren und Rechner",
        `${BUILDING}/fristen-und-gebuehren.html`,
      ),
    ],
    words: "construction renovate extension build house planning Baugesuch umbauen Umbau bauen",
    source: `${BUILDING}/fristen-und-gebuehren.html`,
  },
];
