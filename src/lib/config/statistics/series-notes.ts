/**
 * How each held series is counted, and what limits it (src/lib/statistics/series-notes.ts), in the
 * publisher's own terms. A test holds that every statistic a source states has a line; the pages
 * are read again by `statistics:verify`, which fails when one no longer says what is relied on.
 */
import { placesConfig } from "@/lib/config/places";
import { LI_SERIES_KEY } from "@/lib/config/places/li-series";
import { EUROSTAT_KEY, OECD_KEY, WORLD_BANK_KEY } from "@/lib/config/places/world";
import { defineSeriesNotes } from "@/lib/statistics/series-notes";
import { SO_SERIES_NOTES } from "./series-notes-so";
import { US_SERIES_NOTES } from "./series-notes-us";

const READ = "2026-12-27";
const ev = (publisher: string, url: string, expect: string[]) => ({
  publisher,
  url,
  read: READ,
  expect,
});

const WORLD_BANK_NOTES = (id: string, database = 2) =>
  `https://api.worldbank.org/v2/sources/${database}/series/${id}/metadata?format=json`;

/** Liechtenstein's office: its publications, each a file it serves to a program. */
const AS = "Amt für Statistik, Liechtenstein";
const PUBLICATIONS = "https://www.statistikportal.li/statistikportal/publications";
const yearbook = (...expect: string[]) =>
  ev(
    `${AS}: Statistisches Jahrbuch 2025`,
    `${PUBLICATIONS}/101-statistisches-jahrbuch/2025/01/2/101.2025.01.1_02_statistisches-jahrbuch-2025.pdf`,
    expect,
  );
const table = (code: string, folder: string, ...expect: string[]) =>
  ev(`${AS}: eTab, ${code}`, `https://etab.llv.li/PXWeb/api/v1/de/eTab/${folder}`, expect);
const incomeMethods = ev(
  `${AS}: Vermögen und Einkommen 2023, Methodik und Qualität`,
  `${PUBLICATIONS}/411-vermoegens-und-erwerbsverteilung/2023/01/1/411.2023.01_01_vermoegen-einkommen-2023-methodik-qualitaet.pdf`,
  ["Steuererklärungen", "genügend", "99.6%"],
);
const financeMethods = ev(
  `${AS}: Finanzstatistik 2021, Methodik und Qualität`,
  `${PUBLICATIONS}/501-oeffentliche-finanzen/2021/01/1/501.2021.01.1_01_finanzstatistik-2021-methodik-und-qualitaet.pdf`,
  ["Verwaltungsdaten", "ESVG 2010", "Abdeckungsgrad von 100%"],
);
const tradeMethods = ev(
  `${AS}: Aussenhandelsstatistik 2022, Methodik und Qualität`,
  `${PUBLICATIONS}/312-warenhandel/2022/05/2/312.2022.05.2_01_aussenhandel-2022-methodik-qualitaet.pdf`,
  ["Postleitzahl", "Zollanmeldungen"],
);
const trade = (metric: string) => ({
  source: LI_SERIES_KEY,
  metric,
  methodology: {
    en: "Customs declarations of importers and exporters, collected by the Swiss customs office, because Liechtenstein and Switzerland form one customs area. This series assigns goods to Liechtenstein by the postcode they were sent from or to.",
    de: "Zollanmeldungen der Importeure und Exporteure, erfasst vom Schweizer Bundesamt für Zoll und Grenzsicherheit, weil Liechtenstein und die Schweiz ein gemeinsames Zollgebiet bilden. Diese Reihe ordnet Waren nach der Postleitzahl des Versand- oder Empfangsorts Liechtenstein zu.",
  },
  reliability: {
    en: "Trade with Switzerland and through Switzerland is not included, so this is not all of the country's trade. The office says the postcode is not always where goods were made or sold. From 2002 electricity, returned goods and processing for others are counted too.",
    de: "Der Handel mit der Schweiz und über die Schweiz ist nicht enthalten; das ist also nicht der ganze Handel des Landes. Laut dem Amt entspricht die Postleitzahl nicht immer dem Ort, an dem die Ware hergestellt oder verkauft wurde. Seit 2002 zählen auch Strom, Rückwaren und Lohnveredelung.",
  },
  evidence: [tradeMethods],
});
const income = (metric: string) => ({
  source: LI_SERIES_KEY,
  metric,
  methodology: {
    en: "Tax returns checked by the communes' tax offices, joined with the social benefits paid out, for residents in private households. The calculation follows the European survey on income and living conditions (EU-SILC).",
    de: "Von den Gemeindesteuerkassen geprüfte Steuererklärungen, verknüpft mit den ausbezahlten Sozialleistungen, für die Bevölkerung in Privathaushalten. Die Berechnung folgt der europäischen Erhebung über Einkommen und Lebensbedingungen (EU-SILC).",
  },
  reliability: {
    en: "It covers 99.6% of the people in private households. Income from wealth is not taxed and so not declared: the office estimates it from the wealth itself, and rates that estimate only as sufficient. People in care homes and other shared homes are left out.",
    de: "Erfasst sind 99.6% der Personen in Privathaushalten. Vermögenserträge sind steuerfrei und werden nicht deklariert: Das Amt schätzt sie aus dem Vermögen und beurteilt die Qualität dieser Schätzung lediglich als genügend. Personen in Pflegeheimen und anderen Kollektivhaushalten fehlen.",
  },
  evidence: [incomeMethods],
});
const jobs = (metric: string, share: { en: string; de: string }) => ({
  source: LI_SERIES_KEY,
  metric,
  methodology: {
    en: `The office's register of companies, to which every employer must report its staff.${share.en}`,
    de: `Das Unternehmensregister des Amtes, dem alle Betriebe ihr Personal melden müssen.${share.de}`,
  },
  reliability: {
    en: "A full count, not a sample. Since 2010 everyone who works at least one hour a week is counted; until 2009 only those who worked more than six hours, so the two periods are not fully comparable.",
    de: "Eine Vollerhebung, keine Stichprobe. Seit 2010 zählen alle, die mindestens eine Stunde pro Woche arbeiten; bis 2009 nur Personen mit mehr als sechs Stunden. Die beiden Zeiträume sind deshalb nicht ganz vergleichbar.",
  },
  evidence: [yearbook("Unternehmensregister", "Bis 2009 wurden nur Personen erfasst")],
});
const civilStatus = (metric: string) => ({
  source: LI_SERIES_KEY,
  metric,
  methodology: {
    en: "Entries of the civil registry office in the central register of persons, for the permanent population.",
    de: "Eintragungen des Zivilstandsamts im Zentralen Personenregister, für die ständige Bevölkerung.",
  },
  reliability: {
    en: "A count from an official register, not an estimate. The numbers are small, so a change of a few dozen from one year to the next can be chance.",
    de: "Eine Zählung aus einem amtlichen Register, keine Schätzung. Die Zahlen sind klein: Eine Änderung um ein paar Dutzend von einem Jahr zum nächsten kann Zufall sein.",
  },
  evidence: [yearbook("Zivilstandsamt", "Zentrales Personenregister")],
});
const cars = (metric: string, share: { en: string; de: string }) => ({
  source: LI_SERIES_KEY,
  metric,
  methodology: {
    en: `The road traffic office's database: every vehicle registered in Liechtenstein on 30 June.${share.en}`,
    de: `Die Datenbank des Amtes für Strassenverkehr: alle am 30. Juni in Liechtenstein immatrikulierten Fahrzeuge.${share.de}`,
  },
  reliability: {
    en: "A full count of registrations on one day in the middle of the year, so the figure for a year is not its year-end. Company cars count where they are registered, not where they are driven.",
    de: "Eine Vollzählung der Zulassungen an einem Stichtag zur Jahresmitte; der Wert eines Jahres ist also kein Jahresendstand. Firmenwagen zählen dort, wo sie zugelassen sind, nicht wo sie fahren.",
  },
  evidence: [yearbook("Datenbank des Amtes für Strassenverkehr", "Stichtag 30. Juni")],
});

export const SERIES_NOTES = defineSeriesNotes(
  [
    {
      source: WORLD_BANK_KEY,
      methodology: {
        en: "Compiled by the World Bank from countries' official sources and from international organisations, and put into one definition for every country.",
        de: "Von der Weltbank aus amtlichen Quellen der Länder und von internationalen Organisationen zusammengestellt und für alle Länder auf eine Definition gebracht.",
      },
      reliability: {
        en: "Only as good as the national figures behind it. The World Bank says its own updates and revisions can change past values from one edition to the next.",
        de: "Nur so gut wie die nationalen Zahlen dahinter. Laut der Weltbank können Aktualisierungen und Revisionen frühere Werte von einer Ausgabe zur nächsten verändern.",
      },
      evidence: [
        ev(
          "World Bank: Methodologies",
          "https://datahelpdesk.worldbank.org/knowledgebase/articles/906531-methodologies",
          ["generally rely on official sources", "updates and revisions over time"],
        ),
      ],
    },
    {
      source: WORLD_BANK_KEY,
      metric: "crime.homicide.rate",
      methodology: {
        en: "Compiled by the UN Office on Drugs and Crime from countries' criminal justice records and from health statistics, per 100,000 residents.",
        de: "Vom UNO-Büro für Drogen- und Verbrechensbekämpfung aus Justizdaten der Länder und Gesundheitsstatistiken zusammengestellt, je 100 000 Einwohnerinnen und Einwohner.",
      },
      reliability: {
        en: "Countries differ in what they classify as intentional homicide and in how well they record it. In a small country one case moves the rate a lot: with 40,000 residents, one death is 2.5 per 100,000.",
        de: "Länder unterscheiden sich darin, was sie als vorsätzliche Tötung einstufen und wie gut sie es erfassen. In einem kleinen Land bewegt ein Fall die Rate stark: Bei 40 000 Einwohnerinnen und Einwohnern sind das 2,5 je 100 000.",
      },
      evidence: [
        ev(
          "World Bank: notes on intentional homicides (UNODC)",
          WORLD_BANK_NOTES("VC.IHR.PSRC.P5"),
          ["Caution should therefore be applied", "criminal justice sources"],
        ),
      ],
    },
    ...["voice", "stability", "effectiveness", "regulation", "rule_of_law", "corruption"].map(
      (dimension) => ({
        source: WORLD_BANK_KEY,
        metric: `governance.wgi.${dimension}`,
        methodology: {
          en: "Not a count: a weighted average of how surveys, experts and organisations rate the country, turned into a score by a statistical model.",
          de: "Keine Zählung: ein gewichteter Durchschnitt aus Umfragen und den Einschätzungen von Fachleuten und Organisationen, mit einem statistischen Modell in einen Wert umgerechnet.",
        },
        reliability: {
          en: "It measures perceptions. The publisher gives a margin of error with every score, wider where fewer sources rate a country; a small difference between two countries may mean nothing.",
          de: "Gemessen werden Einschätzungen. Der Herausgeber gibt zu jedem Wert eine Fehlerspanne an; sie ist grösser, wo weniger Quellen ein Land bewerten. Ein kleiner Unterschied zwischen zwei Ländern sagt womöglich nichts aus.",
        },
        evidence: [
          ev(
            "World Bank: Worldwide Governance Indicators, documentation",
            "https://www.worldbank.org/en/publication/worldwide-governance-indicators/documentation",
            ["accompanied by standard errors", "difficult to measure with precision"],
          ),
        ],
      }),
    ),
    {
      source: WORLD_BANK_KEY,
      metric: "population.mid_year",
      methodology: {
        en: "Estimates for the middle of the year, from the UN's population projections and countries' own statistics, counting all residents whatever their status.",
        de: "Schätzungen für die Jahresmitte aus den Bevölkerungsprojektionen der UNO und den Statistiken der Länder; gezählt werden alle Einwohnerinnen und Einwohner unabhängig vom Status.",
      },
      reliability: {
        en: "An estimate from a model, not a count. Where a country's own office counts its residents, that count is the better figure for the country alone.",
        de: "Eine Schätzung aus einem Modell, keine Zählung. Wo das Statistikamt eines Landes selbst zählt, ist diese Zahl für das Land allein die bessere.",
      },
      evidence: [
        ev("World Bank: notes on total population", WORLD_BANK_NOTES("SP.POP.TOTL"), [
          "midyear estimates",
          "susceptible to biases and errors",
        ]),
      ],
    },
    {
      source: OECD_KEY,
      methodology: {
        en: "Reported by each member's government and put into the OECD's own classification, so that the same tax or spending counts the same way in every country.",
        de: "Von den Regierungen der Mitgliedstaaten gemeldet und in die Klassifikation der OECD eingeordnet, damit dieselbe Steuer oder Ausgabe in jedem Land gleich zählt.",
      },
      reliability: {
        en: "Recent years are mostly recorded when the tax became due, earlier years often when it was paid, so a long series can hold a break. Only compulsory payments to the state count: what the law makes people pay to a private insurer does not.",
        de: "Neuere Jahre sind meist nach dem Entstehen der Steuerschuld erfasst, frühere oft nach dem Zahlungseingang; eine lange Reihe kann deshalb einen Bruch enthalten. Nur obligatorische Zahlungen an den Staat zählen; was das Gesetz an private Versicherungen zu zahlen vorschreibt, zählt nicht.",
      },
      evidence: [
        ev(
          "OECD: Classification of Taxes and Interpretative Guide",
          "https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/global-tax-revenues/oecd-classification-taxes-interpretative-guide.pdf",
          ["predominantly recorded on an accrual basis", "compulsory unrequited payments"],
        ),
      ],
    },
    {
      source: EUROSTAT_KEY,
      methodology: {
        en: "The government accounts each country's statistical office sends to Eurostat under the European system of accounts (ESA 2010), taken mainly from administrative records.",
        de: "Die Staatskonten, die das Statistikamt jedes Landes nach dem Europäischen System Volkswirtschaftlicher Gesamtrechnungen (ESVG 2010) an Eurostat übermittelt, vor allem aus Verwaltungsdaten.",
      },
      reliability: {
        en: "Eurostat rates the overall accuracy as high. Figures are revised after they first appear, twice a year or more often.",
        de: "Eurostat stuft die Genauigkeit insgesamt als hoch ein. Die Zahlen werden nach der ersten Veröffentlichung revidiert, zweimal im Jahr oder öfter.",
      },
      evidence: [
        ev(
          "Eurostat: Government revenue, expenditure and main aggregates, metadata",
          "https://ec.europa.eu/eurostat/cache/metadata/en/gov_10a_main_esms.htm",
          ["high level of overall accuracy", "administrative and other records"],
        ),
      ],
    },
    {
      source: "eurostat-regions-be",
      methodology: {
        en: "Regional figures each country's statistical office sends to Eurostat, mostly from registers and administrative records.",
        de: "Regionale Zahlen, die das Statistikamt jedes Landes an Eurostat übermittelt, meist aus Registern und Verwaltungsdaten.",
      },
      reliability: {
        en: "Some countries send estimates based on a census or a projection where no register exists.",
        de: "Einige Länder übermitteln Schätzungen aus einer Volkszählung oder einer Projektion, wo es kein Register gibt.",
      },
      evidence: [
        ev(
          "Eurostat: Regional demographic statistics, metadata",
          "https://ec.europa.eu/eurostat/cache/metadata/en/demo_r_gind3_esms.htm",
          ["administrative data and registered data", "provide estimated data"],
        ),
      ],
    },
    {
      source: "eurostat-regions-ch-li",
      methodology: {
        en: "Regional figures each country's statistical office sends to Eurostat, mostly from registers and administrative records.",
        de: "Regionale Zahlen, die das Statistikamt jedes Landes an Eurostat übermittelt, meist aus Registern und Verwaltungsdaten.",
      },
      reliability: {
        en: "Some countries send estimates based on a census or a projection where no register exists.",
        de: "Einige Länder übermitteln Schätzungen aus einer Volkszählung oder einer Projektion, wo es kein Register gibt.",
      },
      evidence: [
        ev(
          "Eurostat: Regional demographic statistics, metadata",
          "https://ec.europa.eu/eurostat/cache/metadata/en/demo_r_gind3_esms.htm",
          ["administrative data and registered data", "provide estimated data"],
        ),
      ],
    },
    {
      source: "li-government-expenditure",
      methodology: {
        en: "The accounts of the state, the communes and the social insurance funds, put into the European system of accounts (ESA 2010) and divided by GDP.",
        de: "Die Rechnungen von Land, Gemeinden und Sozialversicherungen, nach dem Europäischen System Volkswirtschaftlicher Gesamtrechnungen (ESVG 2010) aufbereitet und durch das BIP geteilt.",
      },
      reliability: {
        en: "Every public body is covered. The figures appear about 16 months after the year ends, and can differ from the bodies' own published accounts because the European rules count some items differently.",
        de: "Alle öffentlichen Haushalte sind erfasst. Die Zahlen erscheinen rund 16 Monate nach Jahresende und können von den veröffentlichten Jahresrechnungen abweichen, weil die europäischen Regeln manches anders zählen.",
      },
      evidence: [financeMethods],
    },
    {
      source: "li-fiscal-ratio",
      methodology: {
        en: "Taxes of the state and the communes plus compulsory social insurance contributions, from the tax administration's databases and the communes' accounts, divided by GDP.",
        de: "Steuern von Land und Gemeinden plus obligatorische Sozialabgaben, aus den Datenbanken der Steuerverwaltung und den Gemeinderechnungen, geteilt durch das BIP.",
      },
      reliability: {
        en: "The amounts come from the authorities' own books. The ratio also moves when GDP is revised, and GDP for the latest years is provisional.",
        de: "Die Beträge stammen aus den Büchern der Behörden. Die Quote ändert sich auch, wenn das BIP revidiert wird; das BIP der letzten Jahre ist provisorisch.",
      },
      evidence: [yearbook("Datenbanken der Steuerverwaltung")],
    },
    {
      source: LI_SERIES_KEY,
      methodology: {
        en: "Compiled by Liechtenstein's Office of Statistics, mostly from the administration's own registers, under the quality rules of the European Statistical System.",
        de: "Vom Amt für Statistik des Fürstentums Liechtenstein erstellt, meist aus Registern der Verwaltung, nach den Qualitätsregeln des Europäischen Statistischen Systems.",
      },
      reliability: {
        en: "In a country of about 41,000 people small numbers move percentages a lot.",
        de: "In einem Land mit rund 41 000 Menschen bewegen kleine Zahlen die Prozentwerte stark.",
      },
      evidence: [yearbook("Europäische Statistische System ermöglicht")],
    },
    {
      source: LI_SERIES_KEY,
      metric: "population.on_31_december",
      methodology: {
        en: "The central register of persons on 31 December: everyone who has lived in Liechtenstein for 12 months or intends to. Asylum seekers and people here for a shorter time are not counted.",
        de: "Das Zentrale Personenregister am 31. Dezember: alle, die seit 12 Monaten in Liechtenstein wohnen oder dies beabsichtigen. Asylsuchende und Personen mit kürzerem Aufenthalt zählen nicht dazu.",
      },
      reliability: {
        en: "A full count from a register. The office changed its definition of the population in late 2024, so check its own notes before comparing recent years with earlier ones.",
        de: "Eine Vollzählung aus einem Register. Das Amt hat die Definition der Bevölkerung Ende 2024 angepasst; vor einem Vergleich neuer mit früheren Jahren lohnt sich ein Blick in seine Hinweise.",
      },
      evidence: [
        yearbook("Zur ständigen Bevölkerung Liechtensteins zählen", "Definition der Bevölkerung"),
      ],
    },
    civilStatus("population.births"),
    civilStatus("population.deaths"),
    {
      source: LI_SERIES_KEY,
      metric: "population.net_migration",
      methodology: {
        en: "Moves into and out of the permanent population over the year, from the register of persons, counted by the European rules for long-term migration.",
        de: "Zu- und Wegzüge der ständigen Bevölkerung im Lauf des Jahres aus dem Personenregister, nach den europäischen Vorgaben für Langzeitmigration.",
      },
      reliability: {
        en: "The difference of two much larger numbers, so it swings from year to year. The office changed its definition of the population in late 2024, which can affect the years around it.",
        de: "Die Differenz zweier viel grösserer Zahlen, deshalb schwankt sie von Jahr zu Jahr. Das Amt hat die Definition der Bevölkerung Ende 2024 angepasst, was die Jahre darum herum beeinflussen kann.",
      },
      evidence: [yearbook("Langzeitmigration der ständigen Bevölkerung")],
    },
    {
      source: LI_SERIES_KEY,
      metric: "population.naturalisations",
      methodology: {
        en: "Every naturalisation recorded by the civil registry office, of people living in Liechtenstein and abroad.",
        de: "Alle vom Zivilstandsamt erfassten Einbürgerungen von Personen mit Wohnsitz in Liechtenstein und im Ausland.",
      },
      reliability: {
        en: "Missing cases are unlikely, because only one office records them. The law changed several times and opened new ways to citizenship, which explains jumps in the series; other countries often do not count people living abroad.",
        de: "Fehlende Fälle sind unwahrscheinlich, weil nur ein Amt sie erfasst. Das Gesetz wurde mehrmals geändert und öffnete neue Wege zum Bürgerrecht, was Sprünge in der Reihe erklärt; andere Staaten zählen Personen im Ausland oft nicht mit.",
      },
      evidence: [
        ev(
          `${AS}: Einbürgerungsstatistik 2022, Methodik und Qualität`,
          `${PUBLICATIONS}/232-einbuergerungen/2022/01/1/232.2022.01.1_01_einbuergerungen-2022-methodik-und-qualitaet.pdf`,
          ["erfassung der Einbürgerungen ist unwahrscheinlich", "Zivilstandsamt"],
        ),
      ],
    },
    jobs("work.employed", { en: "", de: "" }),
    jobs("work.commuters_from_abroad", {
      en: " The share is worked out here from the office's two counts: people living abroad, divided by everyone employed.",
      de: " Der Anteil ist hier aus zwei Zählungen des Amtes gerechnet: Personen mit Wohnsitz im Ausland, geteilt durch alle Beschäftigten.",
    }),
    {
      source: LI_SERIES_KEY,
      metric: "work.registered_unemployment",
      methodology: {
        en: "People registered as unemployed with the public employment service at the end of each month, divided by residents who work (in the country or abroad) or are registered; the average of the twelve months.",
        de: "Personen, die Ende Monat beim Arbeitsmarktservice als arbeitslos gemeldet sind, geteilt durch die Einwohnerinnen und Einwohner, die (im In- oder Ausland) arbeiten oder gemeldet sind; Durchschnitt der zwölf Monate.",
      },
      reliability: {
        en: "Not a survey of households, so people who look for work without registering are missing; the office says often only those entitled to benefits register. Do not set it beside another country's survey-based rate.",
        de: "Keine Befragung der Haushalte: Wer Arbeit sucht, ohne sich zu melden, fehlt. Laut dem Amt melden sich vielfach nur Personen mit Anspruch auf Arbeitslosenentschädigung. Nicht mit den aus Befragungen gewonnenen Quoten anderer Länder vergleichen.",
      },
      evidence: [
        ev(
          `${AS}: Arbeitslosenstatistik 2021`,
          `${PUBLICATIONS}/728-arbeitslosenstatistik/2021/01/728.2021.01_01_arbeitslosenstatistik-2021.pdf`,
          ["Arbeitsmarktservice", "privaten Haushalte"],
        ),
      ],
    },
    {
      source: LI_SERIES_KEY,
      metric: "work.median_wage_chf",
      methodology: {
        en: "The wages employers report to the tax administration, for everyone employed in Liechtenstein wherever they live. Part-time wages are converted to full-time, and a twelfth of the 13th month's pay is included.",
        de: "Die Löhne, die Arbeitgeber der Steuerverwaltung melden, für alle Beschäftigten in Liechtenstein unabhängig vom Wohnort. Teilzeitlöhne sind auf Vollzeit hochgerechnet; ein Zwölftel des 13. Monatslohns ist enthalten.",
      },
      reliability: {
        en: "Taken from the employers' reports, not from a sample. The office publishes it every second year, and it says nothing of prices: a higher wage is not higher purchasing power.",
        de: "Aus den Meldungen der Arbeitgeber, keine Stichprobe. Das Amt veröffentlicht sie alle zwei Jahre. Über Preise sagt die Zahl nichts: Ein höherer Lohn ist nicht mehr Kaufkraft.",
      },
      evidence: [
        ev(
          `${AS}: Lohnstatistik 2008 (Methodik)`,
          `${PUBLICATIONS}/731-lohnstatistik/2008/01/1/731.2008.01_01_lohnstatistik-2008.pdf`,
          ["Lohnmeldungen der Arbeitgeber", "13. Monatslohns"],
        ),
      ],
    },
    {
      source: LI_SERIES_KEY,
      metric: "economy.gdp_chf",
      methodology: {
        en: "National accounts by the European system (ESA 2010), built from administrative data, tax assessments among them.",
        de: "Volkswirtschaftliche Gesamtrechnung nach dem europäischen System (ESVG 2010), erstellt aus Verwaltungsdaten, darunter die Steuerveranlagung.",
      },
      reliability: {
        en: "The office changed its method for 2023 and did not recalculate earlier years. By the old method 2023 is 7,346.3 million francs, by the new one 7,503.8 million: that step is a change of method, not growth. The latest year is provisional.",
        de: "Das Amt hat die Methode für 2023 geändert und frühere Jahre nicht neu berechnet. Nach der alten Methode beträgt das BIP 2023 7346.3 Millionen Franken, nach der neuen 7503.8 Millionen: Dieser Sprung ist ein Methodenwechsel, kein Wachstum. Das letzte Jahr ist provisorisch.",
      },
      evidence: [
        yearbook("ESVG 2010"),
        table(
          "301.201",
          "Volkswirtschaft und Preise/Volkswirtschaftliche Gesamtrechnungen/ESVG 2010 neu/301.201.px",
          "2023",
          "Bruttoinlandsprodukt (BIP)",
        ),
      ],
    },
    trade("trade.goods_exports_chf"),
    trade("trade.goods_imports_chf"),
    {
      source: LI_SERIES_KEY,
      metric: "health.spending_per_person_chf",
      methodology: {
        en: "Health accounts by the handbook of the WHO, the OECD and Eurostat (System of Health Accounts 2011), put together from more than 30 data sources, for care of residents at home and abroad.",
        de: "Gesundheitsausgabenrechnung nach dem Handbuch von WHO, OECD und Eurostat (System of Health Accounts 2011), aus über 30 Datenquellen, für Leistungen an Einwohnerinnen und Einwohner im In- und Ausland.",
      },
      reliability: {
        en: "Part of the staff costs of the Covid-19 pandemic is missing, for lack of resources, as the office notes on the table. The amounts are not adjusted for prices.",
        de: "Ein Teil der Personalkosten der Covid-19-Pandemie fehlt mangels Ressourcen, wie das Amt zur Tabelle vermerkt. Die Beträge sind nicht um die Teuerung bereinigt.",
      },
      evidence: [yearbook("A System of Health Accounts 2011", "über 30 weiteren Datenquellen")],
    },
    income("income.gini"),
    income("income.median_disposable_chf"),
    {
      source: LI_SERIES_KEY,
      metric: "environment.greenhouse_gases",
      methodology: {
        en: "The national greenhouse gas inventory, with what land use and forests release or absorb included.",
        de: "Das nationale Treibhausgasinventar, einschliesslich dessen, was Bodennutzung und Wald freisetzen oder aufnehmen.",
      },
      reliability: {
        en: "Calculated, not measured. The whole series is recalculated every year, so past values can change. Forests and land use vary by year; a total without them is a different number.",
        de: "Berechnet, nicht gemessen. Die ganze Zeitreihe wird jedes Jahr neu gerechnet, frühere Werte können sich also ändern. Wald und Bodennutzung schwanken von Jahr zu Jahr; ein Total ohne sie ist eine andere Zahl.",
      },
      evidence: [
        yearbook("jährlich neu gerechnet", "Bodennutzungsveränderung und Forstwirtschaft"),
      ],
    },
    {
      source: LI_SERIES_KEY,
      metric: "environment.municipal_waste_per_person",
      methodology: {
        en: "Waste from households and similar waste from businesses, burnt or recycled, divided by the population at the start of the year.",
        de: "Abfälle aus Haushalten und vergleichbare Abfälle aus Industrie und Gewerbe, verbrannt oder verwertet, geteilt durch die Bevölkerung zu Jahresbeginn.",
      },
      reliability: {
        en: "It includes waste of shops and firms whose workers mostly live abroad, so it is more than what a resident throws away.",
        de: "Enthalten sind Abfälle von Geschäften und Betrieben, deren Beschäftigte zu einem grossen Teil im Ausland wohnen. Die Zahl ist also höher als das, was eine Einwohnerin oder ein Einwohner wegwirft.",
      },
      evidence: [yearbook("Siedlungsabfälle sind Abfälle, die aus Haushalten stammen")],
    },
    {
      source: LI_SERIES_KEY,
      metric: "energy.use_per_person",
      methodology: {
        en: "Put together from several sources, one for each kind of energy, and divided by the population on 31 December.",
        de: "Zusammengestellt aus mehreren Erhebungsquellen, je nach Energieträger, geteilt durch die Bevölkerung am 31. Dezember.",
      },
      reliability: {
        en: "For heating oil, diesel and petrol the office knows only what was imported or sold, not what was used here. Petrol and diesel sold to drivers from abroad are included, and that amount swings with prices.",
        de: "Bei Heizöl, Diesel und Benzin kennt das Amt nur Import oder Verkauf, nicht den Verbrauch im Land. An Personen aus dem Ausland verkauftes Benzin und Diesel sind enthalten, und diese Menge schwankt mit den Preisen.",
      },
      evidence: [
        yearbook("im Ausland wohnhafte Personen", "nicht jedoch der inländische Verbrauch"),
      ],
    },
    cars("transport.cars", { en: "", de: "" }),
    cars("transport.electric_car_share", {
      en: " The share is worked out here from the office's two counts: electric cars, divided by all passenger cars.",
      de: " Der Anteil ist hier aus zwei Zählungen des Amtes gerechnet: elektrische Personenwagen, geteilt durch alle Personenwagen.",
    }),
    ...SO_SERIES_NOTES,
    ...US_SERIES_NOTES,
  ],
  placesConfig,
);
