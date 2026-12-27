/**
 * Statistics about a whole country's people and economy that one country's office publishes and
 * another's does not, or not in full (src/lib/statistics/gaps.ts). Each line rests on what the
 * office itself says; a proposal is Solon's own and says so. Written in English and in German,
 * the language of the places the lines are about.
 */
import { brand } from "@/lib/brand/brand";
import type { LocalizedText } from "@/lib/config/places/schema";

const READ = "2026-12-27";
const ev = (publisher: string, url: string, expect: string[]) => ({
  publisher,
  url,
  read: READ,
  expect,
});
const country = (value: string) => ({ scheme: "iso_3166_1", value });

const AUTHOR = `${brand.name}'s configuration (2026-12-27).`;
const PROPOSED = `${brand.name}'s configuration (2026-12-27). A possibility stated for discussion; not a recommendation to the office and not a finding about it.`;

const LI_OFFICE = "li.amt-fuer-statistik";
const LI_SOCIAL = "li.amt-fuer-soziale-dienste";
const LI_PUBLISHER = "Amt für Statistik, Liechtenstein";
const programme = (...expect: string[]) =>
  ev(
    "Amt für Statistik, Liechtenstein: Statistisches Programm 2025/26",
    "https://www.statistikportal.li/statistikportal/publications/151-amt-fuer-statistik/2025/01/1/150.2025.01.1_01_statistisches-programm.pdf",
    expect,
  );
const yearbook = (...expect: string[]) =>
  ev(
    "Amt für Statistik, Liechtenstein: Statistisches Jahrbuch 2025",
    "https://www.statistikportal.li/statistikportal/publications/101-statistisches-jahrbuch/2025/01/2/101.2025.01.1_02_statistisches-jahrbuch-2025.pdf",
    expect,
  );
const BFS = "Bundesamt für Statistik (BFS)";
const AUSTRIA = "Statistik Austria";
const ICELAND = "Statistics Iceland (Hagstofa Íslands)";

/** The objection every survey or register of persons in a small country meets. */
const PRIVACY = {
  risk: {
    en: "In a small country a detailed table can point to one person or one firm.",
    de: "In einem kleinen Land kann eine detaillierte Tabelle auf eine einzelne Person oder Firma hinweisen.",
  },
  safeguard: {
    en: "Publish for the whole country, leave out cells with few cases, and join years where one year holds too few.",
    de: "Für das ganze Land veröffentlichen, Felder mit wenigen Fällen weglassen und Jahre zusammenfassen, wo ein Jahr zu wenige enthält.",
  },
};
const BURDEN = {
  risk: {
    en: "Where few people live, a survey must ask a large part of them, and the same households are asked again and again.",
    de: "Wo wenige Menschen leben, muss eine Befragung einen grossen Teil von ihnen erreichen, und dieselben Haushalte werden immer wieder gefragt.",
  },
  safeguard: {
    en: "Take from registers what they already hold, ask only the rest, keep answering voluntary and spread the survey over several years.",
    de: "Aus Registern übernehmen, was dort schon steht, nur den Rest erfragen, die Teilnahme freiwillig halten und die Erhebung über mehrere Jahre verteilen.",
  },
};

interface TopicText {
  key: string;
  label: LocalizedText;
  question: LocalizedText;
  purposes: LocalizedText[];
  /** The one thing measured, as the table's column names it. */
  measured: { key: string; label: LocalizedText };
  cautions: LocalizedText[];
  risks: { risk: LocalizedText; safeguard: LocalizedText }[];
  companions: LocalizedText[];
}
const topic = ({ measured, ...t }: TopicText) => ({ ...t, variants: [measured], author: AUTHOR });

export const NATIONAL_TOPICS = [
  topic({
    key: "income.living_conditions",
    label: { en: "What households go without", de: "Worauf Haushalte verzichten müssen" },
    question: {
      en: "How many people cannot afford things most take for granted, such as heating, a proper meal or an unexpected bill?",
      de: "Wie viele Menschen können sich nicht leisten, was für die meisten selbstverständlich ist, etwa Heizen, eine vollwertige Mahlzeit oder eine unerwartete Rechnung?",
    },
    purposes: [
      {
        en: "Income alone does not show who struggles: two households with the same income can have very different rents, debts or care costs.",
        de: "Das Einkommen allein zeigt nicht, wer in Schwierigkeiten ist: Zwei Haushalte mit gleichem Einkommen können ganz verschiedene Mieten, Schulden oder Pflegekosten haben.",
      },
      {
        en: "To see whether support reaches the people it is meant for, and to compare with neighbouring countries that ask the same questions.",
        de: "Um zu sehen, ob Unterstützung jene erreicht, für die sie gedacht ist, und um mit Nachbarländern zu vergleichen, die dieselben Fragen stellen.",
      },
    ],
    measured: {
      key: "household_survey",
      label: {
        en: "A survey of households on income and living conditions",
        de: "Eine Befragung der Haushalte zu Einkommen und Lebensbedingungen",
      },
    },
    cautions: [
      {
        en: "It rests on a sample and on people's own answers, so it carries a margin of error, wider in a small country.",
        de: "Sie beruht auf einer Stichprobe und auf eigenen Angaben und hat deshalb eine Fehlerspanne, die in einem kleinen Land grösser ist.",
      },
    ],
    risks: [BURDEN, PRIVACY],
    companions: [
      {
        en: "Household size, age and housing costs.",
        de: "Haushaltsgrösse, Alter und Wohnkosten.",
      },
      { en: "The margin of error beside every figure.", de: "Die Fehlerspanne bei jeder Zahl." },
    ],
  }),
  topic({
    key: "prices.homes",
    label: { en: "What homes cost to buy", de: "Was Wohneigentum kostet" },
    question: {
      en: "How have the prices of houses and flats changed, and what is paid for them today?",
      de: "Wie haben sich die Preise von Häusern und Wohnungen verändert, und was wird heute dafür bezahlt?",
    },
    purposes: [
      {
        en: "To tell whether people who live and earn in the country can still buy a home in it.",
        de: "Um zu erkennen, ob sich Menschen, die im Land leben und verdienen, dort noch ein Eigenheim leisten können.",
      },
      {
        en: "To notice early when prices and mortgages run ahead of incomes, which can endanger banks and households alike.",
        de: "Um früh zu bemerken, wenn Preise und Hypotheken den Einkommen davonlaufen, was Banken und Haushalte gefährden kann.",
      },
    ],
    measured: {
      key: "sale_prices",
      label: {
        en: "Prices of homes sold, as an index or an average",
        de: "Preise verkaufter Wohnobjekte, als Index oder Durchschnitt",
      },
    },
    cautions: [
      {
        en: "An average moves when larger or better homes are sold that year; an index has to adjust for that.",
        de: "Ein Durchschnitt ändert sich schon, wenn in einem Jahr grössere oder bessere Objekte verkauft werden; ein Index muss das ausgleichen.",
      },
    ],
    risks: [PRIVACY],
    companions: [
      {
        en: "How many sales the figure rests on, and the kind of home.",
        de: "Auf wie vielen Verkäufen die Zahl beruht, und die Art des Objekts.",
      },
    ],
  }),
  topic({
    key: "prices.consumer_index",
    label: { en: "How fast prices rise", de: "Wie schnell die Preise steigen" },
    question: {
      en: "How much more do the things households buy cost than a year ago, measured in the country itself?",
      de: "Wie viel teurer als vor einem Jahr ist, was Haushalte kaufen, gemessen im Land selbst?",
    },
    purposes: [
      {
        en: "Wages, rents and pensions are often adjusted by such an index, so it decides what many people receive or pay.",
        de: "Löhne, Mieten und Renten werden oft nach einem solchen Index angepasst; er entscheidet also mit, was viele Menschen erhalten oder zahlen.",
      },
      {
        en: "To tell a real rise in wages or in the economy from one that only follows prices.",
        de: "Um einen echten Anstieg der Löhne oder der Wirtschaft von einem zu unterscheiden, der nur den Preisen folgt.",
      },
    ],
    measured: {
      key: "own_index",
      label: {
        en: "A consumer price index from prices in the country",
        de: "Ein Konsumentenpreisindex aus Preisen im Land",
      },
    },
    cautions: [
      {
        en: "An index describes an average basket. A household that spends more on rent or medicine sees another rise.",
        de: "Ein Index beschreibt einen durchschnittlichen Warenkorb. Wer mehr für Miete oder Medikamente ausgibt, erlebt eine andere Teuerung.",
      },
    ],
    risks: [
      {
        risk: {
          en: "A full price survey costs much for a small market that shares its shops with its neighbour.",
          de: "Eine vollständige Preiserhebung ist teuer für einen kleinen Markt, der sich die Läden mit dem Nachbarland teilt.",
        },
        safeguard: {
          en: "Measure only what is local, such as rents, water, waste and public services, and keep the neighbour's figures for the rest.",
          de: "Nur messen, was örtlich ist, etwa Mieten, Wasser, Abfall und öffentliche Dienste, und für den Rest die Zahlen des Nachbarlands verwenden.",
        },
      },
    ],
    companions: [
      {
        en: "What the basket holds and which prices come from another country.",
        de: "Was der Warenkorb enthält und welche Preise aus einem anderen Land stammen.",
      },
    ],
  }),
  topic({
    key: "economy.real_gdp",
    label: {
      en: "Whether the economy really grew",
      de: "Ob die Wirtschaft wirklich gewachsen ist",
    },
    question: {
      en: "How much more did the economy produce than the year before, once higher prices are taken out?",
      de: "Wie viel mehr als im Vorjahr hat die Wirtschaft erzeugt, wenn man die höheren Preise herausrechnet?",
    },
    purposes: [
      {
        en: "Without it a rise in GDP cannot be read: it may be more work done or only higher prices.",
        de: "Ohne diese Angabe lässt sich ein Anstieg des BIP nicht deuten: Es kann mehr geleistet worden sein, oder nur die Preise sind gestiegen.",
      },
    ],
    measured: {
      key: "price_adjusted",
      label: { en: "GDP with price changes taken out", de: "Preisbereinigtes (reales) BIP" },
    },
    cautions: [
      {
        en: "The result depends on which prices are used. For an economy that sells mostly abroad, consumer prices are the wrong measure.",
        de: "Das Ergebnis hängt davon ab, welche Preise verwendet werden. Für eine Wirtschaft, die vor allem ins Ausland verkauft, sind Konsumentenpreise das falsche Mass.",
      },
    ],
    risks: [
      {
        risk: {
          en: "With a few large firms, one of them can move the whole figure and be recognised in it.",
          de: "Bei wenigen grossen Unternehmen kann eines die ganze Zahl bewegen und darin erkennbar sein.",
        },
        safeguard: {
          en: "Publish the total and broad sectors only, and say when one firm explains a change without naming it.",
          de: "Nur das Total und grobe Sektoren veröffentlichen und sagen, wenn ein einzelnes Unternehmen eine Änderung erklärt, ohne es zu nennen.",
        },
      },
    ],
    companions: [
      {
        en: "The unadjusted figure beside it, and the prices used.",
        de: "Daneben die unbereinigte Zahl und die verwendeten Preise.",
      },
    ],
  }),
  topic({
    key: "social.assistance",
    label: { en: "Who needs social assistance", de: "Wer Sozialhilfe braucht" },
    question: {
      en: "How many people live on social assistance, for how long, and in what situation?",
      de: "Wie viele Menschen leben von Sozialhilfe, wie lange und in welcher Lage?",
    },
    purposes: [
      {
        en: "To see which groups the other insurances miss, such as single parents or people who have used up unemployment benefits.",
        de: "Um zu sehen, wen die anderen Versicherungen nicht auffangen, etwa Alleinerziehende oder Ausgesteuerte.",
      },
      {
        en: "To judge whether help leads people back to an income of their own.",
        de: "Um zu beurteilen, ob die Hilfe Menschen zu einem eigenen Einkommen zurückführt.",
      },
    ],
    measured: {
      key: "recipients",
      label: {
        en: "Recipients by age, household and length of support",
        de: "Beziehende nach Alter, Haushalt und Bezugsdauer",
      },
    },
    cautions: [
      {
        en: "It counts those who receive help, not those who are poor: many people entitled to it do not ask.",
        de: "Gezählt wird, wer Hilfe erhält, nicht wer arm ist: Viele Anspruchsberechtigte melden sich nicht.",
      },
    ],
    risks: [PRIVACY],
    companions: [
      {
        en: "The share of the population, not only the number, and the rules for who is entitled.",
        de: "Der Anteil an der Bevölkerung, nicht nur die Anzahl, und die Regeln, wer Anspruch hat.",
      },
    ],
  }),
  topic({
    key: "health.home_care",
    label: { en: "Care at home", de: "Hilfe und Pflege zu Hause" },
    question: {
      en: "How many people are cared for at home, how much care do they get, and who gives it?",
      de: "Wie viele Menschen werden zu Hause gepflegt, wie viel Pflege erhalten sie, und wer leistet sie?",
    },
    purposes: [
      {
        en: "To plan: as more people grow old, care at home decides how many places in care homes and how many workers are needed.",
        de: "Für die Planung: Wenn mehr Menschen alt werden, entscheidet die Pflege zu Hause mit, wie viele Heimplätze und Fachkräfte es braucht.",
      },
    ],
    measured: {
      key: "clients_and_services",
      label: {
        en: "Clients, hours of care and staff of all providers",
        de: "Klientinnen und Klienten, Pflegestunden und Personal aller Anbieter",
      },
    },
    cautions: [
      {
        en: "It leaves out the care relatives give, which is often the larger part.",
        de: "Die Pflege durch Angehörige fehlt darin, und sie ist oft der grössere Teil.",
      },
    ],
    risks: [PRIVACY],
    companions: [
      {
        en: "Age groups, and hours as well as clients.",
        de: "Altersgruppen, und Stunden neben der Zahl der Betreuten.",
      },
    ],
  }),
];

const published = (
  topicKey: string,
  variant: string,
  place: string,
  publisher: string,
  summary: LocalizedText,
  evidence: ReturnType<typeof ev>,
) => ({
  topic: topicKey,
  place: country(place),
  variant,
  status: "published",
  publisher,
  summary,
  evidence: [evidence],
});

export const NATIONAL_COVERAGE = [
  {
    topic: "income.living_conditions",
    place: country("LI"),
    variant: "household_survey",
    status: "not_collected",
    office: LI_OFFICE,
    publisher: LI_PUBLISHER,
    summary: {
      en: "The office is studying whether a survey on living conditions like the European one (EU-SILC) is feasible. Its 2025/26 programme says a survey in parallel with Switzerland in 2026 is not possible and another way is being sought. What it publishes on income and poverty comes from tax returns and benefit records.",
      de: "Das Amt prüft in einer Machbarkeitsstudie eine Befragung über Lebensbedingungen nach dem Vorbild der europäischen (EU-SILC). Laut dem Programm 2025/26 ist eine Befragung parallel zur Schweiz 2026 nicht möglich, und es wird eine neue Variante gesucht. Was es zu Einkommen und Armut veröffentlicht, stammt aus Steuererklärungen und Leistungsdaten.",
    },
    evidence: [
      programme(
        "Machbarkeitsstudie Befragung Lebensbedingungen",
        "wird eine neue Variante gesucht",
      ),
    ],
    proposal: {
      collect: {
        en: "Keep income from the tax and benefit registers, and ask a voluntary sample only the questions no register answers: what the household cannot afford, its housing costs and its health. Repeat it every two or three years.",
        de: "Das Einkommen weiter aus den Steuer- und Leistungsregistern nehmen und eine freiwillige Stichprobe nur fragen, was kein Register beantwortet: worauf der Haushalt verzichten muss, seine Wohnkosten und seine Gesundheit. Alle zwei bis drei Jahre wiederholen.",
      },
      accompany: [
        {
          en: "The European wording of the questions, so the result compares with Switzerland and Austria.",
          de: "Die europäische Formulierung der Fragen, damit das Ergebnis mit der Schweiz und Österreich vergleichbar ist.",
        },
      ],
      office: LI_OFFICE,
      author: PROPOSED,
    },
  },
  published(
    "income.living_conditions",
    "household_survey",
    "CH",
    BFS,
    {
      en: "Switzerland surveys the income and living conditions of its households every year (SILC).",
      de: "Die Schweiz erhebt jährlich Einkommen und Lebensbedingungen der Haushalte (SILC).",
    },
    ev(
      "BFS: Erhebung über die Einkommen und Lebensbedingungen (SILC)",
      "https://statistik.admin.ch/de/daten-statistiken-verstehen/erhebungen/silc",
      ["Einkommen und Lebensbedingungen der Haushalte in der Schweiz"],
    ),
  ),
  published(
    "income.living_conditions",
    "household_survey",
    "AT",
    AUSTRIA,
    {
      en: "Austria publishes yearly how many people live in severe material and social deprivation, from administrative data and the EU-SILC survey.",
      de: "Österreich veröffentlicht jährlich, wie viele Menschen erheblich materiell und sozial benachteiligt sind, aus Verwaltungsdaten und der Befragung EU-SILC.",
    },
    ev(
      "Statistik Austria: Armut",
      "https://www.statistik.at/statistiken/bevoelkerung-und-soziales/einkommen-und-soziale-lage/armut",
      ["Erhebliche materielle und soziale Benachteiligung", "jährlichen EU-SILC-Erhebung"],
    ),
  ),
  {
    topic: "prices.homes",
    place: country("LI"),
    variant: "sale_prices",
    status: "not_collected",
    office: LI_OFFICE,
    publisher: LI_PUBLISHER,
    summary: {
      en: "A study of the property market has been planned since February 2020. The 2025/26 programme says it could not be carried out yet and will be taken up with the expansion of macroeconomic statistics, planned until December 2029. Rents are surveyed every five years.",
      de: "Eine Immobilienmarktstudie ist seit Februar 2020 vorgesehen. Laut dem Programm 2025/26 konnte sie noch nicht umgesetzt werden und wird mit dem Ausbau der makroökonomischen Statistiken bis Dezember 2029 in Angriff genommen. Mietpreise werden alle fünf Jahre erhoben.",
    },
    evidence: [
      programme(
        "Immobilienmarktstudie Das Projekt konnte noch nicht umgesetzt werden",
        "Mietpreise",
      ),
    ],
    proposal: {
      collect: {
        en: "Publish once a year the median price per square metre of houses, flats and building land sold, from the purchase contracts the land registry already records.",
        de: "Einmal im Jahr den Medianpreis pro Quadratmeter für verkaufte Häuser, Wohnungen und Bauland veröffentlichen, aus den Kaufverträgen, die das Grundbuch ohnehin erfasst.",
      },
      accompany: [
        {
          en: "The number of sales, and several years joined where there are few.",
          de: "Die Anzahl Verkäufe, und mehrere Jahre zusammengefasst, wo es wenige gibt.",
        },
      ],
      office: LI_OFFICE,
      author: PROPOSED,
    },
  },
  published(
    "prices.homes",
    "sale_prices",
    "CH",
    BFS,
    {
      en: "Switzerland publishes a residential property price index (IMPI) every quarter.",
      de: "Die Schweiz veröffentlicht vierteljährlich den Schweizerischen Wohnimmobilienpreisindex (IMPI).",
    },
    ev("BFS: Immobilienpreise", "https://statistik.admin.ch/de/themen/preise/immobilienpreise", [
      "Schweizerischen Wohnimmobilienpreisindex (IMPI)",
      "vierteljährlich",
    ]),
  ),
  published(
    "prices.homes",
    "sale_prices",
    "AT",
    AUSTRIA,
    {
      en: "Austria publishes the median price per square metre of houses and flats each year.",
      de: "Österreich veröffentlicht jährlich den Medianpreis pro Quadratmeter für Häuser und Wohnungen.",
    },
    ev(
      "Statistik Austria: Immobilien-Durchschnittspreise",
      "https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/preise-und-preisindizes/immobilien-durchschnittspreise",
      ["Median Preis für Wohnhäuser in Österreich"],
    ),
  ),
  {
    topic: "prices.consumer_index",
    place: country("LI"),
    variant: "own_index",
    status: "partial",
    office: LI_OFFICE,
    publisher: LI_PUBLISHER,
    summary: {
      en: "Liechtenstein takes over the consumer price index the Swiss office calculates for Switzerland, because prices in the two countries usually move alike. No prices are collected in Liechtenstein for an index of its own.",
      de: "Liechtenstein übernimmt den Landesindex der Konsumentenpreise, den das Bundesamt für Statistik für die Schweiz errechnet, weil sich die Preise in der Regel ähnlich bewegen. Ein eigener Index aus Preisen in Liechtenstein wird nicht berechnet.",
    },
    unread: [
      "Whether an adjustment for local prices (rents, health insurance premiums) was ever studied",
    ],
    evidence: [yearbook("Konsumentenpreise für Liechtenstein übernommen")],
    proposal: {
      collect: {
        en: "Keep the Swiss index and publish beside it how the prices that are local have changed: rents, health insurance premiums, water, waste and public transport.",
        de: "Den Schweizer Index beibehalten und daneben veröffentlichen, wie sich die örtlichen Preise verändert haben: Mieten, Krankenkassenprämien, Wasser, Abfall und öffentlicher Verkehr.",
      },
      accompany: [
        {
          en: "A line saying which prices are Swiss and which were measured here.",
          de: "Ein Hinweis, welche Preise aus der Schweiz stammen und welche hier gemessen wurden.",
        },
      ],
      office: LI_OFFICE,
      author: PROPOSED,
    },
  },
  published(
    "prices.consumer_index",
    "own_index",
    "CH",
    BFS,
    {
      en: "Switzerland publishes its own consumer price index every month.",
      de: "Die Schweiz veröffentlicht monatlich ihren eigenen Landesindex der Konsumentenpreise.",
    },
    ev("BFS: Konsumentenpreise", "https://statistik.admin.ch/de/konsumentenpreise", [
      "misst die Preisentwicklung von Waren und Dienstleistungen",
    ]),
  ),
  published(
    "prices.consumer_index",
    "own_index",
    "IS",
    ICELAND,
    {
      en: "Iceland, also a small country, collects prices itself and publishes its own index every month.",
      de: "Island, ebenfalls ein kleines Land, erhebt die Preise selbst und veröffentlicht monatlich einen eigenen Index.",
    },
    ev("Statistics Iceland: Prices", "https://www.statice.is/statistics/economy/prices/", [
      "compiles and publishes the consumer price index",
    ]),
  ),
  {
    topic: "economy.real_gdp",
    place: country("LI"),
    variant: "price_adjusted",
    status: "not_collected",
    office: LI_OFFICE,
    publisher: LI_PUBLISHER,
    summary: {
      en: "GDP is published at current prices only. A GDP with prices taken out, a quarterly GDP and a balance of payments are goals of a project that runs from January 2025 to December 2029.",
      de: "Das BIP wird nur zu laufenden Preisen veröffentlicht. Ein reales BIP, ein vierteljährliches BIP und eine Zahlungsbilanz sind Ziele eines Vorhabens von Januar 2025 bis Dezember 2029.",
    },
    evidence: [programme("die Publikation eines realen BIP", "Zahlungsbilanzstatistik")],
    proposal: {
      collect: {
        en: "Publish a first price-adjusted series marked as experimental, using Swiss producer and service prices for each branch, and replace it when the full method is ready.",
        de: "Eine erste preisbereinigte Reihe als experimentell veröffentlichen, mit Schweizer Produzenten- und Dienstleistungspreisen je Branche, und sie ersetzen, sobald die volle Methode bereit ist.",
      },
      accompany: [
        {
          en: "How much the result changes with other prices.",
          de: "Wie stark sich das Ergebnis mit anderen Preisen ändert.",
        },
      ],
      office: LI_OFFICE,
      author: PROPOSED,
    },
  },
  published(
    "economy.real_gdp",
    "price_adjusted",
    "AT",
    AUSTRIA,
    {
      en: "Austria publishes how much its GDP grew with price changes taken out, every quarter and every year.",
      de: "Österreich veröffentlicht vierteljährlich und jährlich, wie stark das BIP preisbereinigt gewachsen ist.",
    },
    ev(
      "Statistik Austria: Bruttoinlandsprodukt und Hauptaggregate",
      "https://www.statistik.at/statistiken/volkswirtschaft-und-oeffentliche-finanzen/volkswirtschaftliche-gesamtrechnungen/bruttoinlandsprodukt-und-hauptaggregate",
      ["Reales BIP-Wachstum", "real, zum Vorquartal"],
    ),
  ),
  {
    topic: "social.assistance",
    place: country("LI"),
    variant: "recipients",
    status: "partial",
    office: LI_SOCIAL,
    publisher: LI_PUBLISHER,
    summary: {
      en: "The office publishes a yearly statistic of social benefits. A social assistance statistic modelled on the Swiss one is being built, planned from January 2022 to December 2026; Liechtenstein already uses the same case software as Swiss social services.",
      de: "Das Amt veröffentlicht jährlich eine Statistik der Sozialleistungen. Eine Sozialhilfestatistik nach Schweizer Vorbild ist im Aufbau, geplant von Januar 2022 bis Dezember 2026; Liechtenstein benutzt bereits dieselbe Software zur Fallführung wie die Schweizer Sozialdienste.",
    },
    unread: ["The annual reports of the Amt für Soziale Dienste, which may hold case numbers"],
    evidence: [
      programme(
        "Eine Sozialhilfestatistik in Anlehnung an die schweizerische",
        "Dossierführungssoftware",
      ),
    ],
    proposal: {
      collect: {
        en: "Publish with the first edition the number and share of recipients by age, kind of household and length of support, from the case files already kept, and the same table for the years since the software came into use.",
        de: "Mit der ersten Ausgabe Anzahl und Anteil der Beziehenden nach Alter, Haushaltstyp und Bezugsdauer aus den bestehenden Dossiers veröffentlichen, dazu dieselbe Tabelle für die Jahre seit Einführung der Software.",
      },
      accompany: [
        {
          en: "The Swiss definitions, so the rate compares with neighbouring cantons.",
          de: "Die Schweizer Definitionen, damit die Quote mit den Nachbarkantonen vergleichbar ist.",
        },
      ],
      office: LI_SOCIAL,
      author: PROPOSED,
    },
  },
  published(
    "social.assistance",
    "recipients",
    "CH",
    BFS,
    {
      en: "Switzerland publishes a statistic of the people who receive social assistance.",
      de: "Die Schweiz führt eine Statistik der Sozialhilfeempfängerinnen und Sozialhilfeempfänger.",
    },
    ev(
      "BFS: Sozialhilfeempfängerstatistik",
      "https://statistik.admin.ch/de/daten-statistiken-verstehen/erhebungen/shs",
      ["Die Statistik der Sozialhilfeempfängerinnen und Sozialhilfeempfänger"],
    ),
  ),
  {
    topic: "health.home_care",
    place: country("LI"),
    variant: "clients_and_services",
    status: "partial",
    office: LI_OFFICE,
    publisher: LI_PUBLISHER,
    summary: {
      en: "The office publishes the staff of the family help associations. A survey of all providers, with their clients and the care given, is listed in its programme as a possible project that is to be examined.",
      de: "Das Amt veröffentlicht das Personal der Familienhilfen. Eine Erhebung bei allen Anbietern, mit Klientinnen und Klienten und den erbrachten Leistungen, steht im Programm als mögliches Vorhaben, das geprüft werden soll.",
    },
    evidence: [
      programme("Statistik der Hilfe und Pflege zu Hause", "soll geprüft werden"),
      yearbook("Familienhilfen"),
    ],
    proposal: {
      collect: {
        en: "Ask every provider once a year for its clients by age group, the hours of care and its staff, with the Swiss questionnaire, and check the hours against what the health insurers paid.",
        de: "Alle Anbieter einmal im Jahr nach Betreuten je Altersgruppe, Pflegestunden und Personal fragen, mit dem Schweizer Fragebogen, und die Stunden mit den Zahlungen der Krankenkassen abgleichen.",
      },
      accompany: [
        {
          en: "A note that care by relatives is not counted.",
          de: "Ein Hinweis, dass die Pflege durch Angehörige nicht gezählt ist.",
        },
      ],
      office: LI_OFFICE,
      author: PROPOSED,
    },
  },
  published(
    "health.home_care",
    "clients_and_services",
    "CH",
    BFS,
    {
      en: "Switzerland surveys every year all organisations and self-employed nurses who give care at home.",
      de: "Die Schweiz befragt jährlich alle Organisationen und selbstständigen Pflegefachpersonen, die Hilfe und Pflege zu Hause anbieten.",
    },
    ev(
      "BFS: Statistik der Hilfe und Pflege zu Hause (Spitex)",
      "https://statistik.admin.ch/de/daten-statistiken-verstehen/erhebungen/spitex",
      ["An der jährlichen Erhebung der Spitex-Statistik nehmen teil"],
    ),
  ),
  {
    topic: "crime.by_background",
    place: country("LI"),
    variant: "citizenship",
    status: "published",
    publisher: "Landespolizei des Fürstentums Liechtenstein",
    summary: {
      en: "The police report for 2025 gives the share of identified suspects with Liechtenstein citizenship and with another, as a percentage of all suspects, also for minors. It does not cross them with age or sex, and suspects need not live in the country, so the shares cannot be set against the population.",
      de: "Der Jahresbericht 2025 der Landespolizei nennt den Anteil der ermittelten Tatverdächtigen mit liechtensteinischer und mit anderer Staatsangehörigkeit, auch für Minderjährige. Nach Alter oder Geschlecht aufgeschlüsselt ist er nicht, und Tatverdächtige müssen nicht im Land wohnen; mit der Bevölkerung lassen sich die Anteile deshalb nicht vergleichen.",
    },
    unread: ["Whether the police keep the same figures by country of birth"],
    evidence: [
      ev(
        "Landespolizei Liechtenstein: Jahresbericht 2025",
        "https://www.landespolizei.li/application/files/1217/9284/5425/Jahresbericht_2025_DEUTSCH_WEB.pdf",
        [
          "Tatverdächtigen – wie auch schon im Jahr davor",
          "575 Personen Straftaten nach dem Strafgesetzbuch",
        ],
      ),
    ],
  },
];
