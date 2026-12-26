/** Dogs, driving, cars, and help after violence. Pages read on 2026-12-25. */
import { CANTON, federal, link, PERMITS, t, type Process } from "./shape";

const ROAD = `${CANTON}/mobilitaet`;

export const EVERYDAY: readonly Process[] = [
  {
    id: "dog",
    topic: "everyday",
    title: t("Registering a dog", "Hund anmelden"),
    office: "Stadtpolizei Zürich, Hundekontrolle",
    offices: ["stadtpolizei"],
    body: t(
      "Every dog older than three months is registered twice within ten days: with the city, and in the national database AMICUS.",
      "Jeder Hund über drei Monate wird innert zehn Tagen zweimal angemeldet: bei der Stadt und in der nationalen Datenbank AMICUS.",
    ),
    who: t(
      "Everyone living in the city who keeps a dog.",
      "Alle, die in der Stadt wohnen und einen Hund halten.",
    ),
    steps: [
      t(
        "Before you get one, look at the list of forbidden breeds.",
        "Vor der Anschaffung die Liste der verbotenen Hunderassen ansehen.",
      ),
      t(
        "Register with the city's form. First dog? You then get an AMICUS account by email or post.",
        "Mit dem Formular der Stadt anmelden. Erster Hund? Danach erhalten Sie per E-Mail oder Post ein AMICUS-Konto.",
      ),
      t(
        "Enter the dog in AMICUS, or take it over from the previous owner.",
        "Den Hund in AMICUS eintragen oder vom bisherigen Halter übernehmen.",
      ),
      t(
        "Attend the compulsory courses with the dog.",
        "Die obligatorischen Kurse mit dem Hund besuchen.",
      ),
    ],
    time: t("Within ten days", "Innert zehn Tagen"),
    links: [link("Register or deregister", "An- und abmelden", `${PERMITS}/hundekontrolle.html`)],
    words: "dog tax puppy pet Hundesteuer Hundeabgabe Welpe Haustier",
    source: `${PERMITS}/hundekontrolle.html`,
  },
  {
    id: "driving-licence-exchange",
    topic: "everyday",
    title: t("Exchanging a foreign driving licence", "Ausländischen Führerausweis umtauschen"),
    office: "Strassenverkehrsamt des Kantons Zürich",
    offices: ["strassenverkehrsamt", "bevoelkerungsamt"],
    body: t(
      "You have 12 months from the day you moved here. After that you may not drive in Switzerland until the licence is exchanged.",
      "Sie haben ab der Einreise 12 Monate Zeit. Danach dürfen Sie in der Schweiz nicht mehr fahren, bis der Ausweis umgetauscht ist.",
    ),
    who: t(
      "Residents with a driving licence from another country.",
      "Personen mit Wohnsitz hier und Führerausweis aus einem anderen Land.",
    ),
    bring: [
      t(
        "The form, with an eye test on it (valid for two years)",
        "Das Gesuch mit Sehtest (zwei Jahre gültig)",
      ),
      t("A recent passport photo on photo paper", "Ein aktuelles Passfoto auf Fotopapier"),
      t("Your foreign licence, the original", "Den ausländischen Führerausweis im Original"),
      t(
        "Your residence permit, or Swiss passport or ID, the original",
        "Ausländerausweis, oder Schweizer Pass oder ID, im Original",
      ),
      t(
        "Not in Latin script: a translation by an embassy or consulate",
        "Nicht in lateinischer Schrift: eine Übersetzung von Botschaft oder Konsulat",
      ),
    ],
    steps: [
      t(
        "Download, fill in, print and sign the form.",
        "Das Gesuch herunterladen, ausfüllen, ausdrucken und unterschreiben.",
      ),
      t(
        "Take it to an optician or doctor for the eye test.",
        "Damit zum Sehtest in ein Optikergeschäft oder eine Arztpraxis.",
      ),
      t(
        "Hand it in in person, at the Strassenverkehrsamt or the city's Personenmeldeamt. By post only if you have had a Swiss licence before.",
        "Persönlich abgeben, beim Strassenverkehrsamt oder beim Personenmeldeamt. Per Post nur, wenn Sie schon einmal einen Schweizer Ausweis hatten.",
      ),
    ],
    fee: t("Identity check CHF 20", "Identitätskontrolle Fr. 20"),
    time: t("Within 12 months of moving here", "Innert 12 Monaten nach der Einreise"),
    remedy: "authority",
    links: [
      link(
        "Form and where to hand it in",
        "Gesuch und Abgabeorte",
        `${ROAD}/fuehrerausweis-fahren-lernen/auslaendischer-fuehrerausweis/auslaendischen-fuehrerausweis-umtauschen.html`,
      ),
    ],
    words: "driving licence driver's license foreign Führerschein Fahrausweis",
    source: `${ROAD}/fuehrerausweis-fahren-lernen/auslaendischer-fuehrerausweis/auslaendischen-fuehrerausweis-umtauschen.html`,
  },
  {
    id: "learner-permit",
    topic: "everyday",
    title: t("Learning to drive", "Lernfahrausweis"),
    office: "Strassenverkehrsamt des Kantons Zürich",
    offices: ["strassenverkehrsamt"],
    body: t(
      "You get the learner's permit once you have passed the theory test and reached the minimum age. It is valid for a limited time and cannot be extended.",
      "Den Lernfahrausweis erhalten Sie nach bestandener Theorieprüfung und mit dem Mindestalter. Er ist befristet und lässt sich nicht verlängern.",
    ),
    who: t(
      "Anyone who has reached the minimum age, whatever their residence permit: every foreigner's permit counts as identification, also N, F and S. At most two learner's permits per category.",
      "Alle, die das Mindestalter haben, mit jedem Aufenthaltsstatus: Jeder Ausländerausweis gilt als Identitätsnachweis, auch N, F und S. Höchstens zwei Lernfahrausweise pro Kategorie.",
    ),
    bring: [
      t(
        "For a first application, handed in in person: your passport, ID or foreigner's permit, valid and with a photo",
        "Beim ersten Gesuch, persönlich abzugeben: Pass, ID oder Ausländerausweis, gültig und mit Foto",
      ),
      t("An eye test from the last 24 months", "Einen Sehtest aus den letzten 24 Monaten"),
      t(
        "The certificate of a first-aid course from the last six years",
        "Den Nachweis eines Nothilfekurses aus den letzten sechs Jahren",
      ),
    ],
    steps: [
      t("Take the first-aid course and the eye test.", "Nothilfekurs und Sehtest machen."),
      t(
        "Send the learner's application. The first time, someone checks who you are, in person.",
        "Das Lernfahrgesuch einreichen. Beim ersten Mal wird Ihre Identität persönlich geprüft.",
      ),
      t(
        "Pass the theory test. From 1 January 2027 the traffic course comes before it.",
        "Die Theorieprüfung bestehen. Ab 1. Januar 2027 kommt der Verkehrskundeunterricht vorher.",
      ),
      t(
        "For a car: practise with someone at least 23 who has held a full licence for three years, an “L” on the car and the handbrake within their reach.",
        "Fürs Auto: mit einer Begleitperson üben, die mindestens 23 ist und seit drei Jahren den definitiven Ausweis hat, mit «L» am Auto und erreichbarer Handbremse.",
      ),
      t(
        "Take the traffic course of 8 hours, if you have not yet, and the practical test.",
        "Den Verkehrskundeunterricht von 8 Stunden absolvieren, falls noch nicht geschehen, und die praktische Prüfung.",
      ),
    ],
    law: federal("741.51", "11"),
    links: [
      link(
        "Application and rules",
        "Gesuch und Regeln",
        `${ROAD}/fuehrerausweis-fahren-lernen/fahren-lernen/lernfahrausweis.html`,
      ),
      link(
        "What changes on 1 January 2027",
        "Was sich am 1. Januar 2027 ändert",
        "https://asa.ch/dienstleistungen/weg-zum-fuehrerausweis/",
      ),
    ],
    words:
      "learner driver driving licence drive a car start driving theory test Fahrprüfung Autofahren lernen Führerausweis",
    source: `${ROAD}/fuehrerausweis-fahren-lernen/fahren-lernen/lernfahrausweis.html`,
  },
  {
    id: "register-car",
    topic: "everyday",
    title: t("Registering a car", "Fahrzeug einlösen"),
    office: "Strassenverkehrsamt des Kantons Zürich",
    offices: ["strassenverkehrsamt"],
    body: t(
      "New plates come by post within ten working days. A car 15 years or older must first pass inspection unless its last one is less than two years ago.",
      "Neue Schilder kommen innerhalb von 10 Arbeitstagen per Post. Fahrzeuge ab 15 Jahren müssen zuerst zur Prüfung, ausser die letzte liegt weniger als zwei Jahre zurück.",
    ),
    bring: [
      t(
        "The vehicle's registration document, the original; for a new car the inspection report 13.20 A",
        "Fahrzeugausweis im Original; beim Neuwagen den Prüfungsbericht 13.20 A",
      ),
      t(
        "Proof of insurance, which your insurer sends electronically",
        "Versicherungsnachweis, den Ihre Versicherung elektronisch übermittelt",
      ),
    ],
    steps: [
      t(
        "Ask your insurer to send the proof of insurance.",
        "Bei der Versicherung den Nachweis bestellen.",
      ),
      t(
        "Send the documents by post to Uetlibergstrasse 301, 8036 Zürich, or bring them to a counter.",
        "Die Unterlagen per Post an Uetlibergstrasse 301, 8036 Zürich schicken oder an einen Schalter bringen.",
      ),
      t(
        "Park on the street? Order a residents' parking card.",
        "Parkieren auf der Strasse? Eine Anwohnerparkkarte bestellen.",
      ),
    ],
    time: t("Within ten working days by post", "Per Post innerhalb von 10 Arbeitstagen"),
    answerDays: 14,
    links: [
      link(
        "Instructions and counters",
        "Anleitung und Schalter",
        `${ROAD}/fahrzeuge-kontrollschilder/fahrzeug-neue-nummer-einloesen.html`,
      ),
    ],
    words:
      "car number plate vehicle registration motorbike Autonummer Kontrollschild Auto anmelden",
    source: `${ROAD}/fahrzeuge-kontrollschilder/fahrzeug-neue-nummer-einloesen.html`,
  },
  {
    id: "victim-support",
    topic: "everyday",
    title: t("Help after violence", "Hilfe nach Gewalt (Opferberatung)"),
    office: "Opferberatungsstellen im Kanton Zürich",
    offices: ["kantonale-opferhilfestelle"],
    body: t(
      "Call 142, day and night. In danger now: police, 117. Counselling is free and confidential, and you do not need to have gone to the police.",
      "Rufen Sie 142 an, rund um die Uhr. Bei akuter Gefahr: Polizei, 117. Die Beratung ist kostenlos und vertraulich, eine Anzeige ist nicht nötig.",
    ),
    who: t(
      "Victims of violence and people close to them.",
      "Opfer von Gewalt und ihnen nahestehende Personen.",
    ),
    steps: [
      t(
        "Call 142, or a counselling centre of your choice: Opferberatung Zürich 044 299 40 50.",
        "142 anrufen oder eine Beratungsstelle Ihrer Wahl: Opferberatung Zürich 044 299 40 50.",
      ),
      t(
        "They tell you your rights, find an emergency shelter, a lawyer or therapy, and help with claims.",
        "Sie erklären Ihre Rechte, vermitteln Notunterkunft, Anwältin oder Therapie und helfen bei Ansprüchen.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    links: [
      link(
        "All counselling centres",
        "Alle Beratungsstellen",
        `${CANTON}/sicherheit-justiz/opferhilfe/opferberatung.html`,
      ),
      link("Counselling online", "Online-Beratung", "https://www.onlineopferberatung.ch/"),
    ],
    words:
      "violence victim abuse assault domestic violence hits me beats me threatens me häusliche Gewalt Opfer schlägt mich bedroht mich",
    source: `${CANTON}/sicherheit-justiz/opferhilfe/opferberatung.html`,
  },
];
