/** Work lost, money short, insurance and pension. Pages read on 2026-12-25. */
import { CANTON, federal, link, SUPPORT, SVA, SVA_SLUG, t, type Process } from "./shape";

const RAV = `${CANTON}/wirtschaft-arbeit/stellensuche-arbeitslosigkeit`;

export const MONEY: readonly Process[] = [
  {
    id: "unemployment",
    topic: "work",
    title: t("Registering as unemployed", "Arbeitslos melden (RAV)"),
    office: "Regionales Arbeitsvermittlungszentrum (RAV)",
    offices: ["amt-fuer-arbeit"],
    body: t(
      "Register with your RAV as soon as you are given notice, at the latest on the first day without work. No benefit is paid for days before you registered.",
      "Melden Sie sich beim RAV, sobald Sie die Kündigung haben, spätestens am ersten Tag ohne Arbeit. Für die Zeit vor der Anmeldung gibt es kein Geld.",
    ),
    who: t(
      "Employees living in the canton who have been given notice, have given notice or are without work, in full or in part.",
      "Angestellte mit Wohnsitz im Kanton, die eine Kündigung erhalten oder selbst gekündigt haben oder ganz oder teilweise arbeitslos sind.",
    ),
    bring: [
      t(
        "Your AHV number and your names exactly as on the AHV or health insurance card",
        "AHV-Nummer und Ihre Namen genau wie auf dem AHV-Ausweis oder der Krankenversicherungskarte",
      ),
      t(
        "Proof that you have been looking for work since you were given notice",
        "Nachweise Ihrer Arbeitsbemühungen seit der Kündigung",
      ),
    ],
    steps: [
      t(
        "Start looking for work during the notice period and keep a record.",
        "Schon während der Kündigungsfrist Arbeit suchen und dies festhalten.",
      ),
      t("Register online or in person at your RAV.", "Online oder persönlich beim RAV anmelden."),
      t(
        "Choose an unemployment fund when you register; it pays the money.",
        "Bei der Anmeldung eine Arbeitslosenkasse wählen; sie zahlt das Geld aus.",
      ),
      t(
        "Send that fund the claim form with its documents.",
        "Dieser Kasse den Antrag auf Arbeitslosenentschädigung mit den Unterlagen schicken.",
      ),
    ],
    next: t(
      "After an online registration the RAV calls within 24 hours, then invites you to a first meeting. If your German is not strong, bring someone who translates.",
      "Nach der Online-Anmeldung ruft das RAV innerhalb von 24 Stunden an und lädt Sie danach zum Erstgespräch ein. Ist Ihr Deutsch nicht sicher, bringen Sie eine Übersetzungshilfe mit.",
    ),
    fee: t("Free", "Kostenlos"),
    time: t("At the latest on the first day without work", "Spätestens am ersten Tag ohne Arbeit"),
    answerDays: 1,
    remedy: "insurance",
    links: [
      link(
        "Register online",
        "Online anmelden",
        `${RAV}/anmeldung-rav-arbeitslosenkasse/online-anmelden-beim-rav.html`,
      ),
      link(
        "Find your RAV",
        "Zuständiges RAV finden",
        `${RAV}/anmeldung-rav-arbeitslosenkasse.html`,
      ),
      link(
        "Unemployment pay in five steps",
        "Arbeitslosenentschädigung in fünf Schritten",
        `${RAV}/arbeitslosenentschaedigung.html`,
      ),
    ],
    words:
      "unemployed unemployment benefit lost job jobless fired laid off redundancy arbeitslos entlassen Kündigung Stelle verloren",
    law: federal("837.0", "8", "17"),
    source: `${RAV}/anmeldung-rav-arbeitslosenkasse.html`,
  },
  {
    id: "social-assistance",
    topic: "money",
    title: t("Social assistance", "Sozialhilfe beantragen"),
    office: "Sozialzentrum Ihres Quartiers",
    offices: ["soziale-dienste"],
    body: t(
      "If your money does not cover living costs, even with a job, you have a right to help. Ask online, by phone or by walking into one of the five Sozialzentren, without an appointment.",
      "Reicht das Geld nicht zum Leben, auch wenn Sie arbeiten, haben Sie ein Recht auf Hilfe. Online, telefonisch oder ohne Termin in einem der fünf Sozialzentren.",
    ),
    who: t(
      "People living in the city without enough to live on. Savings may be at most CHF 6,000 for one person, CHF 12,000 for a married couple, plus CHF 3,000 per child under 18, and CHF 15,000 for a family in all.",
      "Personen in der Stadt, deren Geld nicht zum Leben reicht. Das Vermögen darf höchstens Fr. 6000 (Einzelperson) oder Fr. 12 000 (Ehepaar) betragen, plus Fr. 3000 pro Kind unter 18, für eine Familie insgesamt Fr. 15 000.",
    ),
    bring: [
      t("Bank statements and payslips", "Bankauszüge und Lohnabrechnungen"),
      t("Lease and health insurance cards", "Mietvertrag und Krankenkassenausweise"),
      t(
        "Court decisions, for example on maintenance",
        "Gerichtsentscheide, zum Beispiel zum Unterhalt",
      ),
    ],
    steps: [
      t(
        "Do not wait until the last moment: get in touch when you see that next month will not work.",
        "Nicht bis zum letzten Moment warten: melden, sobald Sie merken, dass es nächsten Monat nicht reicht.",
      ),
      t(
        "Apply online, send the PDF form, or go to the Sozialzentrum for your address.",
        "Online beantragen, das PDF schicken oder ins Sozialzentrum für Ihre Adresse gehen.",
      ),
      t(
        "Do not take out a private loan to bridge the gap; the city advises against it.",
        "Keinen Privatkredit zur Überbrückung aufnehmen; die Stadt rät davon ab.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    next: t(
      "The Sozialzentrum goes through your finances with you. Payments usually come at the end of the month for the next one.",
      "Das Sozialzentrum klärt mit Ihnen die finanzielle Lage. Ausbezahlt wird in der Regel Ende Monat für den Folgemonat.",
    ),
    remedy: "authority",
    links: [
      link(
        "Apply, and find your Sozialzentrum",
        "Beantragen und Sozialzentrum finden",
        `${SUPPORT}/sozialhilfe.html`,
      ),
    ],
    services: ["79"],
    words: "welfare no money cannot afford pay rent food poverty support kein Geld Armut Sozialamt",
    source: `${SUPPORT}/sozialhilfe.html`,
  },
  {
    id: "supplementary-benefits",
    topic: "money",
    title: t("Supplementary benefits to a pension", "Zusatzleistungen zur AHV/IV"),
    office: "Amt für Zusatzleistungen zur AHV/IV",
    offices: ["amt-fuer-zusatzleistungen-zur-ahv-iv"],
    body: t(
      "Tops up an old-age or disability pension that does not cover living costs, and helps with nursing home, illness and disability costs. You only get it if you apply.",
      "Ergänzt eine AHV- oder IV-Rente, die nicht zum Leben reicht, und hilft bei Heim-, Krankheits- und Behinderungskosten. Nur auf Anmeldung.",
    ),
    who: t(
      "People with an AHV or IV pension and low income living in the city.",
      "Personen mit AHV- oder IV-Rente und kleinem Einkommen, die in der Stadt wohnen.",
    ),
    bring: [
      t(
        "Copies of the documents on the office's checklist, never originals: paper is scanned and destroyed",
        "Kopien der Unterlagen gemäss Merkblatt, nie Originale: Papier wird eingescannt und vernichtet",
      ),
    ],
    steps: [
      t("Not sure? Use the online check first.", "Unsicher? Zuerst die Online-Prüfung machen."),
      t(
        "Apply through Mein Konto, or send the form by post to Postfach, 8036 Zürich. Email works too, but is not encrypted.",
        "Über «Mein Konto» anmelden oder das Formular per Post an Postfach, 8036 Zürich schicken. E-Mail geht auch, ist aber nicht verschlüsselt.",
      ),
      t(
        "Later, report every change in income, wealth or housing.",
        "Danach jede Änderung bei Einkommen, Vermögen oder Wohnen melden.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    remedy: "insurance",
    links: [
      link(
        "Check online whether it is worth applying",
        "Online prüfen, ob es sich lohnt",
        "https://www.stadt-zuerich.ch/appl/zla/public",
      ),
      link("Apply", "Anmelden", `${SUPPORT}/zusatzleistungen/anmeldung.html`),
    ],
    services: ["126"],
    words: "pension not enough low pension Ergänzungsleistungen EL Rente reicht nicht",
    law: federal("831.30", "4", "9"),
    source: `${SUPPORT}/zusatzleistungen/anmeldung.html`,
  },
  {
    id: "health-insurance",
    topic: "money",
    title: t("Taking out health insurance", "Krankenversicherung abschliessen"),
    office: "Krankenkasse Ihrer Wahl; Befreiungen: SVA Zürich",
    offices: [SVA_SLUG],
    body: t(
      "Everyone who lives or works in Switzerland needs basic health insurance, within three months of arriving or being born. You choose the insurer; none may refuse you.",
      "Wer in der Schweiz lebt oder arbeitet, braucht eine Grundversicherung, innerhalb von drei Monaten nach Zuzug oder Geburt. Sie wählen die Kasse; keine darf Sie ablehnen.",
    ),
    who: t(
      "Every resident, each child separately. Exemptions are rare and go through the SVA Zürich.",
      "Alle Einwohner*innen, jedes Kind einzeln. Ausnahmen sind selten und laufen über die SVA Zürich.",
    ),
    steps: [
      t(
        "Compare premiums on the federal comparison site.",
        "Prämien auf dem Vergleichsportal des Bundes vergleichen.",
      ),
      t(
        "Send the application to the insurer you choose. Insured in time, you are covered from the first day.",
        "Der gewählten Kasse den Antrag schicken. Rechtzeitig versichert sind Sie ab dem ersten Tag gedeckt.",
      ),
      t(
        "Low income? Apply for a premium reduction as well.",
        "Kleines Einkommen? Zusätzlich Prämienverbilligung beantragen.",
      ),
    ],
    time: t("Within three months", "Innerhalb von drei Monaten"),
    links: [
      link(
        "Compare premiums (priminfo.admin.ch)",
        "Prämien vergleichen (priminfo.admin.ch)",
        "https://www.priminfo.admin.ch",
      ),
      link(
        "The duty, and exemptions",
        "Versicherungspflicht und Befreiung",
        `${CANTON}/gesundheit/praemienverbilligung_krankenversicherung.html`,
      ),
    ],
    words: "health insurance Krankenkasse Grundversicherung KVG",
    law: federal("832.10", "3", "4", "5"),
    source: `${CANTON}/gesundheit/praemienverbilligung_krankenversicherung.html`,
  },
  {
    id: "premium-reduction",
    topic: "money",
    title: t("Lower health insurance premiums", "Prämienverbilligung (IPV)"),
    office: "SVA Zürich",
    offices: [SVA_SLUG],
    body: t(
      "Canton and Confederation pay part of the premium for people with a low income: at least 80 per cent off for children, 50 per cent for young adults in training. Only on application.",
      "Kanton und Bund zahlen einen Teil der Prämie für Menschen mit kleinem Einkommen: für Kinder mindestens 80 Prozent, für junge Erwachsene in Ausbildung mindestens 50 Prozent. Nur auf Antrag.",
    ),
    who: t(
      "Residents of the canton under the year's income limits.",
      "Personen mit Wohnsitz im Kanton unter der Einkommensgrenze des Jahres.",
    ),
    steps: [
      t("Check the income limits for the year.", "Die Einkommensgrenzen des Jahres ansehen."),
      t(
        "Send back the form the SVA posts in spring to people who may qualify, or apply online yourself.",
        "Das Formular zurückschicken, das die SVA im Frühling möglichen Berechtigten schickt, oder selbst online beantragen.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    time: t("Up to six months for a decision", "Bis zu sechs Monate bis zum Entscheid"),
    answerDays: 183,
    next: t(
      "The money goes straight to your insurer, which takes it off your bills.",
      "Das Geld geht direkt an die Krankenkasse, die es von Ihren Rechnungen abzieht.",
    ),
    remedy: "insurance",
    links: [
      link(
        "Income limits and application for 2027",
        "Einkommensgrenzen und Antrag 2027",
        `${SVA}/praemienverbilligung/praemienverbilligung_2027.html`,
      ),
      link(
        "For earlier years",
        "Für frühere Jahre",
        `${SVA}/praemienverbilligung/praemienverbilligung-fuer-fruehere-jahre.html`,
      ),
    ],
    words: "health insurance subsidy premium Krankenkasse zu teuer IPV",
    law: federal("832.10", "65"),
    source: `${SVA}/praemienverbilligung/praemienverbilligung_2027.html`,
  },
  {
    id: "pension",
    topic: "money",
    title: t("Claiming your old-age pension", "AHV-Rente anmelden"),
    office: "Ihre Ausgleichskasse, sonst SVA Zürich",
    offices: [SVA_SLUG],
    body: t(
      "The AHV pension does not start by itself: you apply at the compensation office that collected your contributions last. You can draw it early or put it off.",
      "Die AHV-Rente kommt nicht von selbst: Sie melden sich bei der Ausgleichskasse an, die zuletzt Ihre Beiträge abgerechnet hat. Vorbezug und Aufschub sind möglich.",
    ),
    who: t(
      "Anyone who has paid AHV contributions and is reaching pension age, or wants the pension earlier.",
      "Alle, die AHV-Beiträge bezahlt haben und das Rentenalter erreichen oder die Rente früher beziehen wollen.",
    ),
    steps: [
      t(
        "Order your account statement some years before and look for missing years.",
        "Einige Jahre vorher den Kontoauszug bestellen und auf Lücken prüfen.",
      ),
      t(
        "Work out the pension with the online calculator, early or later.",
        "Die Rente mit dem Online-Rechner schätzen, auch bei Vorbezug oder Aufschub.",
      ),
      t(
        "Send the application some months before you want the first payment.",
        "Die Anmeldung einige Monate vor der ersten gewünschten Auszahlung schicken.",
      ),
      t(
        "If the pension will not be enough, apply for supplementary benefits.",
        "Reicht die Rente nicht, Zusatzleistungen beantragen.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    remedy: "insurance",
    links: [
      link(
        "All about retiring, with the application",
        "Rund um die Pensionierung, mit Anmeldung",
        `${SVA}/anliegen-betrifft-ahv/rund-um-die-pensionierung.html`,
      ),
      link(
        "Order the account statement",
        "Kontoauszug bestellen",
        `${SVA}/anliegen-betrifft-ahv/kontoauszug-bestellen.html`,
      ),
    ],
    words: "retirement retire old age AHV Pensionierung pensioniert Altersrente",
    law: federal("831.10", "21", "39", "40"),
    source: `${SVA}/anliegen-betrifft-ahv/rund-um-die-pensionierung.html`,
  },
  {
    id: "scholarship",
    topic: "money",
    title: t("Scholarship or study loan", "Stipendium oder Darlehen"),
    office: "Kanton Zürich, Abteilung Stipendien",
    offices: ["amt-fuer-jugend-und-berufsberatung", "laufbahnzentrum"],
    body: t(
      "If you and your parents cannot pay for training and living costs, the canton can. Apply online for each year of study, within six months of its start.",
      "Können Sie und Ihre Eltern Ausbildung und Lebenskosten nicht bezahlen, hilft der Kanton. Für jedes Ausbildungsjahr online beantragen, innert sechs Monaten nach Beginn.",
    ),
    who: t(
      "People in a recognised training or course of study whose own means and whose parents' are not enough.",
      "Personen in einer anerkannten Ausbildung, wenn die eigenen Mittel und die der Eltern nicht reichen.",
    ),
    bring: [
      t(
        "An AGOV sign-in; getting one can take several days",
        "AGOV-Login; die Registrierung kann mehrere Tage dauern",
      ),
    ],
    steps: [
      t(
        "Estimate the amount with the scholarship calculator.",
        "Den Betrag mit dem Stipendienrechner schätzen.",
      ),
      t("Apply in “Stipendien Online”.", "Das Gesuch in «Stipendien Online» einreichen."),
      t(
        "Send missing documents there too: payment waits for them.",
        "Fehlende Unterlagen ebenfalls dort nachreichen: Ohne sie wird nicht ausbezahlt.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    time: t(
      "Training starting in August: apply by 31 January",
      "Beginn im August: Gesuch bis 31. Januar",
    ),
    remedy: "authority",
    links: [
      link(
        "Apply (Stipendien Online)",
        "Beantragen (Stipendien Online)",
        "https://stipendien.services.zh.ch/",
      ),
      link(
        "Conditions and calculator",
        "Voraussetzungen und Rechner",
        `${CANTON}/bildung/berufs-studien-laufbahnberatung/ausbildungsbeitraege.html`,
      ),
    ],
    services: ["96"],
    words: "student grant study university apprenticeship Studium Lehre Ausbildungsbeiträge",
    source: `${CANTON}/bildung/berufs-studien-laufbahnberatung/ausbildungsbeitraege.html`,
  },
];
