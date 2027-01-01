/**
 * The bodies of Liechtenstein, each as its own site names it (German) and in
 * English. Every address was opened on the day beside it. A site another
 * module already states is read from that module, never typed again:
 * docs/design/2026-12-bodies.md says which module owns which address.
 */
import { LILEX } from "@/lib/config/law";
import { officeOf } from "@/lib/config/statistics/offices";
import type { PlaceBody } from "./types";

const PLACE = { scheme: "iso_3166_1", value: "LI" } as const;
const READ = "2026-12-31";
const STATISTICS = officeOf("li.amt-fuer-statistik");

export const LIECHTENSTEIN_BODIES: readonly PlaceBody[] = [
  {
    key: "li.landtag",
    place: PLACE,
    kind: "legislature",
    name: {
      de: "Landtag des Fürstentums Liechtenstein",
      en: "Landtag of the Principality of Liechtenstein",
    },
    language: "de",
    website: { url: "https://www.landtag.li/", readOn: READ },
    // "Abgeordnete".
    members: { url: "https://www.landtag.li/abgeordnete", readOn: READ },
    // "Beschlüsse".
    publishes: { url: "https://www.landtag.li/beschluesse", readOn: READ },
  },
  {
    key: "li.government",
    place: PLACE,
    kind: "government",
    name: {
      de: "Regierung des Fürstentums Liechtenstein",
      en: "Government of the Principality of Liechtenstein",
    },
    language: "de",
    website: { url: "https://www.regierung.li/", readOn: READ },
    // "Regierung": the overview of its members.
    members: {
      url: "https://www.regierung.li/regierungsmitglieder/16689/uebersicht",
      readOn: READ,
    },
    // The law in force, published by the Government's legal service.
    publishes: { url: LILEX.homepage, readOn: READ },
  },
  {
    key: "li.courts",
    place: PLACE,
    kind: "court",
    name: { de: "Fürstliche Gerichte", en: "Princely Courts" },
    language: "de",
    website: { url: "https://www.gerichte.li/", readOn: READ },
    // "Organisation / Personelles: Alle Personen".
    members: {
      url: "https://www.gerichte.li/organisation-personelles/alle-personen",
      readOn: READ,
    },
    // "Publikationen / Rechtsprechung".
    publishes: {
      url: "https://www.gerichte.li/gebuehren-dienstleistungen/publikationen-rechtsprechung",
      readOn: READ,
    },
  },
  {
    key: "li.statistics",
    place: PLACE,
    kind: "statistics_office",
    name: { de: "Amt für Statistik", en: "Office of Statistics" },
    language: "de",
    website: { url: STATISTICS.page, readOn: READ },
  },
];
