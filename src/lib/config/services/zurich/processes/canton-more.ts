/** Dealings that hold in the whole canton of Zürich. Pages read on 2026-12-26. */
import { CANTON, federal, link, t, type Process } from "./shape";

const TAX = `${CANTON}/steuern-finanzen/steuern`;
const COURTS = "https://www.gerichte-zh.ch/de/themen";
const ESTATE = `${COURTS}/erbschaft/erbgangssicherung`;
const DIVORCE = `${COURTS}/ehe-und-familie`;
const ROAD = `${CANTON}/mobilitaet`;
const EXAM = `${CANTON}/bildung/schulen/maturitaetsschule/zentrale-aufnahmepruefung`;

const DISTRICT_COURTS = [
  "zuerich",
  "affoltern",
  "andelfingen",
  "buelach",
  "dielsdorf",
  "dietikon",
  "hinwil",
  "horgen",
  "meilen",
  "pfaeffikon",
  "uster",
  "winterthur",
].map((district) => `bezirksgericht-${district}`);

export const CANTON_MORE: readonly Process[] = [
  {
    id: "withholding-tax",
    topic: "money",
    title: t(
      "Tax taken from your pay (Quellensteuer)",
      "Quellensteuer: korrigieren oder Abzüge geltend machen",
    ),
    office: "Kantonales Steueramt Zürich, Quellensteuer",
    offices: ["quellensteuer", "steueramt-finanzdirektion"],
    body: t(
      "Your employer takes the tax from your pay. Is the amount wrong, or do you want to deduct costs? Apply online by 31 March of the following year; this deadline cannot be extended.",
      "Ihr Arbeitgeber zieht die Steuer direkt vom Lohn ab. Stimmt der Betrag nicht oder wollen Sie Kosten abziehen? Stellen Sie den Antrag online bis am 31. März des Folgejahres; diese Frist kann nicht verlängert werden.",
    ),
    who: t(
      "People living in the canton who work for an employer in Switzerland without a C permit or Swiss citizenship, and are not married to someone who has one. Some people living abroad also pay it.",
      "Wer im Kanton wohnt, für einen Arbeitgeber in der Schweiz arbeitet, weder Ausweis C noch Schweizer Bürgerrecht hat und auch nicht mit einer solchen Person verheiratet ist. Auch manche Personen mit Wohnsitz im Ausland zahlen sie.",
    ),
    bring: [
      t("Your AHVN13 (AHV number)", "Ihre AHVN13-Nummer"),
      t(
        "For a correction: salary statement (Lohnausweis), monthly payslips and an IBAN",
        "Für eine Korrektur: Lohnausweis, monatliche Lohnabrechnungen und eine IBAN",
      ),
    ],
    steps: [
      t(
        "Check the tax on your salary statement (number 12).",
        "Den Quellensteuerabzug auf dem Lohnausweis prüfen (Ziffer 12).",
      ),
      t(
        "Wrong income, wrong tariff, days worked abroad, or you should not pay it at all: apply for a correction (Quellensteuerkorrektur) on ZHservices.",
        "Falsches Einkommen, falscher Tarif, Arbeitstage im Ausland oder gar nicht quellensteuerpflichtig: auf ZHservices eine Quellensteuerkorrektur beantragen.",
      ),
      t(
        "To deduct costs such as pillar 3a, childcare, further training or alimony: apply for the subsequent ordinary assessment (nachträgliche ordentliche Veranlagung). You then get a tax return.",
        "Für Abzüge wie Säule 3a, Kinderbetreuung, Weiterbildung oder Alimente: die nachträgliche ordentliche Veranlagung beantragen. Danach erhalten Sie eine Steuererklärung.",
      ),
      t(
        "You must apply for that assessment if you have other income over CHF 3,000, assets over CHF 80,000 (couples CHF 160,000) or income from self-employment. With a gross salary of CHF 120,000 or more it is compulsory too.",
        "Beantragen müssen Sie diese Veranlagung bei weiteren Einkünften über Fr. 3'000, Vermögen über Fr. 80'000 (Ehepaare Fr. 160'000) oder selbstständigem Erwerb. Ab Fr. 120'000 Bruttolohn ist sie ebenfalls obligatorisch.",
      ),
      t(
        "Leaving Switzerland: apply for the assessment at the latest by the day you deregister, and name an address for post in Switzerland.",
        "Sie verlassen die Schweiz: den Antrag auf Veranlagung spätestens bis zum Abmeldedatum einreichen und eine Zustelladresse in der Schweiz angeben.",
      ),
    ],
    time: t("Until 31 March of the following year", "Bis am 31. März des Folgejahres"),
    remedy: "tax",
    links: [
      link(
        "Ask for a correction",
        "Quellensteuerkorrektur beantragen",
        `${TAX}/quellensteuer/quellensteuerkorrektur-beantragen.html`,
      ),
      link(
        "Ask for the ordinary assessment",
        "Nachträgliche ordentliche Veranlagung beantragen",
        `${TAX}/quellensteuer/nachtraegliche-ordentliche-veranlagung-oder-quellensteuerkorrekt.html`,
      ),
      link(
        "Who pays, rights and tariffs",
        "Wer zahlt, Rechte und Tarife",
        `${TAX}/quellensteuer/Quellensteuerpflichtige-Personen.html`,
      ),
    ],
    words:
      "tax at source withholding deducted payslip wrong tariff refund Quellensteuer Tarif Lohnabzug Rückerstattung NOV Ausländer Steuer",
    source: `${TAX}/quellensteuer/Quellensteuerpflichtige-Personen.html`,
    readOn: "2026-12-26",
  },
  {
    id: "divorce",
    topic: "family",
    title: t("Divorce and separation", "Scheidung und Trennung"),
    office: "Bezirksgericht am Wohnsitz",
    offices: DISTRICT_COURTS,
    body: t(
      "If you both want the divorce, send the district court where one of you lives a joint request with your agreement. If only one wants it, you can sue after two years of living apart, earlier only for serious reasons.",
      "Wollen beide die Scheidung, reichen Sie beim Bezirksgericht am Wohnsitz einer der beiden Personen ein gemeinsames Begehren mit Ihrer Vereinbarung ein. Will nur eine Person, ist eine Klage nach zwei Jahren Getrenntleben möglich, vorher nur aus schwerwiegenden Gründen.",
    ),
    bring: [
      t(
        "With a Swiss spouse: Familienausweis from the civil register office of the place of origin, at most three months old",
        "Ist mindestens eine Person Schweizerin oder Schweizer: Familienausweis vom Zivilstandsamt des Heimatorts, höchstens drei Monate alt",
      ),
      t(
        "Both foreign: certificate or confirmation of residence for the family from the residents' office, at most three months old",
        "Ausländische Ehen: Attest oder Wohnsitzbestätigung für die Familie vom Einwohneramt, höchstens drei Monate alt",
      ),
      t(
        "Your agreement on the consequences (Scheidungskonvention), complete or in part",
        "Die Scheidungskonvention, vollständig oder teilweise",
      ),
      t(
        "Confirmations from both pension funds, tax returns of the last two years, rental contract, marriage contract if there is one",
        "Bestätigungen beider Pensionskassen, Steuererklärungen der letzten zwei Jahre, Mietvertrag, falls vorhanden den Ehevertrag",
      ),
    ],
    steps: [
      t(
        "Get advice first if you are unsure, for example at your district court's consultation hour.",
        "Sind Sie unsicher, lassen Sie sich zuerst beraten, etwa in der Sprechstunde Ihres Bezirksgerichts.",
      ),
      t(
        "Cannot agree on the details? Try mediation. With children under 18 and little money, parents have a right to free mediation.",
        "Uneinig über Einzelheiten? Eine Mediation versuchen. Mit Kindern unter 18 und wenig Geld haben Eltern Anspruch auf unentgeltliche Mediation.",
      ),
      t(
        "Fill in the court's form (joint request or divorce action), sign it and hand it in with the papers. Only separating? The court also handles separation (Eheschutz).",
        "Das Formular des Gerichts ausfüllen (gemeinsames Begehren oder Scheidungsklage), unterschreiben und mit den Beilagen einreichen. Nur trennen? Das Gericht regelt auch das Getrenntleben (Eheschutz).",
      ),
      t(
        "Go to the hearing. With a joint request the court hears you separately and together and checks your agreement.",
        "An die Verhandlung gehen. Beim gemeinsamen Begehren hört das Gericht Sie getrennt und gemeinsam an und prüft die Vereinbarung.",
      ),
    ],
    fee: t(
      "Court costs are charged. A fought divorce can easily cost tens of thousands of francs with lawyers.",
      "Es fallen Gerichtskosten an. Eine umstrittene Scheidung kann mit Anwaltskosten leicht mehrere zehntausend Franken kosten.",
    ),
    law: federal("210", "111", "112", "114", "115"),
    links: [
      link(
        "Form: joint request",
        "Formular: gemeinsames Scheidungsbegehren",
        `${DIVORCE}/formulare/gemeinsames-scheidungsbegehren`,
      ),
      link(
        "Form: divorce action by one spouse",
        "Formular: Scheidungsklage",
        `${DIVORCE}/formulare/scheidungsklage-bzw-abaenderung-oder-ergaenzung-scheidungsurteil`,
      ),
      link("Grounds for divorce", "Scheidungsgründe", `${DIVORCE}/scheidung/scheidungsgruende`),
      link("Mediation", "Mediation", `${DIVORCE}/hilfen/mediation`),
    ],
    words:
      "divorce separate separation split up marriage break up husband wife custody Scheidung scheiden trennen Trennung Ehemann Ehefrau Eheschutz",
    source:
      "https://www.gerichte-zh.ch/de/form/scheidungsvereinbarung_kinder/merkblatt/ehescheidungen/pdf",
    readOn: "2026-12-26",
  },
  {
    id: "inheritance",
    topic: "family",
    title: t("After a death: will and inheritance", "Nach einem Todesfall: Testament und Erbe"),
    office: "Bezirksgericht, Einzelgericht in Erbschaftssachen",
    offices: DISTRICT_COURTS,
    body: t(
      "A will must be handed in at once to the district court of the dead person's last home. If you do not want the inheritance, for example because of debts, you have three months to refuse it there. Until you are sure, do not ask for a certificate of inheritance and do not take any of the belongings.",
      "Ein Testament muss sofort beim Bezirksgericht am letzten Wohnsitz der verstorbenen Person eingereicht werden. Wollen Sie das Erbe nicht, etwa wegen Schulden, können Sie es dort innert drei Monaten ausschlagen. Solange Sie nicht sicher sind, bestellen Sie keinen Erbschein und eignen Sie sich nichts aus dem Nachlass an.",
    ),
    who: t(
      "Heirs, and anyone who holds a will of the person who died.",
      "Erbinnen und Erben sowie alle, die ein Testament der verstorbenen Person besitzen.",
    ),
    steps: [
      t(
        "Found a will? Send or take the original to the court with its form. Opening it takes about 8 weeks or more.",
        "Testament gefunden? Das Original mit dem Formular an das Gericht schicken oder bringen. Die Eröffnung dauert rund 8 Wochen oder länger.",
      ),
      t(
        "Not sure whether there are debts? Ask the court for a Bescheinigung für Auskunft, so banks and offices answer you. A public inventory (öffentliches Inventar) is also possible.",
        "Unklar, ob Schulden da sind? Beim Gericht eine Bescheinigung für Auskunft verlangen, damit Banken und Ämter Auskunft geben. Auch ein öffentliches Inventar ist möglich.",
      ),
      t(
        "To refuse: send the Erbausschlagung form to the court within three months of learning of the death (named in a will: of the court's notice). Pay no bills of the dead person.",
        "Ausschlagen: das Formular Erbausschlagung innert drei Monaten ab Kenntnis des Todes (im Testament Eingesetzte: ab der Mitteilung des Gerichts) einreichen. Bezahlen Sie keine Rechnungen der verstorbenen Person.",
      ),
      t(
        "To accept: order the certificate of inheritance (Erbschein). Banks often need it, the land register always.",
        "Annehmen: den Erbschein bestellen. Banken verlangen ihn oft, das Grundbuchamt immer.",
      ),
      t(
        "For the tax office: hand the inventory form and the tax return as of the date of death to the commune's tax office within 60 days.",
        "Fürs Steueramt: Inventarfragebogen und Steuererklärung per Todestag innert 60 Tagen beim Gemeindesteueramt einreichen.",
      ),
    ],
    fee: t(
      "Refusing: usually CHF 150 per person. Certificate of inheritance: CHF 100 to 7,000. Opening a will: CHF 300 to 7,000. Outlays come on top.",
      "Ausschlagung: in der Regel Fr. 150 pro Person. Erbschein: Fr. 100 bis 7'000. Testamentseröffnung: Fr. 300 bis 7'000. Dazu kommen Barauslagen.",
    ),
    next: t(
      "The canton levies inheritance tax and starts the procedure itself. The spouse, registered partner and descendants pay none.",
      "Der Kanton erhebt eine Erbschaftssteuer und leitet das Verfahren selbst ein. Ehegatten, eingetragene Partnerinnen und Partner und Nachkommen sind davon befreit.",
    ),
    law: federal("210", "556", "559", "566", "567"),
    links: [
      link("Refuse an inheritance", "Erbe ausschlagen", `${ESTATE}/ausschlagung/erbausschlagung`),
      link(
        "Order the certificate of inheritance",
        "Erbschein bestellen",
        `${ESTATE}/erbschein/erbscheinbestellung`,
      ),
      link(
        "Hand in a will",
        "Testament einreichen",
        `${ESTATE}/testamentseroeffnung/testamentsabgabe`,
      ),
      link(
        "Inheritance tax and inventory",
        "Erbschaftssteuer und Inventar",
        `${TAX}/steuern-natuerliche-personen/erbschafts-und-schenkungssteuer.html`,
      ),
    ],
    words:
      "inheritance inherit heir will testament died death debts estate refuse Erbe erben Erbschaft Testament Erbschein Ausschlagung Schulden gestorben",
    source: `${ESTATE}/ausschlagung`,
    readOn: "2026-12-26",
  },
  {
    id: "report-theft",
    topic: "everyday",
    title: t(
      "Reporting a theft or damage to the police",
      "Diebstahl oder Sachbeschädigung anzeigen",
    ),
    office: "Kantonspolizei Zürich",
    offices: ["kantonspolizei-zuerich"],
    body: t(
      "In an emergency call 117. A simple theft or damage with no clues can be reported online at any time. Otherwise go to a police station.",
      "Im Notfall 117 anrufen. Einen einfachen Diebstahl oder eine Sachbeschädigung ohne Hinweise können Sie jederzeit online melden. Sonst gehen Sie auf einen Polizeiposten.",
    ),
    who: t(
      "Anyone may report an offence. For the online form you must live in Switzerland.",
      "Jede Person kann Straftaten anzeigen. Für das Online-Formular müssen Sie in der Schweiz wohnen.",
    ),
    bring: [
      t(
        "At a police station: ID, passport or foreigner's permit",
        "Auf dem Polizeiposten: ID, Pass oder Ausländerausweis",
      ),
      t(
        "Documents or data that help as evidence",
        "Unterlagen oder Datenträger, die als Beweis dienen",
      ),
    ],
    steps: [
      t(
        "Use the Suisse ePolice form only if all of this is true: no clue who did it, no signs of a break-in, no witnesses or recordings, and it did not happen abroad.",
        "Das Formular von Suisse ePolice nur nutzen, wenn alles zutrifft: keine Hinweise auf die Täterschaft, keine Ein- oder Aufbruchspuren, keine Zeugen oder Aufnahmen, Tatort nicht im Ausland.",
      ),
      t(
        "Your home or the scene must be in the canton of Zürich or another canton that takes part.",
        "Ihr Wohnort oder der Tatort muss im Kanton Zürich oder in einem anderen Suisse-ePolice-Kanton liegen.",
      ),
      t(
        "Otherwise report it in person at the nearest police station.",
        "Sonst die Anzeige mündlich beim nächsten Polizeiposten erstatten.",
      ),
      t(
        "Or book a video appointment with the online police station, if you speak German, have an official ID, and live in the canton or it happened there.",
        "Oder im Online-Polizeiposten einen Videotermin buchen, wenn Sie Deutsch sprechen, einen amtlichen Ausweis haben und im Kanton wohnen oder der Tatort dort liegt.",
      ),
    ],
    next: t(
      "The police write down your report, question people where needed and report to the public prosecutor.",
      "Die Polizei hält die Anzeige schriftlich fest, befragt wo nötig Personen und rapportiert an die Staatsanwaltschaft.",
    ),
    links: [
      link(
        "Report online: Suisse ePolice",
        "Online anzeigen: Suisse ePolice",
        "https://www.suisse-epolice.ch/",
      ),
      link(
        "Online police station of the canton",
        "Online-Polizeiposten des Kantons",
        `${CANTON}/sicherheit-justiz/epolice.html`,
      ),
      link(
        "How to report an offence",
        "Strafanzeige erstatten",
        `${CANTON}/sicherheit-justiz/strafverfahren/strafanzeige-erstatten.html`,
      ),
    ],
    words:
      "stolen theft thief robbed bike wallet phone vandalism graffiti police report Diebstahl gestohlen geklaut Velodiebstahl Sachbeschädigung Anzeige Polizei",
    source: `${CANTON}/sicherheit-justiz/epolice.html`,
    readOn: "2026-12-26",
  },
  {
    id: "vehicle-inspection",
    topic: "everyday",
    title: t("Vehicle inspection (MFK)", "Fahrzeugprüfung (MFK)"),
    office: "Strassenverkehrsamt des Kantons Zürich",
    offices: ["strassenverkehrsamt"],
    body: t(
      "The date for the compulsory inspection comes by letter. You can move it online, by at most 2 months. Move or cancel at least 4 working days before, or you pay the inspection fee.",
      "Das Aufgebot zur obligatorischen Prüfung kommt per Brief. Sie können den Termin online um höchstens 2 Monate verschieben. Verschieben Sie oder melden Sie sich mindestens 4 Arbeitstage vorher ab, sonst müssen Sie die Prüfungsgebühr bezahlen.",
    ),
    bring: [
      t(
        "To move the date: the Stammnummer and Aufgebotsnummer from the letter",
        "Zum Verschieben: Stammnummer und Aufgebotsnummer aus dem Brief",
      ),
    ],
    steps: [
      t("Check the date in the letter.", "Den Termin im Brief prüfen."),
      t(
        "Does not suit you? Move it online. No Aufgebotsnummer in the letter: call 043 257 00 11 or write to dispo@stva.zh.ch.",
        "Passt er nicht? Online verschieben. Steht keine Aufgebotsnummer im Brief: 043 257 00 11 anrufen oder an dispo@stva.zh.ch schreiben.",
      ),
      t(
        "Take the vehicle in yourself, send someone, or have a garage do it. The TCS Sektion Zürich can also do the inspection.",
        "Das Fahrzeug selbst vorführen, jemanden beauftragen oder eine Garage schicken. Auch die TCS Sektion Zürich führt die Prüfung durch.",
      ),
      t(
        "Be on time: coming late counts as missing it.",
        "Pünktlich sein: Zu spät kommen zählt wie Fernbleiben.",
      ),
    ],
    links: [
      link(
        "Move your inspection date",
        "Prüfungstermin online verschieben",
        `${ROAD}/fahrzeuge-kontrollschilder/fahrzeugpruefungen/pruefungstermin-buchen.html`,
      ),
      link(
        "About the inspection",
        "Alles zur Fahrzeugprüfung",
        `${ROAD}/fahrzeuge-kontrollschilder/fahrzeugpruefungen.html`,
      ),
    ],
    words:
      "MOT car inspection roadworthiness test appointment postpone motorbike MFK Fahrzeugprüfung Motorfahrzeugkontrolle Aufgebot Termin verschieben Autoprüfung",
    source: `${ROAD}/fahrzeuge-kontrollschilder/fahrzeugpruefungen/pruefungstermin-buchen.html`,
    readOn: "2026-12-26",
  },
  {
    id: "lost-licence",
    topic: "everyday",
    title: t(
      "Driving licence: lost, damaged, old, or new address",
      "Führerausweis: verloren, defekt, alt oder neue Adresse",
    ),
    office: "Strassenverkehrsamt des Kantons Zürich",
    offices: ["strassenverkehrsamt"],
    body: t(
      "Lost or stolen: send the replacement form with a photo to the Strassenverkehrsamt. Moved within the canton: report your new address within 14 days.",
      "Verloren oder gestohlen: das Ersatzgesuch mit Foto beim Strassenverkehrsamt einreichen. Innerhalb des Kantons umgezogen: die neue Adresse innert 14 Tagen melden.",
    ),
    bring: [
      t("The filled-in and signed form", "Das ausgefüllte und unterschriebene Gesuch"),
      t(
        "A current passport photo on photo paper, or sent in digitally. A scanned or home-printed photo is not valid.",
        "Ein aktuelles Passfoto auf Fotopapier oder digital eingereicht. Gescannte oder selbst gedruckte Fotos sind ungültig.",
      ),
    ],
    steps: [
      t(
        "Lost or stolen: fill in the duplicate form and send it by post or take it to a counter. The old licence becomes invalid once you order the new one.",
        "Verloren oder gestohlen: das Gesuch für ein Duplikat ausfüllen und per Post schicken oder an den Schalter bringen. Mit der Bestellung wird der bisherige Ausweis ungültig.",
      ),
      t(
        "Damaged or coming apart: send the old card. It is free if only the film has come loose and the photo is current, otherwise CHF 20.",
        "Defekt oder Folie gelöst: den alten Ausweis einschicken. Gratis, wenn sich nur die Folie löst und das Foto aktuell ist, sonst Fr. 20.",
      ),
      t(
        "Still a blue paper licence: it had to be exchanged by 31 October 2024. You may still drive, but it no longer counts as proof. Exchange it, sending the original.",
        "Noch ein blauer Papierausweis: Er musste bis am 31. Oktober 2024 umgetauscht werden. Die Fahrberechtigung bleibt, als Legitimation gilt er nicht mehr. Lassen Sie ihn umtauschen und schicken Sie das Original mit.",
      ),
      t(
        "New address: report it online. Moved to another canton: contact the road traffic office there.",
        "Neue Adresse: online melden. In einen anderen Kanton gezogen: beim dortigen Strassenverkehrsamt melden.",
      ),
    ],
    links: [
      link(
        "Replace a lost or stolen licence",
        "Verlorenen Ausweis ersetzen",
        `${ROAD}/fuehrerausweis-fahren-lernen/fuehrerausweis-ersetzen.html`,
      ),
      link(
        "Report a new address",
        "Umzug melden",
        `${ROAD}/fahrzeuge-kontrollschilder/umzug-melden.html`,
      ),
      link(
        "Replace a damaged licence",
        "Defekten Ausweis erneuern",
        `${ROAD}/fuehrerausweis-fahren-lernen/neuen-fuehrerausweis-bestellen.html`,
      ),
      link(
        "Form for a blue paper licence",
        "Gesuch Umtausch blauer Ausweis",
        "https://www.zh.ch/content/dam/zhweb/bilder-dokumente/themen/mobilitaet/fuehrerausweis-fahren-lernen/ZFO093UNFA201902.pdf",
      ),
      link(
        "The federal rule on blue licences",
        "Bundesregel zu blauen Ausweisen",
        "https://www.astra.admin.ch/de/opera3",
      ),
    ],
    words:
      "lost driving licence stolen driver's license replacement broken card blue paper move address Führerschein verloren Führerausweis Duplikat Adressänderung blauer Ausweis",
    source: `${ROAD}/fuehrerausweis-fahren-lernen.html`,
    readOn: "2026-12-26",
  },
  {
    id: "gymnasium",
    topic: "family",
    title: t(
      "Entrance exam for Gymnasium, FMS or BMS (ZAP)",
      "Aufnahmeprüfung für Gymnasium, FMS oder BMS (ZAP)",
    ),
    office: "Mittelschul- und Berufsbildungsamt des Kantons Zürich",
    offices: ["mittelschul-und-berufsbildungsamt"],
    body: t(
      "Register online from 1 January 2027 to 10 February 2027; the deadline is binding. For the K+S Gymnasium Rämibühl it ends on 15 January 2027.",
      "Melden Sie sich vom 1. Januar 2027 bis 10. Februar 2027 online an; die Frist ist verbindlich. Für das K+S Gymnasium Rämibühl endet sie am 15. Januar 2027.",
    ),
    who: t(
      "Long Gymnasium: pupils in year 6 of primary school, born after 31 July 2012. FMS: pupils in year 3 of Sekundarschule A or B or with equal schooling, born after 30 June 2009. Other schools have their own conditions.",
      "Langgymnasium: Kinder der 6. Primarklasse, nach dem 31. Juli 2012 geboren. FMS: 3. Sekundarklasse A oder B oder gleichwertig, nach dem 30. Juni 2009 geboren. Für die anderen Schulen gelten eigene Bedingungen.",
    ),
    bring: [
      t(
        "The school report of the 1st semester of the current year (January report); it can be uploaded later, but before the deadline",
        "Das Zeugnis des 1. Semesters (Januarzeugnis); es kann später, aber vor Fristende, hochgeladen werden",
      ),
      t(
        "From Sekundarschule B to FMS or BMS: a written recommendation of the class teacher",
        "Aus der Sekundarschule B für FMS oder BMS: eine schriftliche Empfehlung der Klassenlehrperson",
      ),
    ],
    steps: [
      t(
        "Register for an account on the ZAP page (open since 1 September); the login comes by email.",
        "Auf der ZAP-Seite registrieren (seit 1. September möglich); die Zugangsdaten kommen per E-Mail.",
      ),
      t(
        "Sign up at the school you choose, upload the report and pay. A disability allowance (Nachteilsausgleich) is asked for at the same time.",
        "Bei der gewünschten Schule anmelden, Zeugnis hochladen und bezahlen. Den Nachteilsausgleich gleichzeitig beantragen.",
      ),
      t(
        "Sit the exam in March 2027: Gymnasium on 8 March, FMS and BM 1 on 10 March, BM 2 on 20 March (some three-semester BM 2 courses differ).",
        "Prüfung im März 2027: Gymnasium am 8. März, FMS und BM 1 am 10. März, BM 2 am 20. März (bei dreisemestrigen BM-2-Lehrgängen teils anders).",
      ),
      t(
        "Passed but not going? You must cancel within the time in the decision letter.",
        "Bestanden, aber Sie treten nicht ein? Innert der Frist im Entscheidbrief abmelden.",
      ),
    ],
    fee: t(
      "CHF 50, once per school year, not refunded",
      "Fr. 50, einmal pro Schuljahr, nicht rückerstattbar",
    ),
    time: t("1 January to 10 February 2027", "1. Januar bis 10. Februar 2027"),
    links: [
      link("The exam for each school type", "Die Prüfung nach Schultyp", `${EXAM}.html`),
      link("Long Gymnasium", "Langgymnasium", `${EXAM}/pruefung-fuer-das-langgymnasium.html`),
      link("Short Gymnasium", "Kurzgymnasium", `${EXAM}/pruefung-fuer-das-kurzgymnasium.html`),
      link("FMS", "Fachmittelschule", `${EXAM}/pruefung-fuer-die-fachmittelschule.html`),
      link(
        "Vocational baccalaureate (BMS)",
        "Berufsmaturität (BMS)",
        `${EXAM}/pruefung-fuer-die-berufsmaturitaetsschule.html`,
      ),
    ],
    words:
      "gymnasium entrance exam gymi high school baccalaureate Gymiprüfung Gymi Aufnahmeprüfung ZAP Matura Mittelschule Berufsmatura Fachmittelschule",
    source: `${EXAM}/pruefung-fuer-das-langgymnasium.html`,
    readOn: "2026-12-26",
  },
  {
    id: "protection",
    topic: "family",
    title: t(
      "A child or adult needs protection (KESB)",
      "Ein Kind oder Erwachsener braucht Schutz (KESB)",
    ),
    office: "Kindes- und Erwachsenenschutzbehörde (KESB)",
    offices: [],
    body: t(
      "If a child or an adult is at risk and needs help, anyone can report it to the KESB responsible for where that person lives. In immediate danger call 117.",
      "Ist ein Kind oder ein Erwachsener gefährdet und braucht Hilfe, kann jede Person das der KESB am Wohnsitz melden. Bei unmittelbarer Gefahr 117 anrufen.",
    ),
    who: t(
      "Anyone may report. Authorities, offices and courts must.",
      "Jede Person darf melden. Behörden, Ämter und Gerichte müssen es.",
    ),
    steps: [
      t(
        "Talk to the person first and offer help, if you can. Free advice: for families at a kjz (youth and family centre), for adults at the social services of the commune.",
        "Wenn möglich zuerst mit der Person sprechen und Hilfe anbieten. Kostenlose Beratung: für Familien im kjz, für Erwachsene beim Sozialdienst der Wohngemeinde.",
      ),
      t(
        "That is not enough: find the responsible KESB and send it a report (Gefährdungsmeldung). Describe what you saw.",
        "Reicht das nicht: die zuständige KESB suchen und eine Gefährdungsmeldung einreichen. Beschreiben Sie, was Sie beobachtet haben.",
      ),
      t(
        "For a relative who can no longer manage their affairs, ask the same KESB for a Beistand (a person appointed to help and act for them).",
        "Kann eine angehörige Person ihre Angelegenheiten nicht mehr besorgen, bei derselben KESB eine Beistandschaft anregen.",
      ),
      t(
        "The KESB investigates. The person concerned is informed and can state their view. A measure is ordered only if family, friends and voluntary help are not enough.",
        "Die KESB klärt ab. Die betroffene Person wird informiert und kann sich äussern. Eine Massnahme gibt es nur, wenn Familie, Nahestehende und freiwillige Angebote nicht genügen.",
      ),
    ],
    fee: t(
      "Procedures usually cost CHF 200 to 10,000. People without means can ask to be let off.",
      "Verfahren kosten in der Regel Fr. 200 bis 10'000. Wer nicht genug Mittel hat, kann den Erlass beantragen.",
    ),
    next: t(
      "A KESB decision can be appealed; the decision says how.",
      "Gegen Entscheide der KESB kann ein Rechtsmittel erhoben werden; wie, steht im Entscheid.",
    ),
    law: federal("210", "314c", "443"),
    links: [
      link(
        "Find your KESB",
        "Die zuständige KESB finden",
        "https://kpv-zh.ch/standorte-uebersicht/",
      ),
      link(
        "Child and adult protection in the canton",
        "Kindes- und Erwachsenenschutz im Kanton",
        `${CANTON}/familie/kindes-und-erwachsenenschutz.html`,
      ),
      link(
        "Procedure and fees (KESB of the city of Zürich)",
        "Verfahren und Gebühren (KESB der Stadt Zürich)",
        "https://www.stadt-zuerich.ch/de/lebenslagen/kindes-und-erwachsenenschutz/verfahren-rechtsschutz.html",
      ),
    ],
    words:
      "guardian guardianship child abuse neglect elderly dementia cannot manage worried relative KESB Beistand Beistandschaft Gefährdungsmeldung Vormund Vernachlässigung",
    source: `${CANTON}/familie/kindes-und-erwachsenenschutz.html`,
    readOn: "2026-12-26",
  },
  {
    id: "land-register",
    topic: "home",
    title: t(
      "Land register: extract, and who owns a plot",
      "Grundbuch: Auszug und Eigentümerauskunft",
    ),
    office: "Notariat und Grundbuchamt",
    offices: [],
    body: t(
      "Who owns a plot in the canton you can look up free of charge on the canton's map. An extract from the register you order online from the notary's office of the area.",
      "Wem ein Grundstück im Kanton gehört, sehen Sie kostenlos auf der Karte des Kantons. Einen Grundbuchauszug bestellen Sie online beim Notariat des Amtskreises.",
    ),
    who: t(
      "Owners get their own extract. Anybody else needs the owner's authority or has to show an interest; the owner's name alone is open to all.",
      "Eigentümerinnen und Eigentümer erhalten den Auszug für ihr Grundstück. Andere brauchen eine Vollmacht oder müssen ein Interesse nachweisen; der Name allein ist öffentlich.",
    ),
    steps: [
      t(
        "Only the owner's name: open the map “Eigentumsauskunft”, click the plot and confirm with the code sent to a Swiss mobile number.",
        "Nur der Name: die Karte «Eigentumsauskunft» öffnen, das Grundstück anklicken und mit dem Code bestätigen, der auf eine Schweizer Mobilnummer kommt.",
      ),
      t(
        "An extract: fill in the order form and say what it is for, such as a sale or a mortgage.",
        "Ein Auszug: das Bestellformular ausfüllen und den Zweck angeben, etwa Verkauf oder Hypothek.",
      ),
      t(
        "Ask first what it costs: a detailed extract can be expensive.",
        "Vorher nach den Kosten fragen: Ein ausführlicher Auszug kann teuer sein.",
      ),
    ],
    law: federal("210", "970"),
    links: [
      link(
        "Order an extract",
        "Auszug bestellen",
        "https://www.notariate-zh.ch/de/grundbuch/auszugsbestellung",
      ),
      link(
        "Who owns a plot",
        "Eigentumsabfrage",
        "https://www.notariate-zh.ch/de/grundbuch/elektronische-eigentumsabfrage",
      ),
    ],
    words:
      "land register extract owner property plot house mortgage deed notary Grundbuchauszug Grundbuch Eigentümer Grundstück Notariat Hypothek Schuldbrief",
    source: "https://www.notariate-zh.ch/de/grundbuch/auszugsbestellung",
    readOn: "2026-12-28",
  },
];
