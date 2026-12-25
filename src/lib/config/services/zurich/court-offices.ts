/**
 * Parts of the Zürich District Court that people deal with directly and the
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

export const TENANCY_BOARD = "Schlichtungsbehörde in Miet- und Pachtsachen Zürich";
export const LABOUR_COURT = "Arbeitsgericht Zürich";

export const ZURICH_COURT_OFFICES: Omit<Office, "slug">[] = [
  office(TENANCY_BOARD, "+41 58 111 74 01"),
  office("Mietgericht Zürich", "+41 58 111 74 00"),
  office(LABOUR_COURT, "+41 58 111 60 62"),
];
