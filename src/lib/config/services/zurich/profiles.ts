/**
 * What an office is for, in plain words, for the offices people deal with.
 * Written from the duties each one states on its own page (stadt-zuerich.ch,
 * zh.ch, svazurich.ch, gerichte-zh.ch, read on 2026-12-25), not copied from
 * it. Hours and an address are here only where the office's page gives them
 * and the directory does not. The other offices stay plain entries.
 */
import type { TaskText } from "../types";

export interface OfficeProfile {
  does: TaskText;
  hours?: TaskText;
  address?: readonly string[];
}

const p = (en: string, de: string, more: Omit<OfficeProfile, "does"> = {}): OfficeProfile => ({
  does: { en, de },
  ...more,
});
const hours = (de: string, en: string) => ({ hours: { en, de } });

const PROFILES: Record<string, OfficeProfile> = {
  // City: president
  praesidialdepartement: p(
    "The mayor's department: residents' register, culture, statistics, city development and equality.",
    "Das Departement des Stadtpräsidiums: Einwohnerregister, Kultur, Statistik, Stadtentwicklung und Gleichstellung.",
  ),
  bevoelkerungsamt: p(
    "Registers who lives in the city: moving in, out and within, births, marriages and deaths, identity cards, and burials and cemeteries.",
    "Führt Buch, wer in der Stadt lebt: Zuzug, Wegzug und Umzug, Geburt, Heirat und Tod, Identitätskarten sowie Bestattungen und Friedhöfe.",
    hours(
      "Zivilstandsamt: Montag bis Freitag 8–16.30 Uhr",
      "Civil registry: Monday to Friday 8:00–16:30",
    ),
  ),
  kultur: p(
    "Funds artists and cultural institutions, and runs some of its own.",
    "Fördert Kulturschaffende und kulturelle Einrichtungen und betreibt eigene.",
  ),
  "museum-rietberg": p(
    "Museum for the art of Asia, Africa, the Americas and Oceania.",
    "Museum für die Kunst Asiens, Afrikas, Amerikas und Ozeaniens.",
  ),
  stadtarchiv: p(
    "Keeps the city's records and history. Anyone may read them in the reading room.",
    "Bewahrt die Akten und die Geschichte der Stadt. Im Lesesaal kann sie jede Person einsehen.",
  ),
  "statistik-stadt-zuerich": p(
    "Counts and publishes the city's figures, and runs the open data catalogue.",
    "Erhebt und veröffentlicht die Zahlen der Stadt und führt den Katalog der offenen Daten.",
  ),
  stadtentwicklung: p(
    "Plans how the city should develop: integration of migrants, neighbourhoods, housing policy, business and foreign relations.",
    "Kümmert sich um die Entwicklung der Stadt: Integration, Quartiere, Wohnpolitik, Wirtschaft und Aussenbeziehungen.",
  ),
  "fachstelle-fuer-gleichstellung": p(
    "Works for equal treatment of women, men and LGBTIQ people, and mediates in disputes about it.",
    "Setzt sich für die Gleichstellung von Frauen, Männern und LGBTIQ-Menschen ein und vermittelt bei Streit darüber.",
  ),
  "delegierter-wohnen-des-stadtrats": p(
    "Coordinates the city's housing policy.",
    "Koordiniert die Wohnpolitik der Stadt.",
  ),
  stadtkanzlei: p(
    "The city council's office: runs votes and elections, publishes the council's decisions and the city's law, and handles citizenship requests.",
    "Stabsstelle des Stadtrats: führt Abstimmungen und Wahlen durch, veröffentlicht Beschlüsse und Stadtrecht und bearbeitet Einbürgerungen.",
  ),
  "abteilung-rechtskonsulent": p(
    "The city council's lawyers. They advise the council, not residents.",
    "Die Rechtsberatung des Stadtrats. Sie berät den Stadtrat, nicht die Bevölkerung.",
  ),
  // City: finance
  finanzdepartement: p(
    "Runs the city's money, taxes, properties, staff and computers.",
    "Zuständig für Geld, Steuern, Liegenschaften, Personal und Informatik der Stadt.",
  ),
  "steueramt-finanzdepartement": p(
    "Sends out tax returns, assesses employees and people without work, and collects the cantonal and city taxes, among them property gains and withholding tax.",
    "Verschickt die Steuererklärungen, schätzt Angestellte und Nichterwerbstätige ein und bezieht die Staats- und Gemeindesteuern, auch Grundstückgewinn- und Quellensteuer.",
  ),
  "liegenschaften-stadt-zuerich": p(
    "Lets and maintains the city's own flats and business premises.",
    "Vermietet und unterhält die städtischen Wohnungen und Gewerberäume.",
    hours(
      "Montag bis Freitag 8–12 und 13.30–17 Uhr",
      "Monday to Friday 8:00–12:00 and 13:30–17:00",
    ),
  ),
  "finanzverwaltung-finanzdepartement": p(
    "Prepares the city's budget and accounts, and manages its debt and insurance.",
    "Erstellt Budget und Rechnung der Stadt und bewirtschaftet Schulden und Versicherungen.",
  ),
  "human-resources-management-finanzdepartement": p(
    "Looks after the city's own staff, training and apprentices.",
    "Betreut das städtische Personal, Weiterbildung und Lernende.",
  ),
  "organisation-und-informatik": p(
    "Runs the city's computers, networks and information security.",
    "Betreibt Informatik, Netze und Informationssicherheit der Stadt.",
  ),
  // City: security
  sicherheitsdepartement: p(
    "Police, fire brigade, ambulances and traffic rules.",
    "Polizei, Feuerwehr, Rettungsdienst und Verkehrsanordnungen.",
  ),
  stadtpolizei: p(
    "Keeps order and investigates. Also gives the permits for events, restaurants, stalls and advertising, and registers dogs. Emergency: 117.",
    "Sorgt für Sicherheit und ermittelt. Erteilt auch Bewilligungen für Anlässe, Gastgewerbe, Stände und Werbung und führt die Hundekontrolle. Notruf: 117.",
    hours(
      "Bewilligungen für Anlässe: Montag bis Donnerstag 8–11.30 und 13.30–17 Uhr, Freitag bis 16 Uhr",
      "Event permits: Monday to Thursday 8:00–11:30 and 13:30–17:00, Friday until 16:00",
    ),
  ),
  "schutz-rettung": p(
    "Fire brigade, ambulances and civil protection, and fire safety in buildings. Emergency: 118 fire, 144 ambulance.",
    "Feuerwehr, Rettungsdienst und Zivilschutz sowie Brandschutz in Gebäuden. Notruf: 118 Feuerwehr, 144 Sanität.",
  ),
  "dienstabteilung-verkehr": p(
    "Traffic lights, signs, speed limits, paid parking and the blue zones.",
    "Ampeln, Signale, Tempolimiten, gebührenpflichtige Parkplätze und Blaue Zonen.",
    hours(
      "Parkbewilligungen: Montag bis Freitag 7.30–16 Uhr",
      "Parking permits: Monday to Friday 7:30–16:00",
    ),
  ),
  // City: health and environment
  "gesundheits-und-umweltdepartement": p(
    "The city's hospital, homes for older people, public health and the environment.",
    "Stadtspital, Gesundheitszentren für das Alter, öffentliche Gesundheit und Umwelt.",
  ),
  "stadtspital-zuerich": p(
    "The city's hospital: emergency, treatment in and out of hospital, and training.",
    "Das Spital der Stadt: Notfall, stationäre und ambulante Behandlung und Ausbildung.",
  ),
  "gesundheitszentren-fuer-das-alter": p(
    "Homes and care for older people who need support, and day services that help them stay at home.",
    "Wohnen und Pflege für ältere Menschen, die Unterstützung brauchen, und Angebote, die das Leben zu Hause erleichtern.",
  ),
  "staedtische-gesundheitsdienste": p(
    "Medical help for people in difficult situations and with addiction, prevention, and the city's official doctors.",
    "Medizinische Hilfe für Menschen in schwierigen Lebenslagen und mit Suchterkrankungen, Prävention und stadtärztlicher Dienst.",
  ),
  "umwelt-und-gesundheitsschutz": p(
    "Air, noise, energy in buildings, food hygiene in restaurants and healthy homes. The office to ask about noise or mould.",
    "Luft, Lärm, Energie in Gebäuden, Hygiene im Gastgewerbe und gesundes Wohnen. Die Stelle für Fragen zu Lärm oder Schimmel.",
  ),
  // City: works
  "tiefbau-und-entsorgungsdepartement": p(
    "Streets, parks, waste and surveying.",
    "Strassen, Grünflächen, Entsorgung und Vermessung.",
  ),
  "tiefbauamt-tiefbau-und-entsorgungsdepartement": p(
    "Plans, builds and repairs streets, squares and bridges.",
    "Plant, baut und unterhält Strassen, Plätze und Brücken.",
  ),
  "entsorgung-recycling-zuerich": p(
    "Collects waste and recycling, cleans the streets, clears the snow and treats waste water.",
    "Holt Abfall und Wertstoffe ab, reinigt die Strassen, räumt Schnee und klärt das Abwasser.",
    hours("Montag bis Freitag 7–17 Uhr", "Monday to Friday 7:00–17:00"),
  ),
  "geomatik-vermessung": p(
    "Land survey, maps and geodata: plot boundaries and plans for building.",
    "Vermessung, Karten und Geodaten: Parzellengrenzen und Pläne fürs Bauen.",
  ),
  "gruen-stadt-zuerich": p(
    "Parks, woods, allotments, trees and nature conservation.",
    "Parks, Wald, Familiengärten, Bäume und Naturschutz.",
  ),
  // City: building
  hochbaudepartement: p(
    "Building permits, urban planning and the city's own buildings.",
    "Baubewilligungen, Stadtplanung und die Bauten der Stadt.",
  ),
  "amt-fuer-baubewilligungen": p(
    "Advises before you build, checks building applications, gives the permit and inspects the work, lifts and cranes included.",
    "Berät vor dem Bauen, prüft Baugesuche, erteilt die Bewilligung und kontrolliert die Ausführung, auch Aufzüge und Krane.",
  ),
  "amt-fuer-staedtebau": p(
    "Decides how the city may be built: zoning, neighbourhood plans, design advice and protected buildings.",
    "Legt fest, wie gebaut werden darf: Zonen, Quartierpläne, Gestaltungsberatung und Denkmalpflege.",
  ),
  "amt-fuer-hochbauten": p(
    "Builds and renovates the city's schools, homes and offices, and holds the architecture competitions.",
    "Baut und erneuert Schulen, Wohnhäuser und Büros der Stadt und führt die Architekturwettbewerbe durch.",
  ),
  "immobilien-stadt-zuerich": p(
    "Owns and runs the buildings the administration uses, schools included.",
    "Bewirtschaftet die Gebäude, die die Verwaltung braucht, auch Schulhäuser.",
  ),
  // City: utilities
  "departement-der-industriellen-betriebe": p(
    "Electricity, water, trams and buses, and energy policy.",
    "Strom, Wasser, Tram und Bus sowie Energiepolitik.",
  ),
  "elektrizitaetswerk-der-stadt-zuerich": p(
    "Supplies electricity, heat and fibre internet, lights the streets and advises on saving energy. You report a move here too.",
    "Liefert Strom, Wärme und Glasfaser, beleuchtet die Strassen und berät beim Energiesparen. Auch hier melden Sie einen Umzug.",
  ),
  wasserversorgung: p(
    "Drinking water, its quality, the public fountains and your water meter.",
    "Trinkwasser und seine Qualität, die öffentlichen Brunnen und Ihr Wasserzähler.",
  ),
  "verkehrsbetriebe-zuerich": p("Runs the trams and buses.", "Betreibt Tram und Bus."),
  "energiebeauftragte-der-stadt-zuerich": p(
    "Sets the city's energy goals and plans which heating suits which area.",
    "Legt die Energieziele der Stadt fest und plant, welche Heizung in welches Gebiet passt.",
  ),
  // City: school and sport
  "schul-und-sportdepartement": p(
    "Schools, care outside lessons, music school, school health and sport.",
    "Volksschule, Betreuung, Musikschule, Schulgesundheit und Sport.",
  ),
  schulamt: p(
    "Supports the public schools and after-school care, and plans school places. Which school a child goes to is decided by the authority of its school district.",
    "Unterstützt Volksschule und Betreuung und plant den Schulraum. In welche Schule ein Kind geht, entscheidet die Kreisschulbehörde.",
    hours(
      "Montag bis Donnerstag 8–12 und 13–16.30 Uhr, Freitag bis 16 Uhr",
      "Monday to Thursday 8:00–12:00 and 13:00–16:30, Friday until 16:00",
    ),
  ),
  schulgesundheitsdienste: p(
    "School doctors, dentists and psychologists.",
    "Schulärztlicher, schulzahnärztlicher und schulpsychologischer Dienst.",
  ),
  sonderpaedagogik: p(
    "Special schools, speech therapy and psychomotor therapy.",
    "Sonderschulen, Logopädie und Psychomotorik.",
    hours(
      "Montag bis Donnerstag 8–12 und 13–16.30 Uhr, Freitag bis 16 Uhr",
      "Monday to Thursday 8:00–12:00 and 13:00–16:30, Friday until 16:00",
    ),
  ),
  "musikschule-konservatorium-zuerich": p(
    "Music, dance and theatre lessons for children, young people and adults.",
    "Musik-, Tanz- und Theaterunterricht für Kinder, Jugendliche und Erwachsene.",
  ),
  "fachschule-viventa": p(
    "Preparation for an apprenticeship, German and integration courses, and classes for adults and parents.",
    "Berufsvorbereitung, Deutsch und Integration sowie Kurse für Erwachsene und Eltern.",
    hours(
      "Montag bis Donnerstag 7.30–12 und 13–17 Uhr, Freitag bis 16 Uhr",
      "Monday to Thursday 7:30–12:00 and 13:00–17:00, Friday until 16:00",
    ),
  ),
  "sportamt-schul-und-sportdepartement": p(
    "Sports grounds, indoor and outdoor pools, courses and support for clubs.",
    "Sportanlagen, Hallen- und Freibäder, Kurse und Vereinsförderung.",
  ),
  "fachstelle-fuer-gewaltpraevention": p(
    "Advises schools and youth organisations on violence.",
    "Berät Schulen und Jugendorganisationen bei Gewalt.",
  ),
  // City: social
  sozialdepartement: p(
    "Social assistance, supplementary benefits, childcare before school and help in hard situations.",
    "Sozialhilfe, Zusatzleistungen, Kinderbetreuung im Vorschulalter und Hilfe in schwierigen Lagen.",
  ),
  "soziale-dienste": p(
    "The five Sozialzentren: social assistance, advice, help for children and families, and guardianship work for the KESB.",
    "Die fünf Sozialzentren: Sozialhilfe, Beratung, Kinder- und Jugendhilfe und Mandate im Auftrag der KESB.",
  ),
  "amt-fuer-zusatzleistungen-zur-ahv-iv": p(
    "Pays supplementary benefits when an old-age or disability pension is not enough, and helps with care costs.",
    "Zahlt Zusatzleistungen, wenn AHV- oder IV-Rente nicht reichen, und hilft bei Pflegekosten.",
    hours(
      "Montag bis Freitag 8.30–11.30 und 13.30–16 Uhr, Donnerstag bis 18 Uhr; Mittwochnachmittag kein Telefon",
      "Monday to Friday 8:30–11:30 and 13:30–16:00, Thursday until 18:00; no phone on Wednesday afternoon",
    ),
  ),
  laufbahnzentrum: p(
    "Career advice for young people and adults, help finding an apprenticeship, and city scholarships.",
    "Berufs- und Laufbahnberatung für Jugendliche und Erwachsene, Lehrstellensuche und städtische Stipendien.",
  ),
  "soziale-einrichtungen-und-betriebe": p(
    "Emergency shelters and supported housing, work programmes, help with addiction and city nurseries.",
    "Notunterkünfte und begleitetes Wohnen, Arbeitsintegration, Suchthilfe und städtische Kitas.",
  ),
  "support-sozialdepartement": p(
    "Services within the social department, and information about help on offer in the city.",
    "Dienste innerhalb des Sozialdepartements und Information über Hilfsangebote in der Stadt.",
  ),
  // Canton
  strassenverkehrsamt: p(
    "Driving licences, tests, number plates, vehicle inspections and road tax.",
    "Führerausweise, Prüfungen, Kontrollschilder, Fahrzeugprüfung und Verkehrsabgaben.",
    {
      ...hours(
        "Albisgütli: Montag und Dienstag 7.15–17 Uhr, Mittwoch bis Freitag 7.15–16 Uhr",
        "Albisgütli: Monday and Tuesday 7:15–17:00, Wednesday to Friday 7:15–16:00",
      ),
      address: ["Strassenverkehrsamt des Kantons Zürich", "Uetlibergstrasse 301", "8036 Zürich"],
    },
  ),
  migrationsamt: p(
    "Decides on residence and settlement permits, family reunion and visa extensions.",
    "Entscheidet über Aufenthalts- und Niederlassungsbewilligungen, Familiennachzug und Visaverlängerungen.",
    {
      ...hours("Montag bis Freitag 8–16.30 Uhr", "Monday to Friday 8:00–16:30"),
      address: ["Migrationsamt des Kantons Zürich", "Berninastrasse 45", "Postfach", "8090 Zürich"],
    },
  ),
  passbuero: p(
    "Swiss passports and biometric identity cards, and emergency passports, also at the airport.",
    "Schweizer Pässe und biometrische Identitätskarten sowie Notpässe, auch am Flughafen.",
  ),
  "kantonspolizei-zuerich": p(
    "Police for the whole canton, the airport and serious crime. Emergency: 117.",
    "Polizei für den ganzen Kanton, den Flughafen und schwere Delikte. Notruf: 117.",
  ),
  "kantonales-sozialamt": p(
    "Supervises social assistance and homes, and organises the reception of asylum seekers. For help yourself, go to your commune.",
    "Beaufsichtigt Sozialhilfe und Heime und organisiert die Aufnahme von Asylsuchenden. Hilfe für Sie selbst gibt es bei der Gemeinde.",
  ),
  "amt-fuer-militaer-und-zivilschutz": p(
    "Military service, exemption tax and civil protection.",
    "Militärdienst, Wehrpflichtersatz und Zivilschutz.",
  ),
  "handelsregisteramt-kanton-zuerich": p(
    "Enters companies in the commercial register, changes and strikes them off. Anyone may look up an entry.",
    "Trägt Firmen ins Handelsregister ein, ändert und löscht Einträge. Jede Person kann sie einsehen.",
    {
      ...hours(
        "Schalter 8–16.30 Uhr; Telefon 8–11.30 und 13–16.30 Uhr",
        "Counter 8:00–16:30; phone 8:00–11:30 and 13:00–16:30",
      ),
      address: [
        "Handelsregisteramt des Kantons Zürich",
        "Schöntalstrasse 5",
        "Postfach",
        "8090 Zürich",
      ],
    },
  ),
  gemeindeamt: p(
    "Supervises the communes and civil registries, and handles citizenship and name changes.",
    "Beaufsichtigt Gemeinden und Zivilstandsämter und behandelt Einbürgerungen und Namensänderungen.",
  ),
  namensaenderungen: p(
    "Decides on requests to change a name.",
    "Entscheidet über Gesuche um Namensänderung.",
    {
      ...hours(
        "Montag bis Donnerstag 8–11.45 und 13.30–17 Uhr, Freitag bis 16 Uhr",
        "Monday to Thursday 8:00–11:45 and 13:30–17:00, Friday until 16:00",
      ),
      address: [
        "Gemeindeamt des Kantons Zürich",
        "Namensänderung",
        "Wilhelmstrasse 10",
        "Postfach",
        "8090 Zürich",
      ],
    },
  ),
  einbuergerungen: p(
    "Takes in citizenship requests and grants cantonal citizenship.",
    "Nimmt Einbürgerungsgesuche entgegen und erteilt das Kantonsbürgerrecht.",
  ),
  "kantonale-opferhilfestelle": p(
    "Pays compensation and urgent help to victims of violence. For counselling call 142, day and night.",
    "Zahlt Soforthilfe und Entschädigung an Opfer von Gewalt. Für Beratung: 142, rund um die Uhr.",
  ),
  staatsarchiv: p(
    "Keeps the canton's records. Anyone may read them.",
    "Bewahrt die Akten des Kantons. Jede Person kann sie einsehen.",
  ),
  "fachstelle-integration": p(
    "Supports the integration of people from abroad, with courses and information in many languages.",
    "Fördert die Integration von Zugewanderten, mit Kursen und Informationen in vielen Sprachen.",
  ),
  quellensteuer: p(
    "Handles the tax taken from wages at source: corrections, and full assessments on request.",
    "Bearbeitet die Quellensteuer auf Löhnen: Korrekturen und nachträgliche ordentliche Veranlagungen.",
  ),
  "steueramt-finanzdirektion": p(
    "Assesses the self-employed and companies, and rules on disputed tax cases before they reach a court.",
    "Schätzt Selbständige und Firmen ein und entscheidet über Einsprachen, bevor ein Fall vor Gericht kommt.",
  ),
  volksschulamt: p(
    "Sets the rules for the canton's public schools.",
    "Regelt die Volksschule im Kanton.",
  ),
  "mittelschul-und-berufsbildungsamt": p(
    "Grammar schools, vocational schools and apprenticeship contracts.",
    "Mittelschulen, Berufsfachschulen und Lehrverträge.",
  ),
  "amt-fuer-jugend-und-berufsberatung": p(
    "Advice for families and young people, career guidance and the canton's scholarships.",
    "Beratung für Familien und Jugendliche, Laufbahnberatung und kantonale Stipendien.",
  ),
  "amt-fuer-arbeit": p(
    "The job centres (RAV), unemployment insurance and the public unemployment fund.",
    "Die Arbeitsvermittlungszentren (RAV), die Arbeitslosenversicherung und die öffentliche Arbeitslosenkasse.",
  ),
  "amt-fuer-wirtschaft": p(
    "Supports businesses, checks working conditions and decides on work permits for people from outside the EU and EFTA.",
    "Unterstützt Firmen, kontrolliert Arbeitsbedingungen und entscheidet über Arbeitsbewilligungen für Drittstaatsangehörige.",
  ),
  arbeitsbewilligungen: p(
    "Decides whether people from outside the EU and EFTA may work: jobs, businesses of their own, and work by asylum seekers, unpaid work included. For work permits: ab@vd.zh.ch, +41 43 259 49 49.",
    "Entscheidet, ob Menschen von ausserhalb der EU und EFTA arbeiten dürfen: Stellen, eigene Firmen und die Arbeit von Asylsuchenden, auch unbezahlte. Für Arbeitsbewilligungen: ab@vd.zh.ch, +41 43 259 49 49.",
    hours(
      "Telefon: Montag bis Freitag 9–11 und 14–16 Uhr",
      "Phone: Monday to Friday 9:00–11:00 and 14:00–16:00",
    ),
  ),
  "amt-fuer-gesundheit": p(
    "Licences for doctors and other health professions, hospitals and public health.",
    "Bewilligungen für Ärzt*innen und andere Gesundheitsberufe, Spitäler und öffentliche Gesundheit.",
  ),
  veterinaeramt: p(
    "Animal protection and animal diseases, and dogs that have bitten.",
    "Tierschutz und Tierseuchen sowie Hunde, die gebissen haben.",
  ),
  "kantonales-labor": p(
    "Checks food, drinking water and products for safety.",
    "Prüft Lebensmittel, Trinkwasser und Gebrauchsgegenstände.",
  ),
  "amt-fuer-abfall-wasser-energie-und-luft": p(
    "Protects water, air and soil, and gives support for energy renovation.",
    "Schützt Wasser, Luft und Boden und fördert energetische Sanierungen.",
  ),
  "amt-fuer-raumentwicklung": p(
    "The canton's land-use plan and protected buildings.",
    "Richtplan des Kantons und kantonale Denkmalpflege.",
  ),
  "staatsanwaltschaft-oberstaatsanwaltschaft-kanton-zuerich": p(
    "Leads criminal investigations and brings charges.",
    "Führt Strafuntersuchungen und erhebt Anklage.",
  ),
  ombudsstelle: p(
    "Independent of the administration: listens, looks into it and mediates when you feel an authority has treated you wrongly. Free, and it stops no deadline.",
    "Unabhängig von der Verwaltung: hört zu, klärt ab und vermittelt, wenn Sie sich von einer Behörde falsch behandelt fühlen. Kostenlos; Fristen laufen weiter.",
  ),
  datenschutzbeauftragte: p(
    "Watches over how authorities use your data, and advises you if one will not show or delete it.",
    "Wacht darüber, wie Behörden Ihre Daten verwenden, und berät Sie, wenn eine sie nicht zeigen oder löschen will.",
  ),
  kantonsrat: p(
    "The canton's parliament: 180 members who make its laws and budget. Anyone may send it a petition.",
    "Das Parlament des Kantons: 180 Mitglieder beschliessen Gesetze und Budget. Jede Person kann eine Petition einreichen.",
  ),
  regierungsrat: p(
    "The canton's government of seven, elected by the people.",
    "Die Regierung des Kantons mit sieben vom Volk gewählten Mitgliedern.",
  ),
  staatskanzlei: p(
    "The government's office: votes and elections, official publications and the canton's law.",
    "Stabsstelle der Regierung: Abstimmungen und Wahlen, amtliche Publikationen und Gesetzessammlung.",
  ),
  "zuercher-verkehrsverbund-zvv": p(
    "Sets fares, zones and timetables for public transport in the whole canton.",
    "Bestimmt Tarife, Zonen und Fahrpläne des öffentlichen Verkehrs im ganzen Kanton.",
  ),
  // Beside the administration
  "sozialversicherungsanstalt-des-kantons-zuerich-sva-zuerich": p(
    "Old-age and disability pensions, maternity pay, family allowances and lower health insurance premiums.",
    "AHV- und IV-Renten, Mutterschaftsentschädigung, Familienzulagen und Prämienverbilligung.",
    {
      ...hours("Montag bis Freitag 8–17 Uhr", "Monday to Friday 8:00–17:00"),
      address: ["SVA Zürich", "Röntgenstrasse 17", "Postfach", "8087 Zürich"],
    },
  ),
  "gvz-gebaeudeversicherung-kanton-zuerich": p(
    "Insures every building in the canton against fire and natural hazards, by law.",
    "Versichert von Gesetzes wegen alle Gebäude im Kanton gegen Feuer und Elementarschäden.",
  ),
  "universitaetsspital-zuerich": p(
    "The university's hospital: emergency, treatment and research.",
    "Das Spital der Universität: Notfall, Behandlung und Forschung.",
  ),
  "psychiatrische-universitaetsklinik-zuerich-puk": p(
    "Treatment for mental illness, in hospital and as an outpatient.",
    "Behandlung psychischer Erkrankungen, stationär und ambulant.",
  ),
  "bezirksrat-zuerich": p(
    "Supervises the communes of the district and hears appeals against many of their decisions.",
    "Beaufsichtigt die Gemeinden des Bezirks und behandelt Rekurse gegen viele ihrer Entscheide.",
  ),
  "statthalteramt-zuerich": p(
    "Deals with minor offences and fines in the district, and supervises police and fire services.",
    "Behandelt Übertretungen und Bussen im Bezirk und beaufsichtigt Polizei und Feuerwehr.",
  ),
  // Courts
  "schlichtungsbehoerde-in-miet-und-pachtsachen-zuerich": p(
    "Where every dispute between tenant and landlord begins: rent, notice, defects. It looks for an agreement, free of charge.",
    "Hier beginnt jeder Streit zwischen Mieter- und Vermieterschaft: Mietzins, Kündigung, Mängel. Sie sucht kostenlos eine Einigung.",
    {
      ...hours(
        "Montag bis Freitag 8–11.45 und 13.30–16.45 Uhr",
        "Monday to Friday 8:00–11:45 and 13:30–16:45",
      ),
    },
  ),
  "mietgericht-zuerich": p(
    "Decides tenancy disputes that the tenancy board could not settle.",
    "Entscheidet Mietstreitigkeiten, die in der Schlichtung nicht gelöst wurden.",
  ),
  "arbeitsgericht-zuerich": p(
    "Decides disputes between employees and employers after conciliation at the justice of the peace.",
    "Entscheidet Streit zwischen Angestellten und Arbeitgebenden, nach der Schlichtung beim Friedensrichteramt.",
  ),
  obergericht: p(
    "The canton's highest court for civil and criminal cases.",
    "Das höchste Zivil- und Strafgericht des Kantons.",
  ),
  verwaltungsgericht: p(
    "Decides disputes between people and authorities, after the first appeal.",
    "Entscheidet Streit zwischen Privaten und Behörden, nach dem ersten Rekurs.",
  ),
  sozialversicherungsgericht: p(
    "Decides disputes about pensions, unemployment pay, accident and health insurance.",
    "Entscheidet Streit über Renten, Arbeitslosengeld, Unfall- und Krankenversicherung.",
  ),
  baurekursgericht: p(
    "First court for disputes over building permits and zoning.",
    "Erste Instanz bei Streit über Baubewilligungen und Zonen.",
  ),
  steuerrekursgericht: p(
    "First court for tax disputes, after your objection to the tax office.",
    "Erste Instanz bei Steuerstreit, nach der Einsprache beim Steueramt.",
  ),
  handelsgericht: p("Decides disputes between businesses.", "Entscheidet Streit zwischen Firmen."),
};

/** Offices of which there are many of one kind: what one does, they all do. */
const KINDS: readonly [slug: RegExp, profile: OfficeProfile][] = [
  [
    /^stadtammann-und-betreibungsamt-zuerich-/,
    p(
      "Debt collection for this Kreis: issues payment orders, seizes assets and gives the debt-register extract landlords ask for. The Stadtammann also certifies signatures.",
      "Zuständig für Betreibungen im Kreis: stellt Zahlungsbefehle zu, pfändet und gibt den Betreibungsregisterauszug für die Wohnungssuche. Der Stadtammann beglaubigt auch Unterschriften.",
    ),
  ],
  [
    /^friedensrichteramt-kreise-/,
    p(
      "The justice of the peace: the first step in most lawsuits, over money, work, neighbours or inheritance. Looks for an agreement, and advises free of charge.",
      "Der erste Schritt bei den meisten Klagen: Geld, Arbeit, Nachbarschaft, Erbe. Sucht eine Einigung und gibt kostenlos Auskunft.",
      hours(
        "Montag bis Freitag 8–11.30 und 13.30–16.30 Uhr",
        "Monday to Friday 8:00–11:30 and 13:30–16:30",
      ),
    ),
  ],
  [
    /^notariat-/,
    p(
      "Notary, land register and bankruptcy office for its area: buying property, mortgages, marriage and inheritance contracts, founding a company.",
      "Notariat, Grundbuchamt und Konkursamt für sein Gebiet: Liegenschaftskauf, Hypotheken, Ehe- und Erbverträge, Firmengründung.",
    ),
  ],
  [
    /^bezirksgericht-/,
    p(
      "The court of its district: divorce and separation, wills and inheritance, disputes over rent, work and money, and criminal cases.",
      "Das Gericht des Bezirks: Scheidung und Trennung, Testament und Erbschaft, Streit um Miete, Arbeit und Geld sowie Strafverfahren.",
    ),
  ],
  [
    /^bezirksrat-/,
    p(
      "Supervises the communes of its district and hears appeals against many of their decisions.",
      "Beaufsichtigt die Gemeinden des Bezirks und behandelt Rekurse gegen viele ihrer Entscheide.",
    ),
  ],
  [
    /^statthalteramt-/,
    p(
      "Deals with minor offences and fines in its district.",
      "Behandelt Übertretungen und Bussen im Bezirk.",
    ),
  ],
  [
    /^(gemeinde|stadt)-/,
    p(
      "The commune's administration: register of residents, taxes, schools, building permits and social assistance for the people who live there.",
      "Die Verwaltung der Gemeinde: Einwohnerregister, Steuern, Schule, Baubewilligungen und Sozialhilfe für die Menschen, die dort wohnen.",
    ),
  ],
];

export const profileOf = (slug: string): OfficeProfile | null =>
  PROFILES[slug] ?? KINDS.find(([kind]) => kind.test(slug))?.[1] ?? null;
export const PROFILED_OFFICES = Object.keys(PROFILES);
/** Every profile, for the check that each has words in every language. */
export const PROFILE_TEXTS = [PROFILES, KINDS.map(([, profile]) => profile)];

/**
 * The office behind an online service where the city's register names none,
 * by the duties the offices state. Where no page settles it, the service
 * stays without one.
 */
const by = (office: string, ...ids: string[]) => ids.map((id) => [id, office] as const);
export const SERVICE_OFFICES: Readonly<Record<string, string>> = Object.fromEntries([
  ...by("bevoelkerungsamt", "42", "80", "85", "86", "88", "89", "90", "91", "92", "93", "94"),
  ...by("elektrizitaetswerk-der-stadt-zuerich", "44", "97"),
  ...by("liegenschaften-stadt-zuerich", "74", "110"),
  ...by("stadtpolizei", "72", "77", "83"),
  ...by("sozialdepartement", "159", "160", "161", "169", "254", "255", "256", "257", "258", "342"),
  ...by("schulamt", "53", "57", "61"),
  ...by("sportamt-schul-und-sportdepartement", "75", "108", "111", "112"),
  ...by("musikschule-konservatorium-zuerich", "54"),
  ...by("wasserversorgung", "82", "127"),
  ...by("entsorgung-recycling-zuerich", "10", "115"),
  ...by("steueramt-finanzdepartement", "84"),
  ...by("laufbahnzentrum", "96"),
  ...by("soziale-dienste", "79"),
  ...by("amt-fuer-zusatzleistungen-zur-ahv-iv", "126"),
  ...by("dienstabteilung-verkehr", "12"),
  ...by("departement-der-industriellen-betriebe", "134"),
]);
