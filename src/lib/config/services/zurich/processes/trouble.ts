/** When something is wrong now: a crisis, a fine, noise at night. */
import { CITY_PAGES, link, t, type Process } from "./shape";

const LAW = `${CITY_PAGES}/lebenslagen/einwohner-services/rechtspflege/strafbefehl-und-einsprache`;
const LIVING = `${CITY_PAGES}/stadtleben/zusammenleben/oeffentlicher-raum/nachbarschaft-nachtleben`;

export const TROUBLE: readonly Process[] = [
  {
    id: "crisis",
    topic: "everyday",
    title: t("Help in a crisis, day and night", "Hilfe in einer Krise, Tag und Nacht"),
    office: "Die Dargebotene Hand (143)",
    offices: [],
    body: t(
      "You do not have to carry this alone. Call 143: someone listens now, at any hour. If a life is in danger, call 144.",
      "Sie müssen das nicht allein tragen. Rufen Sie 143 an: Jemand hört Ihnen jetzt zu, zu jeder Stunde. Ist ein Leben in Gefahr, rufen Sie 144 an.",
    ),
    who: t(
      "Everyone in Switzerland who cannot go on or is worried about someone.",
      "Alle in der Schweiz, die nicht mehr weiterwissen oder sich um jemanden sorgen.",
    ),
    steps: [
      t(
        "Call 143, day and night, or write to them on 143.ch. In English: 0800 143 000, from 6 to 11 in the evening.",
        "143 anrufen, rund um die Uhr, oder auf 143.ch schreiben. Auf Englisch: 0800 143 000, von 6 bis 11 Uhr abends.",
      ),
      t(
        "Children and young people: call or write to 147, day and night, free and confidential.",
        "Kinder und Jugendliche: 147 anrufen oder schreiben, rund um die Uhr, kostenlos und vertraulich.",
      ),
      t(
        "Stay with someone, or ask someone to come to you, until it is easier.",
        "Bleiben Sie bei jemandem, oder bitten Sie jemanden zu sich, bis es leichter wird.",
      ),
    ],
    links: [
      link(
        "Phone, chat and email: 143.ch",
        "Telefon, Chat und Mail: 143.ch",
        "https://www.143.ch/",
      ),
      link("For young people: 147.ch", "Für junge Menschen: 147.ch", "https://www.147.ch/de/"),
      link(
        "What helps, for you and those around you",
        "Was hilft, für Sie und Ihr Umfeld",
        "https://www.reden-kann-retten.ch/",
      ),
    ],
    words:
      "suicide suicidal depressed desperate hopeless crisis helpline Suizid Selbstmord verzweifelt Krise Sorgentelefon",
    source: "https://www.bag.admin.ch/de/suizidpraevention",
  },
  {
    id: "fine",
    topic: "everyday",
    title: t("A fine: pay it or contest it", "Eine Busse: bezahlen oder sich wehren"),
    office: "Stadtpolizei Zürich, Zentralstelle für Verkehrs- und Ordnungsbussen",
    offices: ["stadtpolizei"],
    body: t(
      "You have 30 days to pay a fine from the city police, or to object. Paying ends the matter: after that you can no longer object.",
      "Für eine Busse der Stadtpolizei haben Sie 30 Tage Zeit: bezahlen oder einen Einwand erheben. Mit dem Bezahlen ist die Sache abgeschlossen, danach ist kein Einwand mehr möglich.",
    ),
    who: t(
      "Everyone fined by the Stadtpolizei Zürich, for parking, speed or a red light for example. A fine from the canton's police goes through the canton's own portal.",
      "Alle, die von der Stadtpolizei Zürich gebüsst wurden, etwa für Parkieren, Tempo oder Rotlicht. Bussen der Kantonspolizei laufen über deren eigenes Portal.",
    ),
    bring: [t("The fine or the letter about it", "Die Busse oder die Übertretungsanzeige")],
    steps: [
      t(
        "Agree with it? Pay within 30 days, in the city's fines portal or with the payment slip.",
        "Einverstanden? Innert 30 Tagen bezahlen, im Bussenportal der Stadt oder mit dem Einzahlungsschein.",
      ),
      t(
        "Someone else was driving? Have the fine transferred to them in the portal, within the same 30 days.",
        "Jemand anderes ist gefahren? Die Busse im Portal auf diese Person umschreiben lassen, innert derselben 30 Tage.",
      ),
      t(
        "Think it is wrong? Object in the portal or in writing to the Stadtpolizei, within the same 30 days and with your reasons. Do not pay first.",
        "Die Busse ist falsch? Im Portal oder schriftlich bei der Stadtpolizei Einwand erheben, innert derselben 30 Tage und mit Begründung. Bezahlen Sie vorher nicht.",
      ),
      t(
        "A Strafbefehl from the Stadtrichteramt came? Object within 10 calendar days of receiving it; you need not give reasons. After that the fine and the costs are due.",
        "Es kam ein Strafbefehl vom Stadtrichteramt? Innert 10 Kalendertagen nach Erhalt Einsprache erheben; eine Begründung braucht es nicht. Danach sind Busse und Kosten geschuldet.",
      ),
    ],
    time: t("30 days; 10 days for a Strafbefehl", "30 Tage; bei einem Strafbefehl 10 Tage"),
    next: t(
      "If a fine is not paid, a letter with a payment slip follows, then a Strafbefehl with costs. The Stadtrichteramt accepts instalments, from CHF 50 a month.",
      "Wird eine Busse nicht bezahlt, folgen eine Übertretungsanzeige mit Einzahlungsschein und dann ein Strafbefehl mit Kosten. Beim Stadtrichteramt sind Raten möglich, ab Fr. 50 im Monat.",
    ),
    links: [
      link(
        "Pay, transfer or contest a fine",
        "Busse bezahlen, umschreiben, Einwand erheben",
        `${CITY_PAGES}/stadtleben/sicherheit/online-polizeiposten.html`,
      ),
      link("The Strafbefehl and how to object", "Strafbefehl und Einsprache", `${LAW}.html`),
      link(
        "Fines from the canton's police",
        "Bussen der Kantonspolizei",
        "https://bussen.kapo.zh.ch/login/help",
      ),
    ],
    words:
      "parking fine speeding ticket fined penalty red light Busse Parkbusse gebüsst Bussenzettel Strafzettel Strafbefehl geblitzt Bussenportal",
    source: `${CITY_PAGES}/stadtleben/sicherheit/online-polizeiposten.html`,
  },
  {
    id: "noise",
    topic: "home",
    title: t("Noise at night", "Lärm in der Nacht"),
    office: "Stadtpolizei Zürich, Fachgruppe Lärmschutz",
    offices: ["stadtpolizei", "umwelt-und-gesundheitsschutz"],
    body: t(
      "The night's rest is from 22:00 to 7:00; in summer time on Fridays and Saturdays from 23:00. Talk to whoever makes the noise first; the police can always be called on 117.",
      "Die Nachtruhe dauert von 22 bis 7 Uhr, während der Sommerzeit am Freitag und Samstag ab 23 Uhr. Sprechen Sie zuerst mit den Verursachenden; die Polizei ist immer über 117 erreichbar.",
    ),
    steps: [
      t(
        "A neighbour: tell them first. If it goes on, or talking is not possible, report it to the landlord or the property management.",
        "Nachbarn: zuerst ansprechen. Hält es an oder ist kein Gespräch möglich, melden Sie es der Verwaltung oder dem Vermieter.",
      ),
      t(
        "A bar or restaurant: call the people who run it. The police can close it for that night.",
        "Bar oder Restaurant: die Verantwortlichen anrufen. Die Polizei kann den Betrieb für die betreffende Nacht schliessen.",
      ),
      t(
        "People in a park or a square: sip züri, the city's team for public places, settles conflicts there.",
        "Leute im Park oder auf einem Platz: Die sip züri schlichtet Konflikte im öffentlichen Raum.",
      ),
      t(
        "A ventilation, heating or cooling system: Umwelt- und Gesundheitsschutz, during office hours.",
        "Lüftung, Heizung oder Klimaanlage: Umwelt- und Gesundheitsschutz, während der Bürozeiten.",
      ),
      t(
        "It does not stop tonight: call the police, 117. At weekends it can take up to an hour.",
        "Es hört heute Nacht nicht auf: Polizei anrufen, 117. Am Wochenende kann es bis zu einer Stunde dauern.",
      ),
    ],
    next: t(
      "Calls to 117 are recorded and followed up by the police's noise team. If you report someone formally, you may be called as a witness.",
      "Anrufe auf 117 werden festgehalten und von der Fachgruppe Lärmschutz weiterbearbeitet. Wenn Sie Anzeige erstatten, können Sie als Zeugin oder Zeuge vorgeladen werden.",
    ),
    links: [
      link("What to do about noise", "Was tun bei Lärm?", `${LIVING}/laerm.html`),
      link("The rules", "Die Regeln", `${LIVING}/was-ist-erlaubt.html`),
    ],
    words:
      "noise noisy loud neighbour neighbor party music night sleep Lärm laut lärmig Nachbar Nachbarn Nachtruhe Ruhestörung Musik",
    source: `${LIVING}/laerm.html`,
  },
];
