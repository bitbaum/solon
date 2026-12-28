/**
 * Vaduz: what the commune itself decides and offers. What the country decides
 * is in life.ts and work.ts and holds here too. Facts from the commune's own
 * pages and Liechtenstein's law, read on 2026-12-28.
 */
import type { LifeEvent } from "../life-event";
import { FOUNDING } from "./founding";
import {
  ABROAD,
  AWAY,
  COUNTRY,
  endLease,
  FREE,
  HANDOVER,
  HERE,
  movingQuestions,
  OTHER,
  OWN,
  TELL_OTHERS,
} from "../moving";
import { INCREASE, landlordQuestions, NOTICE } from "../landlord";
import { link, t, type Process } from "../process";
import {
  CANNOT_PAY,
  instalments,
  LATE,
  moreTime,
  NOT_READY,
  TAX_QUESTIONS,
  tooLate,
} from "../tax-time";
import type { Office } from "../zurich/parse";

const VADUZ = "https://www.vaduz.li";
const DESK = `${VADUZ}/politik-verwaltung/verwaltung/abteilungen/einwohnerkontrolle`;
const TAX = `${VADUZ}/politik-verwaltung/verwaltung/bereiche/steuern`;
const POLICE = `${VADUZ}/politik-verwaltung/verwaltung/bereiche/gemeindepolizei`;
const BUILDING = `${VADUZ}/politik-verwaltung/verwaltung/abteilungen/baurecht-und-raumplanung`;
const SUPPORT = `${VADUZ}/service/foerderungen`;
const VENUES = `${VADUZ}/politik-verwaltung/verwaltung/abteilungen/veranstaltungsstaetten`;
const WASTE = `${VADUZ}/wohnen-umwelt/abfallentsorgung`;
const PARKING = `${VADUZ}/wohnen-umwelt/umwelt-mobilitaet/parken-ladestationen`;
const LLV = "https://www.llv.li/de";
const PERMITS = `${LLV}/landesverwaltung/auslaender-und-passamt/dienstleistungen/meldepflichten`;
const ARRIVING = `${PERMITS}/bei-zuzug-aus-dem-ausland-und-ummeldung-im-inland`;
const DOG_LAW = "https://www.gesetze.li/konso/html/1992056000";
const LEASE_LAW = "https://www.gesetze.li/konso/html/1003001000";
const READ_ON = "2026-12-28";

const RESIDENTS = "Einwohnerkontrolle Vaduz";
const TAX_NAME = "Steuern, Gemeinde Vaduz";
const TOWN_HALL = "Gemeinde Vaduz, Rathaus";
const HOURS = t(
  "Rathaus, Städtle 6: Monday to Friday, 8:00 to 11:30 and 13:30 to 17:00. Phone +423 237 78 78.",
  "Rathaus, Städtle 6: Montag bis Freitag, 8.00 bis 11.30 und 13.30 bis 17.00 Uhr. Telefon +423 237 78 78.",
);

export const VADUZ_OWN: readonly Process[] = [
  {
    id: "vaduz-move",
    topic: "residence",
    title: t("Registering, moving, leaving in Vaduz", "In Vaduz anmelden, umziehen, abmelden"),
    office: RESIDENTS,
    offices: ["vaduz-einwohnerkontrolle", "li-auslaender-und-passamt"],
    body: t(
      "Register in person at the residents' office in the Rathaus when you move to Vaduz, and tell it your new address when you move within Vaduz. Foreign citizens have eight days. Leaving the country: deregister at least eight days before.",
      "Melden Sie sich beim Zuzug nach Vaduz persönlich bei der Einwohnerkontrolle im Rathaus an, und bei einem Umzug in Vaduz melden Sie ihr die neue Adresse. Ausländische Staatsangehörige haben acht Tage Zeit. Wegzug ins Ausland: mindestens acht Tage vorher abmelden.",
    ),
    who: t(
      "Everyone who moves to, within or away from Vaduz. The eight days for arriving and moving are the rule for foreign citizens; for Liechtenstein citizens the commune names none.",
      "Alle, die nach, in oder aus Vaduz ziehen. Die acht Tage bei Zuzug und Umzug gelten für ausländische Staatsangehörige; für Liechtensteiner nennt die Gemeinde keine Frist.",
    ),
    steps: [
      t(
        "Moving to Vaduz: go to the residents' office in person.",
        "Zuzug nach Vaduz: persönlich bei der Einwohnerkontrolle vorsprechen.",
      ),
      t(
        "From abroad, as a foreign citizen: then go to the Ausländer- und Passamt in person as well, both within eight days.",
        "Aus dem Ausland, als ausländische Person: danach auch persönlich zum Ausländer- und Passamt, beides innert acht Tagen.",
      ),
      t(
        "Moving within Vaduz: report the new address to the residents' office.",
        "Umzug innerhalb von Vaduz: die neue Adresse der Einwohnerkontrolle melden.",
      ),
      t(
        "To another commune in Liechtenstein: register there.",
        "In eine andere Gemeinde Liechtensteins: dort anmelden.",
      ),
      t(
        "Leaving the country: deregister at least eight days before. Foreign citizens hand in their residence card.",
        "Wegzug ins Ausland: mindestens acht Tage vorher abmelden. Ausländische Staatsangehörige geben den Aufenthaltsausweis ab.",
      ),
    ],
    time: t(
      "Foreign citizens within eight days; leaving the country, at least eight days before",
      "Ausländische Staatsangehörige innert acht Tagen; Wegzug ins Ausland mindestens acht Tage vorher",
    ),
    next: HOURS,
    links: [
      link("Residents' office", "Einwohnerkontrolle", DESK),
      link("Rules for foreign citizens", "Regeln für ausländische Staatsangehörige", ARRIVING),
      link("Leaving the country", "Wegzug ins Ausland", `${PERMITS}/bei-wegzug-ins-ausland`),
    ],
    words:
      "moving house change of address register deregister Umzug Zuzug Wegzug Anmeldung Abmeldung Zügeln Adressänderung Einwohnerkontrolle",
    source: DESK,
    readOn: READ_ON,
  },
  {
    id: "vaduz-certificates",
    topic: "everyday",
    title: t("Certificate of residence or of life", "Wohnsitzbestätigung oder Lebensbestätigung"),
    office: RESIDENTS,
    offices: ["vaduz-einwohnerkontrolle"],
    body: t(
      "The residents' office confirms that you live in Vaduz, or for a pension fund that you are alive.",
      "Die Einwohnerkontrolle bestätigt, dass Sie in Vaduz wohnen, oder für eine Pensionskasse, dass Sie leben.",
    ),
    steps: [
      t(
        "Ask at the desk in the Rathaus, or write to einwohnerkontrolle@vaduz.li what it is for.",
        "Am Schalter im Rathaus verlangen oder an einwohnerkontrolle@vaduz.li schreiben, wofür Sie sie brauchen.",
      ),
    ],
    next: HOURS,
    links: [link("Residents' office", "Einwohnerkontrolle", DESK)],
    words: "proof of residence Wohnsitzbescheinigung Bestätigung Lebensbescheinigung Rente",
    source: DESK,
    readOn: READ_ON,
  },
  {
    id: "vaduz-dog",
    topic: "everyday",
    title: t("Registering a dog", "Hund anmelden"),
    office: "Gemeindeverwaltung Vaduz",
    offices: ["vaduz-rathaus"],
    body: t(
      "Report every dog older than three months to the commune. A new address or name, a dog bought, sold, lost or dead: report it within 10 days.",
      "Melden Sie jeden Hund, der älter als drei Monate ist, der Gemeinde. Neue Adresse oder neuer Name, Kauf, Verkauf, Verlust oder Tod des Hundes: innert 10 Tagen melden.",
    ),
    who: t("Dog owners who live in Vaduz.", "Hundehalter*innen mit Wohnsitz in Vaduz."),
    bring: [
      t("The dog's own pass (Hundeausweis)", "Hundeausweis"),
      t("Proof of liability insurance", "Nachweis der Haftpflichtversicherung"),
    ],
    steps: [
      t(
        "Show both papers to the commune in the Rathaus.",
        "Beide Unterlagen der Gemeinde im Rathaus vorlegen.",
      ),
      t(
        "A breed counted as potentially dangerous needs a permit from the food and veterinary office before you get the dog.",
        "Für einen potentiell gefährlichen Hund braucht es vor der Anschaffung eine Bewilligung des Amtes für Lebensmittelkontrolle und Veterinärwesen.",
      ),
    ],
    time: t("Within 10 days of a change", "Innert 10 Tagen nach einer Änderung"),
    next: HOURS,
    links: [
      link("The law on dogs (Art. 6 and 9)", "Hundegesetz (Art. 6 und 9)", DOG_LAW),
      link("Contact in the Rathaus", "Kontakt im Rathaus", DESK),
    ],
    words: "dog puppy Hund Hundesteuer Hundeausweis Hundehaltung",
    source: DOG_LAW,
    readOn: READ_ON,
  },
  {
    id: "vaduz-tax",
    topic: "money",
    title: t(
      "Tax: more time, instalments, advance payment",
      "Steuern: Fristerstreckung, Raten, Vorauszahlung",
    ),
    office: TAX_NAME,
    offices: ["vaduz-steuern"],
    body: t(
      "The commune's tax office gives more time for the tax return, agrees instalments and takes advance payments. It also helps you fill in the return.",
      "Die Steuerabteilung der Gemeinde gewährt mehr Zeit für die Steuererklärung, vereinbart Raten und nimmt Vorauszahlungen an. Sie hilft auch beim Ausfüllen.",
    ),
    who: t("Everyone who pays tax in Vaduz.", "Alle, die in Vaduz Steuern zahlen."),
    steps: [
      t(
        "More time: ask in writing, with a reason, before the date on the return. At most five months. For more than one month you first pay 80% of last year's tax.",
        "Mehr Zeit: vor dem Datum auf der Steuererklärung schriftlich und mit Begründung verlangen. Höchstens fünf Monate. Für mehr als einen Monat zahlen Sie zuerst 80 % der Vorjahressteuer.",
      ),
      t(
        "It counts only once the commune has confirmed it in writing.",
        "Sie gilt erst, wenn die Gemeinde sie schriftlich bestätigt hat.",
      ),
      t(
        "Cannot pay at once: propose up to 12 instalments online. Late interest is 4%.",
        "Nicht alles auf einmal zahlbar: online bis zu 12 Raten vorschlagen. Der Verzugszins beträgt 4 %.",
      ),
      t(
        "The online form for more time was switched off when we looked: write to steuern@vaduz.li or go to the Rathaus.",
        "Das Online-Formular für die Fristerstreckung war bei unserem Besuch abgeschaltet: an steuern@vaduz.li schreiben oder ins Rathaus gehen.",
      ),
    ],
    next: HOURS,
    remedy: "tax",
    links: [link("Tax office and its forms", "Steuern und Formulare", TAX)],
    words:
      "tax return deadline extension instalment cannot pay Steuererklärung Fristverlängerung Fristerstreckung Ratenzahlung Abzahlung Vorauszahlung",
    source: TAX,
    readOn: READ_ON,
  },
  {
    id: "vaduz-rooms",
    topic: "everyday",
    title: t("Renting a hall from the commune", "Saal der Gemeinde mieten"),
    office: "Veranstaltungsstätten Vaduz",
    offices: [],
    body: t(
      "You can rent the Vaduzer-Saal, the Spoerry multi-purpose hall, the Rathaussaal and the Rathausplatz for events.",
      "Der Vaduzer-Saal, die Mehrzweckhalle Spoerry, der Rathaussaal und der Rathausplatz können für Veranstaltungen gemietet werden.",
    ),
    steps: [
      t(
        "Look at the rooms, from the seminar room to the big hall, on vaduzer-saal.li.",
        "Die Räume ansehen, vom Seminarraum bis zum grossen Saal, auf vaduzer-saal.li.",
      ),
      t(
        "Read the rules of use (Benutzungsrichtlinie) and ask the commune whether your day is free.",
        "Die Benutzungsrichtlinie lesen und die Gemeinde fragen, ob Ihr Datum frei ist.",
      ),
    ],
    links: [
      link("The rooms", "Die Räume", "https://www.vaduzer-saal.li/"),
      link("Whom to ask, and the rules", "Kontakt und Benutzungsrichtlinie", VENUES),
    ],
    words:
      "rent hire room hall venue party event meeting Raum mieten Saal Vaduzer-Saal Rathaussaal Spoerry Veranstaltung Fest",
    source: VENUES,
    readOn: READ_ON,
  },
  {
    id: "vaduz-tax-papers",
    topic: "money",
    title: t(
      "Proof of income, copy of a tax return",
      "Erwerbsbescheinigung, Kopie der Steuererklärung",
    ),
    office: TAX_NAME,
    offices: ["vaduz-steuern"],
    body: t(
      "Order online what a nursery, a housing allowance or a maternity allowance asks for: proof of income, a copy of your return or your bill, or an extract from the land survey (Katasterauszug).",
      "Bestellen Sie online, was Kita, Mietbeihilfe oder Mutterschaftszulage verlangen: Erwerbsbescheinigung, Kopie von Steuererklärung oder Rechnung, oder einen Katasterauszug.",
    ),
    fee: t("Copies of older years: CHF 15", "Kopien älterer Jahre: Fr. 15"),
    steps: [
      t(
        "Choose the paper in the online form and say what it is for.",
        "Im Online-Formular das Dokument wählen und den Zweck angeben.",
      ),
    ],
    links: [link("Order online", "Online bestellen", TAX)],
    words:
      "income certificate proof of income Erwerbsbescheinigung Einkommensnachweis Steuerrechnung Kataster Kita Mietbeihilfe",
    source: TAX,
    readOn: READ_ON,
  },
  {
    id: "vaduz-support-travel",
    topic: "money",
    title: t(
      "Half your bus or bike pass paid",
      "Bus- oder Bike-Abo: die Hälfte zahlt die Gemeinde",
    ),
    office: "Gemeinde Vaduz",
    offices: ["vaduz-rathaus"],
    body: t(
      "Vaduz pays 50% of a yearly LIEmobil bus pass and of a yearly LIEbike pass. Apply online with the receipt.",
      "Vaduz übernimmt 50 % eines LIEmobil-Jahresabonnements und eines LIEbike-Jahresabonnements. Online mit dem Beleg beantragen.",
    ),
    who: t("Everyone who lives in Vaduz.", "Alle mit Wohnsitz in Vaduz."),
    bring: [t("The receipt for the pass", "Beleg für das Abonnement")],
    steps: [
      t("Buy the yearly pass.", "Das Jahresabonnement kaufen."),
      t(
        "Fill in the online form, attach the receipt and give your account.",
        "Das Online-Formular ausfüllen, den Beleg anhängen und das Konto angeben.",
      ),
    ],
    links: [
      link("Bus pass", "Bus-Abonnement", `${SUPPORT}/bus-abonnemente`),
      link("Bike pass", "Bike-Abonnement", `${SUPPORT}/bike-abonnemente`),
    ],
    words: "bus pass public transport subsidy bicycle LIEmobil LIEbike Förderung Abo Velo öV",
    source: `${SUPPORT}/bus-abonnemente`,
    readOn: READ_ON,
  },
  {
    id: "vaduz-support-leisure",
    topic: "money",
    title: t("Money back for sport, music and clubs", "Geld zurück für Sport, Musik und Vereine"),
    office: "Gemeinde Vaduz",
    offices: ["vaduz-rathaus"],
    body: t(
      "Vaduz pays back up to CHF 150 a year for sport and up to CHF 150 a year for culture: gym, sports club, music or art lessons, membership of a cultural club.",
      "Vaduz erstattet bis Fr. 150 pro Jahr für Sport und bis Fr. 150 pro Jahr für Kultur: Fitnessabo, Sportverein, Musik- oder Kunstunterricht, Mitgliedschaft in einem Kulturverein.",
    ),
    who: t(
      "Everyone from the age of 3 who lives in Vaduz. The offer has to be in Liechtenstein.",
      "Alle ab 3 Jahren mit Wohnsitz in Vaduz. Das Angebot muss aus Liechtenstein sein.",
    ),
    bring: [
      t("Receipts in the name of the person", "Belege auf den Namen der Person"),
      t(
        "A bank account in Liechtenstein or Switzerland, not a joint one",
        "Ein Konto in Liechtenstein oder der Schweiz, kein Gemeinschaftskonto",
      ),
    ],
    steps: [
      t(
        "Collect the year's receipts: each fund pays each person once a year.",
        "Die Belege des Jahres sammeln: Jede Förderung zahlt pro Person einmal im Jahr.",
      ),
      t(
        "Send them with the online form, by 15 January for the year before.",
        "Mit dem Online-Formular einreichen, fürs Vorjahr bis 15. Januar.",
      ),
    ],
    time: t("Paid by the end of the following month", "Auszahlung bis Ende des Folgemonats"),
    links: [
      link("Sport", "Vadoz macht fit", `${SUPPORT}/vadoz-macht-fit`),
      link("Culture", "Vadoz lebt Kultur", `${SUPPORT}/vadoz-lebt-kultur`),
    ],
    words:
      "gym fitness sport club music lessons subsidy refund Förderung Verein Musikschule Fitnessabo Vadoz macht fit",
    source: `${SUPPORT}/vadoz-macht-fit`,
    readOn: READ_ON,
  },
  {
    id: "vaduz-flat",
    topic: "home",
    title: t("Renting a flat from the commune", "Eine Wohnung der Gemeinde mieten"),
    office: "Liegenschaftsverwaltung Vaduz",
    offices: ["vaduz-rathaus"],
    body: t(
      "The commune lets flats of its own. Apply with its online form.",
      "Die Gemeinde vermietet eigene Wohnungen. Bewerben Sie sich mit dem Online-Formular.",
    ),
    bring: [
      t("A recent extract from the debt register", "Aktueller Betreibungsauszug"),
      t("Proof of income", "Einkommensbestätigung"),
    ],
    steps: [
      t(
        "Fill in the application and attach both papers.",
        "Die Mietanfrage ausfüllen und beide Unterlagen anhängen.",
      ),
    ],
    links: [
      link("Apply for a flat", "Mietanfrage", `${VADUZ}/wohnen-umwelt/wohnen-bauen/mietanfragen`),
    ],
    words: "apartment rent housing social flat Wohnung mieten Gemeindewohnung Mietanfrage",
    source: `${VADUZ}/wohnen-umwelt/wohnen-bauen/mietanfragen`,
    readOn: READ_ON,
  },
  {
    id: "vaduz-building",
    topic: "home",
    title: t(
      "Building in Vaduz: zones, grants, advice",
      "Bauen in Vaduz: Zonen, Förderung, Beratung",
    ),
    office: "Baurecht und Raumplanung Vaduz",
    offices: ["vaduz-bauen"],
    body: t(
      "The commune's zone plan and building rules say what may be built on a plot. Ask its building office first; the permit itself comes from the country's office.",
      "Zonenplan und Bauordnung der Gemeinde sagen, was auf einem Grundstück gebaut werden darf. Fragen Sie zuerst die Bauverwaltung; die Bewilligung selbst kommt vom Land.",
    ),
    fee: t(
      "Energy advice is paid up to CHF 300 for homes, CHF 500 for firms",
      "Energieberatung bis Fr. 300 für Private, Fr. 500 für Firmen bezahlt",
    ),
    steps: [
      t(
        "Talk to the building office, Zollstrasse 56, phone +423 237 78 70.",
        "Mit der Bauverwaltung sprechen, Zollstrasse 56, Telefon +423 237 78 70.",
      ),
      t(
        "Ask for the grants before you order the work.",
        "Nach den Förderungen fragen, bevor Sie Arbeiten vergeben.",
      ),
      t(
        "Send the application with the country's forms.",
        "Das Baugesuch mit den Formularen des Landes einreichen.",
      ),
    ],
    links: [
      link(
        "Planning and building",
        "Planen und Bauen",
        `${VADUZ}/wohnen-umwelt/wohnen-bauen/planen-bauen`,
      ),
      link("Building grants", "Bauförderungen", `${SUPPORT}/baufoerderungen`),
      link("Energy advice", "Energieberatung", `${SUPPORT}/energieeffizienz`),
    ],
    words:
      "building permit renovation zoning solar heating grant Baubewilligung Baugesuch Zonenplan Bauordnung Umbau Solaranlage Heizung Energieberatung",
    source: BUILDING,
    readOn: READ_ON,
  },
  {
    id: "vaduz-waste",
    topic: "home",
    title: t("Rubbish, recycling and bulky waste", "Abfall, Recycling und Sperrgut"),
    office: "Gemeinde Vaduz",
    offices: ["vaduz-sammelstelle", "vaduz-rathaus"],
    body: t(
      "Household rubbish, bundles and bulky things go out with fee stamps from most food shops. Glass, paper, metal, clothes and electrical devices are taken at the collection point.",
      "Kehricht, Bündel und Sperrgut werden mit Gebührenmarken bereitgestellt, die es in den meisten Lebensmittelgeschäften gibt. Glas, Papier, Metall, Kleider und Elektrogeräte nimmt die Wertstoffsammelstelle.",
    ),
    fee: t(
      "One 35-litre stamp for every 35 litres or 5 kg",
      "Eine 35-Liter-Marke pro 35 Liter oder 5 kg",
    ),
    steps: [
      t(
        "Put the bag out on the day of collection, from 5:00 at the earliest, green waste from 6:00.",
        "Den Sack am Abfuhrtag hinausstellen, frühestens ab 5.00 Uhr, Grünabfall ab 6.00 Uhr.",
      ),
      t(
        "Bulky waste: at most 180 × 60 × 60 cm and 30 kg, with up to six stamps.",
        "Sperrgut: höchstens 180 × 60 × 60 cm und 30 kg, mit bis zu sechs Marken.",
      ),
      t(
        "Collection point, Gewerbeweg 21: Monday, Tuesday, Thursday, Friday 13:00 to 18:00, Wednesday 9:00 to 18:00, Saturday 9:00 to 16:00.",
        "Wertstoffsammelstelle, Gewerbeweg 21: Montag, Dienstag, Donnerstag, Freitag 13.00 bis 18.00, Mittwoch 9.00 bis 18.00, Samstag 9.00 bis 16.00 Uhr.",
      ),
    ],
    links: [
      link("Rubbish and stamps", "Abfallentsorgung", WASTE),
      link("Collection dates", "Abfallkalender", "https://www.abfalltransport.li/abfallkalender"),
      link("Collection point", "Wertstoffsammelstelle", `${WASTE}/wertstoffsammelstelle`),
    ],
    words:
      "garbage trash recycling bulky waste glass paper Abfall Kehricht Müll Sperrgut Entsorgung Gebührenmarke Sammelstelle Altpapier",
    source: WASTE,
    readOn: READ_ON,
  },
  {
    id: "vaduz-parking",
    topic: "everyday",
    title: t("Parking and driving into the centre", "Parkieren und Fahrbewilligung im Zentrum"),
    office: "Gemeindepolizei Vaduz",
    offices: ["vaduz-gemeindepolizei"],
    body: t(
      "The first hour is free in the public car parks. For longer there is a yearly card or a monthly permit; deliveries in the pedestrian zone after 10:00 need a permit.",
      "Auf den öffentlichen Parkplätzen ist die erste Stunde gratis. Für länger gibt es eine Jahreskarte oder eine Monatsbewilligung; wer nach 10.00 Uhr in die Fussgängerzone liefert, braucht eine Fahrbewilligung.",
    ),
    fee: t(
      "CHF 1.50 an hour in the centre, CHF 0.50 at the Rheinpark; yearly card CHF 600; Marktplatz garage CHF 150 a month; pedestrian zone CHF 10 a day (car), CHF 20 (lorry)",
      "Fr. 1.50 pro Stunde im Zentrum, Fr. 0.50 beim Rheinpark; Jahreskarte Fr. 600; Parkhaus Marktplatz Fr. 150 pro Monat; Fussgängerzone Fr. 10 pro Tag (PKW), Fr. 20 (LKW)",
    ),
    steps: [
      t(
        "Order a card or permit at parkingcard.ch or by phone: +423 237 78 49.",
        "Karte oder Bewilligung auf parkingcard.ch oder telefonisch bestellen: +423 237 78 49.",
      ),
      t(
        "Pedestrian zone: give the number plate, the day, the kind of vehicle and the address you deliver to. Monday to Saturday from 6:00 to 10:00 you need no permit.",
        "Fussgängerzone: Kennzeichen, Tag, Fahrzeugart und Lieferadresse angeben. Montag bis Samstag von 6.00 bis 10.00 Uhr braucht es keine Bewilligung.",
      ),
    ],
    links: [
      link("Parking and permits", "Parken und Bewilligungen", PARKING),
      link("Order online", "Online bestellen", "https://www.parkingcard.ch"),
    ],
    words:
      "parking permit car park moving van Parkkarte Parkplatz Parkbewilligung Fussgängerzone Zügelwagen",
    source: PARKING,
    readOn: READ_ON,
  },
  {
    id: "vaduz-town-bus",
    topic: "everyday",
    title: t("Free town bus, town taxi for CHF 5", "Gratis-Ortsbus, Ortstaxi für Fr. 5"),
    office: "Gemeinde Vaduz",
    offices: ["vaduz-rathaus"],
    body: t(
      "Bus line 44 runs through Vaduz every half hour from 6:32 to 19:32, every day, free of charge. Residents can also be driven door to door within Vaduz.",
      "Der Ortsbus, Linie 44, fährt täglich von 6.32 bis 19.32 Uhr jede halbe Stunde und kostenlos durch Vaduz. Wer hier wohnt, kann sich zudem innerhalb von Vaduz von Tür zu Tür fahren lassen.",
    ),
    fee: t("Bus free; taxi CHF 5 a ride", "Bus gratis; Taxi Fr. 5 pro Fahrt"),
    steps: [
      t(
        "Buy taxi tickets at the reception of the Rathaus.",
        "Taxi-Fahrscheine am Empfang im Rathaus kaufen.",
      ),
      t(
        "Book a ride between 6:00 and midnight: +423 788 00 88 or +423 392 22 22.",
        "Eine Fahrt zwischen 6.00 und 24.00 Uhr reservieren: +423 788 00 88 oder +423 392 22 22.",
      ),
    ],
    links: [
      link(
        "Town bus and taxi",
        "Ortsbus und Ortstaxi",
        `${VADUZ}/wohnen-umwelt/umwelt-mobilitaet/ortsbus-ortstaxi`,
      ),
    ],
    words: "bus taxi elderly transport Ortsbus Ortstaxi Fahrdienst Senioren",
    source: `${VADUZ}/wohnen-umwelt/umwelt-mobilitaet/ortsbus-ortstaxi`,
    readOn: READ_ON,
  },
  {
    id: "vaduz-report",
    topic: "everyday",
    title: t("Something is broken, or I have an idea", "Schaden melden oder Idee einbringen"),
    office: TOWN_HALL,
    offices: ["vaduz-rathaus"],
    body: t(
      "Send it with a photo and the place in the commune's app “Hoi Vaduz”, under “Luag uf Vadoz”. You get an email once it is dealt with.",
      "Mit Foto und Standort in der Gemeinde-App «Hoi Vaduz» unter «Luag uf Vadoz» melden. Sie erhalten eine E-Mail, sobald es bearbeitet ist.",
    ),
    steps: [
      t(
        "Install the app and choose “Luag uf Vadoz”.",
        "Die App installieren und «Luag uf Vadoz» wählen.",
      ),
      t("Mark the place, add a photo, send.", "Standort setzen, Foto anhängen, absenden."),
    ],
    links: [link("The app", "Die App", `${VADUZ}/service/gemeinde-app-hoi-vaduz`)],
    words:
      "report damage street light pothole complaint idea Schaden Strassenlampe Schlagloch Beschwerde App",
    source: `${VADUZ}/service/gemeinde-app-hoi-vaduz`,
    readOn: READ_ON,
  },
  {
    id: "vaduz-police",
    topic: "everyday",
    title: t(
      "Noise, events and signatures: the commune's police",
      "Lärm, Anlässe, Beglaubigung: die Gemeindepolizei",
    ),
    office: "Gemeindepolizei Vaduz",
    offices: ["vaduz-gemeindepolizei"],
    body: t(
      "The Gemeindepolizei deals with noise at night, permits for events and fines for parking. If someone cannot leave home, it comes to certify a signature.",
      "Die Gemeindepolizei ist zuständig für Lärm in der Nacht, Bewilligungen für Anlässe und Parkbussen. Kann jemand das Haus nicht verlassen, kommt sie für eine Beglaubigung vorbei.",
    ),
    fee: t(
      "Signature certified at home: CHF 100, plus CHF 10 for each",
      "Beglaubigung zu Hause: Fr. 100, plus Fr. 10 pro Beglaubigung",
    ),
    steps: [
      t(
        "Call +423 237 78 50. In the evening and at weekends, guards working for the commune look after the quiet at night.",
        "+423 237 78 50 anrufen. Abends und an Wochenenden sorgen Wachleute im Auftrag der Gemeinde für die Nachtruhe.",
      ),
      t(
        "A signature is certified without a house visit at the Landgericht or the Amt für Justiz.",
        "Ohne Hausbesuch wird eine Unterschrift beim Landgericht oder beim Amt für Justiz beglaubigt.",
      ),
    ],
    links: [
      link("Gemeindepolizei", "Gemeindepolizei", POLICE),
      link(
        "Certifying a signature",
        "Unterschriftenbeglaubigung",
        `${VADUZ}/service/unterschriftenbeglaubigung`,
      ),
    ],
    words:
      "noise neighbours party event permit certify signature notary Lärm Nachtruhe Anlass Veranstaltung Bewilligung Beglaubigung Unterschrift Parkbusse",
    source: POLICE,
    readOn: READ_ON,
  },
  {
    id: "vaduz-lost-property",
    topic: "everyday",
    title: t("Lost and found", "Fundbüro"),
    office: TOWN_HALL,
    offices: ["vaduz-rathaus"],
    body: t(
      "The lost property office is in the Rathaus. Ask there for what you lost, and hand in what you found.",
      "Das Fundbüro ist im Rathaus. Fragen Sie dort nach Verlorenem und geben Sie Gefundenes ab.",
    ),
    steps: [t("Go to the Rathaus or call.", "Im Rathaus vorbeigehen oder anrufen.")],
    next: HOURS,
    links: [link("Rathaus, hours", "Rathaus, Öffnungszeiten", DESK)],
    words: "lost found wallet keys Fundbüro verloren gefunden Schlüssel Portemonnaie",
    source: DESK,
    readOn: READ_ON,
  },
];

/** Moving to, within and away from Vaduz, as one plan. */
const MOVING: LifeEvent = {
  id: "moving-here",
  title: t("Moving house", "Umziehen"),
  lead: t(
    "Within Vaduz, to Vaduz or away: your steps in order, with the dates, papers and letters.",
    "In Vaduz, nach Vaduz oder weg: Ihre Schritte der Reihe nach, mit Terminen, Unterlagen und Briefen.",
  ),
  plan: movingQuestions({
    here: t("Within Vaduz", "Innerhalb von Vaduz"),
    country: t("To Vaduz, from another commune", "Nach Vaduz, aus einer anderen Gemeinde"),
    abroad: t("To Vaduz, from abroad", "Nach Vaduz, aus dem Ausland"),
    away: t("Away from Vaduz", "Weg von Vaduz"),
    own: t("Liechtenstein", "Liechtenstein"),
    free: t("Switzerland or EEA", "Schweiz oder EWR"),
    means: {
      country:
        "the old home is in one of Liechtenstein's ten other communes: Balzers, Triesen, Triesenberg, Schaan, Planken, Eschen, Mauren, Gamprin, Ruggell, Schellenberg",
      abroad:
        "the old home is outside Liechtenstein, also just across the border: Feldkirch, Buchs, Sargans, anywhere in Austria or Switzerland",
      own: "Liechtenstein citizens only",
      free: "citizens of Switzerland or an EEA country, such as Austrians and Germans",
    },
    example: t(
      "Example: I move from Feldkirch to Vaduz on 1 March, with a car",
      "Beispiel: Ich ziehe am 1. März von Feldkirch nach Vaduz, mit Auto",
    ),
  }),
  answers: ["vaduz-move", "li-move"],
  steps: [
    {
      process: "li-residence",
      when: t(
        "Before you move: without the permit you cannot come",
        "Vor dem Umzug: ohne Bewilligung geht es nicht",
      ),
      if: { from: [ABROAD], who: [FREE, OTHER] },
      due: { by: { days: 0 } },
    },
    endLease(
      t(
        "In writing, three months ahead to the end of a month, or as your lease says. Moving out sooner? You owe no more rent if you propose a new tenant who can pay and takes the lease as it is.",
        "Schriftlich, drei Monate im Voraus auf ein Monatsende oder wie im Mietvertrag. Früher weg? Sie schulden keine Miete mehr, wenn Sie einen neuen Mieter vorschlagen, der zahlen kann und den Vertrag so übernimmt.",
      ),
      [
        link(
          "The law: ABGB § 1090, Art. 34, 39 and 47",
          "Das Gesetz: ABGB § 1090, Art. 34, 39 und 47",
          LEASE_LAW,
        ),
      ],
    ),
    {
      id: "electricity",
      title: t("Tell the electricity company", "Dem Stromwerk Bescheid geben"),
      when: t("Before the move", "Vor dem Umzug"),
      note: t(
        "The LKW read the meter and send the final bill. If you move within their area you get five boxes for free.",
        "Die LKW lesen den Zähler ab und erstellen die Schlussabrechnung. Wer in ihrem Gebiet umzieht, erhält fünf Umzugskartons gratis.",
      ),
      bring: [
        t("Old address and the day the lease ends", "Alte Adresse mit Mietvertragsende"),
        t("New address and the day the lease begins", "Neue Adresse mit Mietvertragsbeginn"),
        t("The exact flat, such as 01.02", "Genaue Wohnungsbezeichnung, etwa 01.02"),
      ],
      due: { by: { days: 0 } },
      links: [
        link(
          "Tell the LKW",
          "Umzug den LKW melden",
          "https://www.lkw.li/hilfe-und-service/fuer-lkw-stromkunden/umzug.html",
        ),
      ],
    },
    TELL_OTHERS,
    HANDOVER,
    {
      id: "register",
      process: "vaduz-move",
      when: t(
        "Foreign citizens: within eight days",
        "Ausländische Staatsangehörige: innert acht Tagen",
      ),
      if: { from: [HERE, COUNTRY, ABROAD], who: [FREE, OTHER] },
      due: { by: { days: 8 } },
    },
    {
      id: "register-citizen",
      process: "vaduz-move",
      when: t(
        "Liechtenstein citizens: as soon as you move",
        "Liechtensteiner: sobald Sie umziehen",
      ),
      if: { from: [HERE, COUNTRY, ABROAD], who: [OWN] },
    },
    {
      id: "deregister",
      title: t("Leaving Liechtenstein: deregister", "Wegzug aus Liechtenstein: abmelden"),
      process: "vaduz-move",
      when: t("At least eight days before you leave", "Mindestens acht Tage vor dem Wegzug"),
      note: t(
        "Moving to another commune in Liechtenstein instead? Then only register there.",
        "Sie ziehen in eine andere Gemeinde Liechtensteins? Dann nur dort anmelden.",
      ),
      if: { from: [AWAY] },
      due: { by: { days: -8 } },
    },
    {
      process: "vaduz-dog",
      when: t("With a dog: within ten days", "Mit Hund: innert zehn Tagen"),
      if: { from: [HERE, COUNTRY, ABROAD], with: ["dog"] },
      due: { by: { days: 10 } },
    },
    {
      id: "licence",
      title: t("Car: have the new address entered", "Auto: neue Adresse eintragen lassen"),
      when: t("Within 14 days", "Innert 14 Tagen"),
      note: t(
        "Show the vehicle registration to the Amt für Strassenverkehr if something in it has changed. The same holds for a driving licence that has to be replaced.",
        "Den Fahrzeugausweis dem Amt für Strassenverkehr vorlegen, wenn sich darin etwas ändert. Dasselbe gilt für einen Führerausweis, der ersetzt werden muss.",
      ),
      if: { from: [HERE, COUNTRY], with: ["car"] },
      due: { by: { days: 14 } },
      links: [
        link(
          "Amt für Strassenverkehr",
          "Amt für Strassenverkehr",
          `${LLV}/landesverwaltung/amt-fuer-strassenverkehr/fahrzeuge/fahrzeugzulassung`,
        ),
        link("The rule: VZV", "Die Regel: VZV", "https://www.gesetze.li/konso/html/1978020000"),
      ],
    },
    {
      process: "li-car",
      when: t("With a car", "Mit Auto"),
      if: { from: [ABROAD], with: ["car"] },
    },
    {
      id: "school",
      title: t("Kindergarten and school", "Kindergarten und Schule"),
      when: t("Children: as soon as you have an address", "Kinder: sobald Sie eine Adresse haben"),
      note: t(
        "Kindergarten and primary school: register with the head of the commune's school. Secondary school, or a child who does not speak German yet: contact the Schulamt. Leaving the country: sign off at the old school.",
        "Kindergarten und Primarschule: bei der Schulleitung der Wohngemeinde anmelden. Sekundarschule oder Kind ohne Deutschkenntnisse: beim Schulamt melden. Wegzug ins Ausland: bei der bisherigen Schule abmelden.",
      ),
      if: { with: ["children"] },
      links: [
        link(
          "School when you move",
          "Schule beim Umzug",
          `${LLV}/privatpersonen/bildung/schule-und-studium/schuelerinnen-und-schueler/vorgehen-bei-wohnortswechsel`,
        ),
      ],
    },
    {
      process: "li-health-insurance",
      when: t("Within three months", "Innert drei Monaten"),
      if: { from: [ABROAD] },
      due: { by: { months: 3 } },
    },
    {
      process: "vaduz-support-travel",
      when: t("Once you live there", "Sobald Sie dort wohnen"),
      if: { from: [COUNTRY, ABROAD] },
      due: { from: { days: 0 } },
    },
  ],
};
const TAX_OFFICE = ["Gemeinde Vaduz, Steuern", "Rathaus, Städtle 6", "9490 Vaduz"];
const TAX_MAIL = "steuern@vaduz.li";
const TAX_LINKS = [link("Tax office and its forms", "Steuern und Formulare", TAX)];
const TAX_TIME: LifeEvent = {
  id: "tax-time",
  title: t("Tax: more time, or instalments", "Steuern: mehr Zeit oder Raten"),
  lead: t(
    "The return is not ready, the day has passed, or the bill is too high: what to do, by when, with the letter.",
    "Die Erklärung ist nicht fertig, die Frist vorbei oder die Rechnung zu hoch: was zu tun ist, bis wann, mit dem Brief.",
  ),
  plan: TAX_QUESTIONS,
  beside: ["li-tax-return", "vaduz-tax"],
  steps: [
    {
      id: "more-time",
      title: t("Ask for more time in writing", "Schriftlich mehr Zeit verlangen"),
      when: t("Before the day on your return", "Vor dem Datum auf der Steuererklärung"),
      note: t(
        "Give a reason. You can get at most five months; for more than one month you first pay 80% of last year's tax. It counts only once the commune has confirmed it in writing.",
        "Mit Begründung. Höchstens fünf Monate; für mehr als einen Monat zahlen Sie zuerst 80 % der Vorjahressteuer. Es gilt erst, wenn die Gemeinde es schriftlich bestätigt hat.",
      ),
      if: { what: [NOT_READY] },
      due: { by: { days: 0 } },
      links: TAX_LINKS,
      letter: moreTime(TAX_OFFICE, TAX_MAIL),
    },
    {
      id: "too-late",
      title: t("Write at once, with the reason", "Sofort schreiben, mit dem Grund"),
      when: t("Now", "Jetzt"),
      note: t(
        "More time has to be asked for before the day, so nothing is certain now. Say why, and send the return as soon as you can: whoever files late despite a reminder can be fined and have their tax estimated.",
        "Mehr Zeit muss man vor dem Datum verlangen, sicher ist jetzt also nichts. Den Grund nennen und die Erklärung so rasch wie möglich einreichen: Wer trotz Mahnung zu spät ist, kann gebüsst und nach Ermessen eingeschätzt werden.",
      ),
      if: { what: [LATE] },
      links: TAX_LINKS,
      letter: tooLate(TAX_OFFICE, TAX_MAIL),
    },
    {
      process: "li-tax-return",
      when: t("Before the new day", "Vor Ablauf der neuen Frist"),
      if: { what: [NOT_READY, LATE] },
    },
    {
      process: "vaduz-tax",
      title: t("Propose instalments", "Ratenzahlung vorschlagen"),
      when: t("Before the bill is due", "Bevor die Rechnung fällig ist"),
      note: t(
        "Up to 12 instalments, online or with the letter here. Late interest is 4%.",
        "Bis zu 12 Raten, online oder mit dem Brief hier. Der Verzugszins beträgt 4 %.",
      ),
      if: { what: [CANNOT_PAY] },
      due: { by: { days: 0 } },
      letter: instalments(TAX_OFFICE, TAX_MAIL),
    },
  ],
};
const FOUR_WEEKS = t("Within 4 weeks of receiving it", "Innert 4 Wochen nach Erhalt");
const LANDLORD: LifeEvent = {
  id: "landlord-letter",
  title: t("A letter from your landlord", "Post von der Vermieterschaft"),
  lead: t(
    "The rent goes up or you must move out: whether it is valid, and your last day to contest it.",
    "Die Miete steigt oder Ihnen wurde gekündigt: ob es gültig ist und bis wann Sie es anfechten können.",
  ),
  plan: landlordQuestions([INCREASE, NOTICE]),
  answers: ["li-tenancy"],
  steps: [
    {
      id: "increase",
      process: "li-tenancy",
      title: t("Contest the rent increase at the court", "Mieterhöhung beim Landgericht anfechten"),
      when: FOUR_WEEKS,
      note: t(
        "First look whether it is valid: in writing, with a date and with reasons.",
        "Zuerst prüfen, ob sie gültig ist: schriftlich, mit Datum und Begründung.",
      ),
      if: { what: [INCREASE] },
      due: { by: { days: 28 } },
    },
    {
      id: "notice",
      process: "li-tenancy",
      title: t(
        "Contest the notice, or ask for more time, at the court",
        "Kündigung beim Landgericht anfechten oder Erstreckung verlangen",
      ),
      when: FOUR_WEEKS,
      note: t(
        "First look whether it is valid: in writing, three months to the end of a month unless the contract says otherwise, and sent separately to you and your spouse.",
        "Zuerst prüfen, ob sie gültig ist: schriftlich, drei Monate auf ein Monatsende, wenn der Vertrag nichts anderes sagt, und Ihnen und Ihrem Ehegatten separat zugestellt.",
      ),
      if: { what: [NOTICE] },
      due: { by: { days: 28 } },
    },
  ],
};
export const VADUZ_EVENTS: readonly LifeEvent[] = [MOVING, FOUNDING, TAX_TIME, LANDLORD];

const office = (
  slug: string,
  name: string,
  rest: Partial<Office> & { source: string },
): Office => ({
  slug,
  name,
  level: "city",
  within: ["Gemeinde Vaduz"],
  website: rest.source,
  ...rest,
});
export const VADUZ_OFFICES: readonly Office[] = [
  office("vaduz-rathaus", TOWN_HALL, {
    phone: "+423 237 78 78",
    address: ["Rathaus", "Städtle 6", "9490 Vaduz"],
    source: DESK,
  }),
  office("vaduz-einwohnerkontrolle", RESIDENTS, {
    phone: "+423 237 78 78",
    email: "einwohnerkontrolle@vaduz.li",
    address: ["Einwohnerkontrolle", "Rathaus, Städtle 6", "9490 Vaduz"],
    source: DESK,
  }),
  office("vaduz-steuern", TAX_NAME, {
    phone: "+423 237 78 78",
    email: "steuern@vaduz.li",
    address: ["Gemeinde Vaduz, Steuern", "Rathaus, Städtle 6", "9490 Vaduz"],
    source: TAX,
  }),
  office("vaduz-gemeindepolizei", "Gemeindepolizei Vaduz", {
    phone: "+423 237 78 50",
    email: "gemeindepolizei@vaduz.li",
    address: ["Gemeindepolizei Vaduz", "Städtle 14", "9490 Vaduz"],
    source: POLICE,
  }),
  office("vaduz-bauen", "Baurecht und Raumplanung Vaduz", {
    phone: "+423 237 78 70",
    address: ["Baurecht und Raumplanung", "Zollstrasse 56", "9490 Vaduz"],
    source: BUILDING,
  }),
  office("vaduz-sammelstelle", "Wertstoffsammelstelle Vaduz-Triesen", {
    phone: "+423 238 29 40",
    address: ["Wertstoffsammelstelle", "Gewerbeweg 21", "9490 Vaduz"],
    source: `${WASTE}/wertstoffsammelstelle`,
  }),
  office("vaduz-wasserwerk", "Wasserwerk Vaduz", {
    phone: "+423 232 26 21",
    address: ["Wasserwerk", "Schaanerstrasse 49", "9490 Vaduz"],
    source: `${VADUZ}/politik-verwaltung/verwaltung/abteilungen/wasserwerk`,
  }),
];
