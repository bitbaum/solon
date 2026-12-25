/**
 * Parts of the Zürich District Court and the city's justices of the peace that people deal with directly and the
 * canton's directory does not list on their own. Read on 2026-12-25 from the
 * court's page of departments (`source`) and its page on electronic filing.
 */
import type { Filing, Office } from "./parse";

const SOURCE =
  "https://www.gerichte-zh.ch/de/organisation/bezirksgerichte/bezirksgericht-zuerich/kontakt/abteilungen-und-bereiche-2";
const FILING_PAGE =
  "https://www.gerichte-zh.ch/de/organisation/bezirksgerichte/bezirksgericht-zuerich/kontakt/e-mail-und-elektronischer-rechtsverkehr";

const filing: Filing[] = [
  {
    title: "Elektronische Eingaben",
    channel: "IncaMail oder PrivaSphere",
    channelUrl: FILING_PAGE,
  },
];

const office = (name: string, phone: string): Omit<Office, "slug"> => ({
  name,
  level: "court",
  within: ["Bezirksgericht Zürich"],
  phone,
  website: SOURCE,
  address: ["Bezirksgericht Zürich", name, "Postfach", "8036 Zürich"],
  filing,
  source: SOURCE,
});

const JUSTICES =
  "https://www.stadt-zuerich.ch/de/lebenslagen/einwohner-services/rechtspflege/schlichtungsverfahren/beratung";
/** The city's six justices of the peace, each from its own page. */
const justice = (kreise: string, street: string, town: string, phone: string) => {
  const page = `${JUSTICES}/friedensrichteramt-kreise-${kreise.replace(/ /g, "-")}.html`;
  const name = `Friedensrichteramt Kreise ${kreise}`;
  return {
    name,
    level: "court",
    within: ["Friedensrichterämter der Stadt Zürich"],
    phone,
    website: page,
    address: [name, street, town],
    source: page,
  } satisfies Omit<Office, "slug">;
};

export const TENANCY_BOARD = "Schlichtungsbehörde in Miet- und Pachtsachen Zürich";
export const LABOUR_COURT = "Arbeitsgericht Zürich";

export const ZURICH_COURT_OFFICES: Omit<Office, "slug">[] = [
  office(TENANCY_BOARD, "+41 58 111 74 01"),
  office("Mietgericht Zürich", "+41 58 111 74 00"),
  office(LABOUR_COURT, "+41 58 111 60 62"),
  justice("1 und 2", "Ulmbergstrasse 1", "8002 Zürich", "+41 44 412 00 40"),
  justice("3 und 9", "Zurlindenstrasse 87", "8036 Zürich", "+41 44 412 00 50"),
  justice("4 und 5", "Hohlstrasse 35", "8004 Zürich", "+41 44 413 69 50"),
  justice("6 und 10", "Wipkingerplatz 5", "8037 Zürich", "+41 44 412 00 63"),
  justice("7 und 8", "Dufourstrasse 35, Postfach 370", "8034 Zürich", "+41 44 412 00 70"),
  justice("11 und 12", "Eggbühlstrasse 23", "8050 Zürich", "+41 44 412 00 80"),
];
