/**
 * The bodies of South Ossetia, each as its own site names it (Russian) and in
 * English. Every address was opened on the day beside it. A site another
 * module already states is read from that module, never typed again:
 * docs/design/2026-12-bodies.md says which module owns which address.
 *
 * Not here: the ministries. They are departments of the Government (the line
 * between a body and a department is in the design), and their addresses stay
 * where they are used (src/lib/config/places/serving.ts).
 */
import { PARLIAMENTRSO, PRESIDENTRUO } from "@/lib/config/law";
import { officeOf } from "@/lib/config/statistics/offices";
import type { PlaceBody } from "./types";

const PLACE = { scheme: "wikidata", value: "Q23427" } as const;
const READ = "2026-12-31";
const STATISTICS = officeOf("so.state-statistics-office");

export const SOUTH_OSSETIA_BODIES: readonly PlaceBody[] = [
  {
    key: "rso.parliament",
    place: PLACE,
    kind: "legislature",
    name: { ru: "Парламент Республики Южная Осетия", en: PARLIAMENTRSO.publisher },
    language: "ru",
    website: { url: PARLIAMENTRSO.homepage, readOn: READ },
    // "Депутатский корпус": the page the site's menu opens for the sitting convocation.
    members: { url: "https://parliamentrso.org/node/4553", readOn: READ },
    // "Законодательство": laws, constitutional laws and resolutions.
    publishes: { url: "https://parliamentrso.org/legislation", readOn: READ },
  },
  {
    key: "rso.president",
    place: PLACE,
    kind: "head_of_state",
    name: { ru: "Президент Республики Южная Осетия", en: PRESIDENTRUO.publisher },
    language: "ru",
    website: { url: PRESIDENTRUO.homepage, readOn: READ },
    // "Документы": decrees, orders and treaties.
    publishes: { url: "https://presidentruo.org/category/dokumenty/", readOn: READ },
  },
  {
    key: "rso.government",
    place: PLACE,
    kind: "government",
    name: {
      ru: "Правительство Республики Южная Осетия",
      en: "Government of the Republic of South Ossetia",
    },
    language: "ru",
    website: { url: "https://rsogov.org", readOn: READ },
    // "Состав Правительства".
    members: { url: "https://rsogov.org/government/structure", readOn: READ },
    // "Документы".
    publishes: { url: "https://rsogov.org/documents", readOn: READ },
  },
  {
    key: "rso.statistics",
    place: PLACE,
    kind: "statistics_office",
    name: {
      ru: STATISTICS.name,
      en: "State Statistics Office of the Republic of South Ossetia",
    },
    language: "ru",
    website: { url: "https://ugosstat.ru", readOn: READ },
    // "Справочник": the yearly compendium.
    publishes: { url: "https://ugosstat.ru/category/spravochnik/", readOn: READ },
  },
];
