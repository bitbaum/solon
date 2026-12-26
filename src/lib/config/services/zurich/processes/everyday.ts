/** Dogs, driving, cars, and help after violence. Pages read on 2026-12-25. */
import { CANTON, federal, link, PERMITS, t, type Process } from "./shape";

const ROAD = `${CANTON}/mobilitaet`;

const DISPOSAL =
  "https://www.stadt-zuerich.ch/de/umwelt-und-energie/entsorgung/wo-und-wann-entsorgen";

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
        "Hand it in in person, at the Strassenverkehrsamt or, if you live in the city, the Personenmeldeamt. By post only if you have had a Swiss licence before.",
        "Persönlich abgeben, beim Strassenverkehrsamt oder, wenn Sie in der Stadt wohnen, beim Personenmeldeamt. Per Post nur, wenn Sie schon einmal einen Schweizer Ausweis hatten.",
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
      "car number plate vehicle registration motorbike import Autonummer Kontrollschild Auto anmelden einführen",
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
  {
    id: "bulky-waste",
    topic: "everyday",
    title: t("Getting rid of a sofa or other bulky waste", "Sperrgut entsorgen (Sofa, Möbel)"),
    office: "Entsorgung + Recycling Zürich (ERZ)",
    offices: ["entsorgung-recycling-zuerich"],
    body: t(
      "Furniture, mattresses and carpets do not go in the Züri-Sack. Bring them to a recycling centre or have them collected.",
      "Möbel, Matratzen und Teppiche gehören nicht in den Züri-Sack. Bringen Sie sie in einen Recyclinghof oder lassen Sie sie abholen.",
    ),
    steps: [
      t(
        "On foot and free: the Mobile Recyclinghof stops at more than 30 places. One piece may weigh 40 kg and be 2.5 m long, a sofa 2 m. No cars.",
        "Zu Fuss und gratis: Der Mobile Recyclinghof hält an über 30 Standorten. Ein Stück darf 40 kg schwer und 2,5 m lang sein, ein Sofa 2 m. Keine Autos.",
      ),
      t(
        "By car: the recycling centres Looächer (Affoltern) and Werdhölzli (Altstetten), at least CHF 22.70, which covers up to 100 kg.",
        "Mit dem Auto: Recyclinghof Looächer (Affoltern) oder Werdhölzli (Altstetten), mindestens Fr. 22.70, bis 100 kg inbegriffen.",
      ),
      t(
        "Collected at home, for a fee: order by phone about 3 working days ahead, and put it on the pavement before 7 that morning.",
        "Abholung zu Hause, kostenpflichtig: rund 3 Arbeitstage vorher telefonisch bestellen und am Abholtag vor 7 Uhr am Strassenrand bereitstellen.",
      ),
    ],
    fee: t(
      "Free at the Mobile Recyclinghof; from CHF 22.70 at a recycling centre",
      "Gratis beim Mobilen Recyclinghof; ab Fr. 22.70 im Recyclinghof",
    ),
    links: [
      link(
        "Places and dates near you",
        "Standorte und Termine",
        `${DISPOSAL}/mobiler-recyclinghof.html`,
      ),
      link(
        "Recycling centres and prices",
        "Recyclinghöfe und Preise",
        `${DISPOSAL}/recyclinghof.html`,
      ),
      link(
        "Collection at home",
        "Abholung zu Hause",
        `${DISPOSAL}/abfuhr-sperrgut-metall-elektro-grubengut.html`,
      ),
    ],
    words:
      "sofa couch furniture mattress carpet bulky throw away old recycling centre Sperrgut Möbel Matratze Teppich Recyclinghof",
    source:
      "https://www.stadt-zuerich.ch/de/umwelt-und-energie/entsorgung/was-entsorgen/sperrgut.html",
  },
  {
    id: "weapon-permit",
    topic: "everyday",
    title: t("Permit to buy a weapon", "Waffenerwerbsschein"),
    office: "Stadtpolizei Zürich",
    offices: ["stadtpolizei"],
    body: t(
      "Weapons that need a permit are bought only with one, from a dealer or a private person. In the city the Stadtpolizei decides, elsewhere your commune.",
      "Bewilligungspflichtige Waffen gibt es nur mit Waffenerwerbsschein, beim Händler wie von Privaten. In der Stadt entscheidet die Stadtpolizei, sonst Ihre Wohngemeinde.",
    ),
    who: t(
      "People aged 18 or over, with nothing in the criminal record that rules it out, who endanger neither themselves nor others and are not under full guardianship. Citizens of some countries are excluded.",
      "Personen ab 18 Jahren ohne hinderlichen Eintrag im Strafregister, die weder sich noch andere gefährden und nicht unter umfassender Beistandschaft stehen. Angehörige einzelner Staaten sind ausgeschlossen.",
    ),
    steps: [
      t(
        "Answer the canton's questions online: they tell you whether you may, and which permit you need.",
        "Den Fragebogen des Kantons beantworten: Er sagt, ob Sie dürfen und welche Bewilligung Sie brauchen.",
      ),
      t(
        "Without Swiss citizenship or a C permit: get your home country's confirmation that you may buy that weapon there.",
        "Ohne Schweizer Pass oder Ausweis C: die Bestätigung des Heimatstaats einholen, dass Sie die Waffe dort erwerben dürften.",
      ),
      t(
        "Send the application to the Stadtpolizei, or through Suisse ePolice.",
        "Das Gesuch bei der Stadtpolizei oder über Suisse ePolice einreichen.",
      ),
    ],
    remedy: "authority",
    links: [
      link(
        "Rules, questions and forms",
        "Regeln, Fragebogen und Formulare",
        `${CANTON}/sicherheit-justiz/delikte-praevention/waffen.html`,
      ),
    ],
    words: "gun weapon firearm pistol rifle buy a gun Waffe Pistole Gewehr Waffenschein",
    source: `${CANTON}/sicherheit-justiz/delikte-praevention/waffen.html`,
  },
];
