/** Dealings of the City of Zürich only. Pages read on 2026-12-26. */
import { CITY_PAGES, link, t, type Process } from "./shape";

const MOVING = `${CITY_PAGES}/lebenslagen/einwohner-services/umziehen-melden`;
const LOST = "https://www.stadt-zuerich.ch/vbz/de/beratung-service/fundbuero";
const HOUSING = `${CITY_PAGES}/lebenslagen/wohnen`;
const AGE = `${CITY_PAGES}/lebenslagen/alter`;
const HOMES = "https://www.stadt-zuerich.ch/gesundheitszentren/de";
const BIKES = `${CITY_PAGES}/mobilitaet/velo/velo-parkieren`;
const ARRIVING = `${CITY_PAGES}/lebenslagen/neu-in-zuerich/zuzug-ausland`;

export const CITY_MORE: readonly Process[] = [
  {
    id: "move-out",
    topic: "home",
    title: t("Leaving the city", "Wegzug aus der Stadt Zürich"),
    office: "Personenmeldeamt Zürich",
    offices: ["bevoelkerungsamt", "dienstabteilung-verkehr"],
    body: t(
      "Report that you are leaving within 14 days after moving out, at the earliest 30 days before. You can do it online or in person.",
      "Melden Sie den Wegzug innert 14 Tagen nach dem Auszug, frühestens 30 Tage vorher. Das geht online oder persönlich.",
    ),
    who: t(
      "Everyone moving from the city to another commune or abroad, or ending a weekly stay (Wochenaufenthalt).",
      "Alle, die aus der Stadt in eine andere Gemeinde oder ins Ausland ziehen oder den Wochenaufenthalt beenden.",
    ),
    bring: [
      t("Passport or ID", "Pass oder ID"),
      t("Foreign nationals: foreigner's permit", "Ausländische Staatsangehörige: Ausländerausweis"),
      t(
        "A child moving abroad with one parent only: signatures of both parents and copies of their ID",
        "Ein Kind zieht nur mit einem Elternteil ins Ausland: Unterschriften beider Eltern und Ausweiskopien",
      ),
    ],
    steps: [
      t(
        "To another Swiss commune: report it online with eUmzug.",
        "In eine andere Schweizer Gemeinde: online mit eUmzug melden.",
      ),
      t(
        "Abroad, or ending a weekly stay: use the city's online form.",
        "Ins Ausland oder Ende des Wochenaufenthalts: das Online-Formular der Stadt nutzen.",
      ),
      t(
        "Online not possible: go to the Personenmeldeamt. Book an appointment first, no more than 30 days before you leave.",
        "Online nicht möglich: beim Personenmeldeamt vorsprechen. Vorher einen Termin buchen, höchstens 30 Tage vor dem Wegzug.",
      ),
      t(
        "Have a residents' parking card? Return it to the Dienstabteilung Verkehr; you get back the fee for every month not yet started.",
        "Anwohnerparkkarte? An die Dienstabteilung Verkehr zurückgeben; die Gebühr für nicht angebrochene Monate wird zurückerstattet.",
      ),
    ],
    fee: t("Confirmation of deregistration CHF 20", "Abmeldebestätigung Fr. 20"),
    time: t("Within 14 days after moving out", "Innert 14 Tagen nach dem Auszug"),
    links: [
      link("Report your move out", "Wegzug melden", `${MOVING}/wegzug.html`),
      link(
        "Residents' parking card",
        "Anwohnerparkkarte",
        `${CITY_PAGES}/mobilitaet/parkieren/parkbewilligungen/anwohnerparkkarte.html`,
      ),
    ],
    words:
      "move out leaving Zurich deregister emigrate abroad relocate Wegzug wegziehen abmelden Abmeldung Auswandern Umzug Abmeldebestätigung",
    source: `${MOVING}/wegzug.html`,
    readOn: "2026-12-26",
  },
  {
    id: "lost-property",
    topic: "everyday",
    title: t("Lost something: lost property office", "Etwas verloren: Fundbüro"),
    office: "Fundbüro Stadt Zürich",
    offices: ["verkehrsbetriebe-zuerich"],
    body: t(
      "Report the loss online for free; you are told if the item turns up. Things from trams, buses and the Forchbahn are kept 3 months, things found on public ground 1 year.",
      "Melden Sie den Verlust kostenlos online; Sie werden benachrichtigt, wenn der Gegenstand gefunden wird. Fundsachen aus VBZ und Forchbahn werden 3 Monate aufbewahrt, solche vom öffentlichen Grund 1 Jahr.",
    ),
    bring: [
      t(
        "To collect: an official ID; if someone else collects, a written authority",
        "Zum Abholen: ein amtlicher Ausweis; holt jemand anderes ab, eine Vollmacht",
      ),
    ],
    steps: [
      t(
        "Make a loss report on Fundservice Schweiz. Describe the item well and add a photo if you can.",
        "Eine Verlustmeldung beim Fundservice Schweiz erfassen. Den Gegenstand genau beschreiben, wenn möglich mit Foto.",
      ),
      t(
        "From 11:00 the next day you can also ask at the office, Werdmühlestrasse 10, 8001 Zürich, 044 412 25 50.",
        "Ab dem nächsten Tag um 11:00 Uhr können Sie auch im Fundbüro nachfragen, Werdmühlestrasse 10, 8001 Zürich, 044 412 25 50.",
      ),
      t(
        "Urgent, for example keys, medicine or a phone lost in a VBZ vehicle: order the express search at the office or on 0800 988 988.",
        "Dringend, etwa Schlüssel, Medikamente oder Handy in einem VBZ-Fahrzeug verloren: den Express-Serviceauftrag im Fundbüro oder unter 0800 988 988 aufgeben.",
      ),
      t(
        "Passport or ID card lost: tell the police at once. It becomes invalid and is not given back.",
        "Pass oder Identitätskarte verloren: sofort der Polizei melden. Der Ausweis wird ungültig und nicht zurückgegeben.",
      ),
      t(
        "Lost somewhere else, for example on an SBB train or in a shop: ask the lost property service there.",
        "Anderswo verloren, etwa im SBB-Zug oder in einem Geschäft: beim dortigen Fundbüro nachfragen.",
      ),
    ],
    fee: t(
      "On collection CHF 5 for small items, CHF 20 for others such as keys, phones or bags; public transport passes free. Express search CHF 100 if the item is found.",
      "Bei Abholung Fr. 5 für Kleinwaren, Fr. 20 für anderes wie Schlüssel, Handy oder Taschen; ÖV-Abos gratis. Express-Serviceauftrag Fr. 100, wenn der Gegenstand gefunden wird.",
    ),
    links: [
      link("Lost something: report it", "Verlust melden", `${LOST}/verloren.html`),
      link("The lost property office", "Das Fundbüro", `${LOST}.html`),
      link(
        "Lost on an SBB train",
        "Im SBB-Zug verloren",
        "https://www.sbb.ch/de/bahnhof-services/dienstleistungen/fundbuero.html",
      ),
    ],
    words:
      "lost found property keys wallet phone bag left in tram bus train Fundbüro verloren liegen gelassen Fundsachen Schlüssel Portemonnaie Handy",
    source: `${LOST}/verloren.html`,
    readOn: "2026-12-26",
  },
  {
    id: "city-flat",
    topic: "home",
    title: t("Renting a flat from the city", "Städtische Wohnung mieten"),
    office: "Liegenschaften Stadt Zürich",
    offices: ["liegenschaften-stadt-zuerich"],
    body: t(
      "Free city flats are advertised online and on Wednesdays in the Tagblatt. There is no waiting list: you sign up for a viewing, a draw picks who may come, and only those who viewed may apply.",
      "Freie städtische Wohnungen werden online und mittwochs im Tagblatt ausgeschrieben. Es gibt keine Warteliste: Sie melden sich für die Besichtigung an, das Los entscheidet, und nur wer besichtigt hat, kann sich bewerben.",
    ),
    who: t(
      "At least one person fewer than the number of rooms must live there (4.5 rooms: 3 people). Non-subsidised flats: at the start, household income may be at most 4 times the yearly gross rent. Subsidised flats have their own income limits and need 2 years of residence in the canton, and Swiss citizenship or permit B, C or S.",
      "Mindestens so viele Personen wie Zimmer minus eins (4,5 Zimmer: 3 Personen). Freitragende Wohnungen: Beim Mietbeginn darf das Haushaltseinkommen höchstens das 4-Fache der Jahres-Bruttomiete sein. Subventionierte Wohnungen haben eigene Einkommenslimiten und verlangen 2 Jahre Wohnsitz im Kanton und das Schweizer Bürgerrecht oder Ausweis B, C oder S.",
    ),
    bring: [
      t("ID or passport", "ID oder Pass"),
      t(
        "Extract from the debt collection register, at most 6 months old",
        "Betreibungsregister-Auszug, höchstens 6 Monate alt",
      ),
      t(
        "Latest final tax bill (not the tax return); if you pay tax at source, the certificate of it",
        "Letzte definitive Steuerschlussrechnung (nicht die Steuererklärung); bei Quellensteuer die Bescheinigung darüber",
      ),
    ],
    steps: [
      t(
        'Open a "Mein Konto" account with the city and add the service E-Vermietung.',
        "Ein «Mein Konto» der Stadt eröffnen und den Service E-Vermietung hinzufügen.",
      ),
      t(
        "Choose a flat and sign up for the viewing. If drawn, go, or send someone for you.",
        "Eine Wohnung wählen und für die Besichtigung anmelden. Bei Zulosung hingehen oder sich vertreten lassen.",
      ),
      t(
        "The next working day you get a link. Send the application with the papers for every adult.",
        "Am nächsten Arbeitstag erhalten Sie einen Link. Die Bewerbung mit den Unterlagen aller Erwachsenen senden.",
      ),
      t(
        "Offered the flat? Accept or decline in E-Vermietung in time.",
        "Zusage erhalten? In der E-Vermietung fristgerecht annehmen oder ablehnen.",
      ),
      t(
        "Also try the city's foundations: for families with 3 or more children and modest income (SFW), for older people (SAW), and PWG and SEW.",
        "Auch die städtischen Stiftungen prüfen: für Familien ab 3 Kindern mit bescheidenem Einkommen (SFW), für das Alter (SAW), ausserdem PWG und SEW.",
      ),
    ],
    time: t("Checking usually takes 2 to 3 weeks", "Die Prüfung dauert meistens 2 bis 3 Wochen"),
    links: [
      link("How to apply", "Ablauf der Bewerbung", `${HOUSING}/vermietungsprozess.html`),
      link("Conditions", "Mietbedingungen", `${HOUSING}/mietbedingungen.html`),
      link(
        "The city's foundations and more",
        "Stiftungen und weitere Angebote",
        `${HOUSING}/freie-wohnungen.html`,
      ),
      link(
        "Help with a flat for older people",
        "Hilfe für Alterswohnungen",
        `${AGE}/fachstelle-zuerich-im-alter.html`,
      ),
    ],
    words:
      "city apartment council flat social housing cheap rent subsidised Stadtwohnung städtische Wohnung günstig Liegenschaften Genossenschaft Alterswohnung Familienwohnung Wohnungssuche",
    source: `${HOUSING}/mietbedingungen.html`,
    readOn: "2026-12-26",
  },
  {
    id: "home-care",
    topic: "everyday",
    title: t("Care at home or a place in a care home", "Pflege zu Hause oder ein Platz im Heim"),
    office: "Fachstelle Zürich im Alter",
    offices: ["gesundheitszentren-fuer-das-alter"],
    body: t(
      "Residents aged 60 or over, and their families, get free and neutral advice from the Fachstelle Zürich im Alter: 044 412 11 22. It is also an official place to register for the city's care homes.",
      "Einwohnerinnen und Einwohner ab 60 und ihre Angehörigen erhalten bei der Fachstelle Zürich im Alter kostenlose, neutrale Beratung: 044 412 11 22. Sie ist auch eine offizielle Anmeldestelle für die städtischen Gesundheitszentren für das Alter.",
    ),
    bring: [
      t(
        "For a city care home: a cost guarantee (Kostengutsprache), filled in and signed by your commune of residence",
        "Für ein Gesundheitszentrum: eine vollständig ausgefüllte, von der Wohngemeinde unterzeichnete Kostengutsprache",
      ),
    ],
    steps: [
      t(
        "For care at home (Spitex): choose an organisation from the city's directory or ask the Fachstelle. A doctor must prescribe nursing care for health insurance to pay.",
        "Für Pflege zu Hause (Spitex): eine Organisation aus dem Angebotsverzeichnis wählen oder die Fachstelle fragen. Damit die Krankenkasse zahlt, muss die Pflege ärztlich verordnet sein.",
      ),
      t(
        "For a care home or assisted living: call the Fachstelle or the Gesundheitszentren advice team, 044 412 11 55, or ask at a centre in your quarter.",
        "Für ein Heim oder Wohnen im Alter: die Fachstelle oder das Beratungsteam der Gesundheitszentren, 044 412 11 55, anrufen oder direkt im Zentrum im Quartier fragen.",
      ),
      t(
        "Plan early. You can view the homes and try living there.",
        "Früh planen. Sie können die Häuser besichtigen und Probewohnen.",
      ),
      t(
        "Money not enough? Apply for supplementary benefits (Zusatzleistungen) to the AHV/IV.",
        "Reicht das Geld nicht? Zusatzleistungen zur AHV/IV beantragen.",
      ),
    ],
    fee: t(
      "Care at home: health insurance pays most prescribed nursing; you pay deductible, co-payment and at most CHF 7.65 a day. Household help is usually paid yourself. A care home costs about CHF 7,000 to 9,000 a month on average in Switzerland.",
      "Zu Hause: Verordnete Pflege zahlt grösstenteils die Krankenkasse; Sie tragen Franchise, Selbstbehalt und höchstens Fr. 7.65 pro Tag. Haushaltshilfe zahlen Sie in der Regel selbst. Ein Heim kostet im Schweizer Durchschnitt rund Fr. 7'000 bis 9'000 im Monat.",
    ),
    links: [
      link(
        "Free advice on age",
        "Fachstelle Zürich im Alter",
        `${AGE}/fachstelle-zuerich-im-alter.html`,
      ),
      link(
        "Help at home and who pays",
        "Unterstützung im Alltag und Kosten",
        `${AGE}/unterstuetzung-im-alltag.html`,
      ),
      link(
        "Directory of care services",
        "Angebotsverzeichnis Pflege und Betreuung",
        `${AGE}/angebotsverzeichnis/unterstuetzung-im-alltag/pflege-betreuung-begleitung.html`,
      ),
      link(
        "City care homes: advice and registration",
        "Gesundheitszentren: Beratung und Anmeldung",
        `${HOMES}/beratung-und-diagnostik/kundenberatung.html`,
      ),
    ],
    words:
      "spitex home care nurse nursing home care home old age parents elderly help household Pflege Altersheim Pflegeheim Alterszentrum Betreuung Haushaltshilfe",
    source: `${AGE}/fachstelle-zuerich-im-alter.html`,
    readOn: "2026-12-26",
  },
  {
    id: "report-damage",
    topic: "everyday",
    title: t(
      "Report a broken street lamp, pothole or litter",
      "Defekte Lampe, Schlagloch oder Abfall melden",
    ),
    office: "Züri wie neu",
    offices: [],
    body: t(
      "Report damage to streets and other city property on Züri wie neu, on the website or in the app. Do not use it for emergencies: call 117 (police) or 118 (fire).",
      "Melden Sie Schäden an Strassen und anderer Infrastruktur der Stadt auf Züri wie neu, im Web oder in der App. Keine Notfälle: Dafür 117 (Polizei) oder 118 (Feuerwehr) anrufen.",
    ),
    steps: [
      t(
        "Give the address or let the site find your location, then click the exact spot on the map.",
        "Adresse angeben oder den Standort bestimmen lassen, dann die genaue Stelle auf der Karte anklicken.",
      ),
      t(
        "Choose the category: rubbish, lighting and clocks, fountains, graffiti, green areas and playgrounds, street or pavement, public transport, pests.",
        "Kategorie wählen: Abfall, Beleuchtung und Uhren, Brunnen, Graffiti, Grünflächen und Spielplätze, Strasse und Trottoir, VBZ, Schädlinge.",
      ),
      t(
        "Fill in the form, add at least one photo and send it.",
        "Formular ausfüllen, mindestens ein Foto anhängen und abschicken.",
      ),
    ],
    next: t(
      "The report reaches the responsible office within one working day, and you get a reply within five working days.",
      "Die Meldung geht innert einem Arbeitstag an die zuständige Stelle, und Sie erhalten innert fünf Arbeitstagen eine Rückmeldung.",
    ),
    links: [
      link("Report it", "Meldung erfassen", "https://www.zueriwieneu.ch/"),
      link("How it works", "So funktioniert es", "https://www.zueriwieneu.ch/faq"),
    ],
    words:
      "broken street light pothole litter rubbish graffiti playground damage report Strassenlampe kaputt defekt Schlagloch Abfall Schaden melden Sprayerei",
    source: "https://www.zueriwieneu.ch/faq",
    readOn: "2026-12-26",
  },
  {
    id: "bicycle",
    topic: "everyday",
    title: t("Your bike is gone or was removed", "Velo weg oder von der Stadt eingezogen"),
    office: "Entsorgung + Recycling Zürich (ERZ), Velosuche",
    offices: ["entsorgung-recycling-zuerich"],
    body: t(
      "The city may remove a bike left unmoved on public ground for 30 days, or longer than the posted parking time. It is kept 90 days and you are not told automatically, so search for it.",
      "Die Stadt kann ein Velo einziehen, das 30 Tage unbewegt auf öffentlichem Grund steht oder länger als die angegebene Parkdauer. Es wird 90 Tage aufbewahrt, ohne automatische Benachrichtigung: Suchen Sie danach.",
    ),
    steps: [
      t(
        "Fill in the Velosuche form completely and wait for the answer.",
        "Das Formular der Velosuche vollständig ausfüllen und die Antwort abwarten.",
      ),
      t(
        "Found: you get a pick-up number by email. Book a pick-up time online.",
        "Gefunden: Sie erhalten per E-Mail eine Abholnummer. Online einen Abholtermin buchen.",
      ),
      t(
        "Not removed but stolen: report it on Suisse ePolice. The search does not replace a police report.",
        "Nicht eingezogen, sondern gestohlen: über Suisse ePolice anzeigen. Die Velosuche ersetzt keine Anzeige.",
      ),
      t(
        "After 90 days an unclaimed bike goes to a charity.",
        "Nach 90 Tagen geht ein nicht abgeholtes Velo an eine gemeinnützige Organisation.",
      ),
    ],
    next: t(
      "You need no permit and no test to ride a bicycle. Some e-bikes have other rules.",
      "Zum Velofahren braucht es weder einen Ausweis noch eine Prüfung. Für manche E-Bikes gelten andere Regeln.",
    ),
    links: [
      link("Search for your bike", "Velosuche", `${BIKES}/velosuche.html`),
      link("Book a pick-up", "Abholtermin buchen", `${BIKES}/abholtermin-velo.html`),
      link("Report a theft", "Diebstahl melden", "https://www.suisse-epolice.ch/"),
      link(
        "Cycling rules for newcomers",
        "Velo: Infos für Neuzugezogene",
        "https://www.zh.ch/de/migration-integration/willkommen/deutsch/mobilitaet.html",
      ),
    ],
    words:
      "bicycle bike cycle gone missing removed towed abandoned collect stolen Velo Fahrrad weg eingezogen abgeschleppt abholen Velosuche Vignette",
    source: `${BIKES}/velosuche.html`,
    readOn: "2026-12-26",
  },
  {
    id: "german-courses",
    topic: "residence",
    title: t("German courses and help for newcomers", "Deutschkurse und Hilfe für Neuzugezogene"),
    office: "Welcome Desk im Stadthaus",
    offices: [],
    body: t(
      "Ask the Welcome Desk in the Stadthaus for free advice on German courses and on settling in, without an appointment.",
      "Der Welcome Desk im Stadthaus berät kostenlos und ohne Voranmeldung zu Deutschkursen und zum Ankommen.",
    ),
    who: t("People new to the city from abroad.", "Aus dem Ausland neu Zugezogene."),
    steps: [
      t(
        "Search the free course database, no login needed. It has day, evening and intensive courses, and courses with childcare.",
        "In der Deutschkurs-Datenbank suchen, ohne Login. Es gibt Tages-, Abend- und Intensivkurse sowie Kurse mit Kinderbetreuung.",
      ),
      t(
        "Look for courses co-financed by the city (städtisch mitfinanzierte Kurse).",
        "Auf städtisch mitfinanzierte Kurse achten.",
      ),
      t(
        "Little money? With a KulturLegi you get the cost of the city's German courses back; the school tells you the conditions.",
        "Wenig Geld? Mit der KulturLegi bekommen Sie die Kosten für Deutschkurse der Stadt zurück; die Schule informiert über die Bedingungen.",
      ),
      t(
        "For permits or citizenship you need a recognised language certificate.",
        "Für ausländerrechtliche Verfahren und die Einbürgerung braucht es einen anerkannten Sprachnachweis.",
      ),
      t(
        "See the courses and events for newcomers, offered in several languages.",
        "Die Kurse und Veranstaltungen für Neuzugezogene in verschiedenen Sprachen ansehen.",
      ),
    ],
    links: [
      link("Find a German course", "Deutschkurs finden", `${ARRIVING}/deutsch-lernen.html`),
      link("Welcome Desk", "Welcome Desk", `${ARRIVING}/welcome-desk.html`),
      link(
        "Courses and events for newcomers",
        "Kurse und Veranstaltungen",
        `${ARRIVING}/kurse-veranstaltungen.html`,
      ),
    ],
    words:
      "German course language class learn German newcomer integration welcome new in town Deutschkurs Deutsch lernen Sprachkurs Neuzugezogene Integration KulturLegi",
    source: `${ARRIVING}/deutsch-lernen.html`,
    readOn: "2026-12-26",
  },
  {
    id: "civil-papers",
    topic: "family",
    title: t(
      "Birth, marriage, family and death certificates",
      "Geburts-, Ehe- und Todesurkunde, Familienausweis, Heimatschein",
    ),
    office: "Zivilstandsamt der Stadt Zürich",
    offices: ["bevoelkerungsamt"],
    body: t(
      "Order them online from the registry office of the place where it happened: the city's for a birth, wedding or death in Zürich.",
      "Online beim Zivilstandsamt des Ortes bestellen, wo es geschehen ist: bei jenem der Stadt für Geburt, Heirat oder Todesfall in Zürich.",
    ),
    who: t(
      "Birth, marriage and death: whoever needs proof of one that took place in Zürich. The family certificate shows the spouses and their children; foreign nationals get one only after a marriage, birth or similar event in Switzerland since 2006. The Heimatschein is for Swiss citizens.",
      "Geburt, Ehe und Tod: wer ein Ereignis in Zürich belegen muss. Der Familienausweis zeigt die Eheleute und ihre Kinder; ausländische Personen erhalten ihn nur, wenn sie seit 2006 in der Schweiz ein Zivilstandsereignis hatten. Der Heimatschein ist für Schweizer Staatsangehörige.",
    ),
    steps: [
      t(
        "Choose the paper below. Born in Zollikerberg, Schlieren or Horgen? Then that place's registry office has it.",
        "Unten das Dokument wählen. In Zollikerberg, Schlieren oder Horgen geboren? Dann hat es das dortige Zivilstandsamt.",
      ),
      t(
        "For another country, take the international version: it is valid there too.",
        "Fürs Ausland die internationale Fassung nehmen: Sie gilt auch dort.",
      ),
      t(
        "A newborn's certificate does not come by itself: order it once the hospital has sent the form with the name.",
        "Die Urkunde eines Neugeborenen kommt nicht von selbst: bestellen, sobald das Spital das Formular Namensgebung geschickt hat.",
      ),
    ],
    fee: t(
      "CHF 30 each, family certificate CHF 40, plus CHF 1.20 postage",
      "Je Fr. 30, Familienausweis Fr. 40, plus Fr. 1.20 Versand",
    ),
    time: t(
      "Birth certificates usually leave within 4 working days, for newborns within 2 to 4 weeks",
      "Geburtsurkunden gehen normalerweise innert 4 Arbeitstagen weg, für Neugeborene innert 2 bis 4 Wochen",
    ),
    links: [
      link(
        "Birth certificate",
        "Geburtsurkunde",
        "https://www.stadt-zuerich.ch/geburtsurkunde-international",
      ),
      link("Marriage certificate", "Eheurkunde", "https://www.stadt-zuerich.ch/eheurkunde"),
      link("Family certificate", "Familienausweis", "https://www.stadt-zuerich.ch/familienausweis"),
      link("Death certificate", "Todesurkunde", "https://www.stadt-zuerich.ch/todesurkunde"),
      link("Certificate of origin", "Heimatschein", "https://www.stadt-zuerich.ch/heimatschein"),
    ],
    services: ["93"],
    words:
      "birth certificate marriage certificate death certificate family book certificate of origin civil status document copy Geburtsurkunde Geburtsschein Eheurkunde Heiratsurkunde Todesurkunde Familienausweis Familienbüchlein Heimatschein Zivilstandsamt Urkunde",
    source: "https://www.stadt-zuerich.ch/geburtsurkunde-international",
    readOn: "2026-12-28",
  },
  {
    id: "rent-room",
    topic: "everyday",
    title: t("Renting a room from the city", "Raum der Stadt mieten"),
    office: "Stadt Zürich",
    offices: [],
    body: t(
      "The city lets rooms of every size, from a playgroup room to a sports hall, for private parties, meetings and sports events.",
      "Die Stadt vermietet Räume jeder Grösse, vom Spielgruppenraum bis zur Sporthalle, für private Feiern, Sitzungen und Sportanlässe.",
    ),
    steps: [
      t(
        "Choose a room in the city's overview, by kind and part of town.",
        "In der Übersicht der Stadt einen Raum wählen, nach Art und Stadtkreis.",
      ),
      t(
        "Ask at the address given for that room: each has its own price and rules.",
        "Bei der dort genannten Stelle anfragen: Jeder Raum hat eigene Preise und Regeln.",
      ),
      t(
        "Something outdoors, on streets or squares, needs a permit instead.",
        "Für einen Anlass draussen, auf Strassen oder Plätzen, braucht es stattdessen eine Bewilligung.",
      ),
    ],
    links: [
      link(
        "The city's rooms",
        "Räume der Stadt",
        "https://www.stadt-zuerich.ch/de/stadtleben/zusammenleben/raumvermietung.html",
      ),
    ],
    words:
      "rent hire room hall venue party birthday meeting club gym sports hall Raum mieten Saal Raumvermietung Fest Geburtstag Sitzungszimmer Turnhalle Vereinslokal",
    source: "https://www.stadt-zuerich.ch/de/stadtleben/zusammenleben/raumvermietung.html",
    readOn: "2026-12-28",
  },
];
