/**
 * "And before that?": who governed a place's land, period by period, and how
 * each period ended (design: docs/design/2026-12-peaceful-change.md §5 A).
 *
 * The land's history, not only the state's: Wikidata's chain of states says
 * Slovakia replaces Czechoslovakia and stops in 1918, while the land was part
 * of the Kingdom of Hungary for about nine centuries before. Each period here
 * is an `administers` assertion in waiting: when this register is loaded into
 * the places tables, the page reads the assertions instead.
 *
 * Curated, one place at a time, every period with the page it was read from.
 * No period says whether a change was right; how it happened is a fact.
 */

/** How a period ended. A closed list: the way the next one began. */
export const CHANGE_HOW = [
  "vote",
  "act",
  "treaty",
  "agreement",
  "declaration",
  "arbitration",
  "occupation",
  "war",
] as const;
export type ChangeHow = (typeof CHANGE_HOW)[number];

/** The ways that took no war: the ones Solon exists to make the easy route. */
export const PEACEFUL: ReadonlySet<ChangeHow> = new Set([
  "vote",
  "act",
  "treaty",
  "agreement",
  "declaration",
  "arbitration",
]);

export interface LineagePeriod {
  /** A year, or `YYYY-MM-DD` where the day matters. */
  from: string;
  /** Left out for the period that lasts until today. */
  to?: string;
  /** Who governed the land, in English. */
  authority: string;
  /** How the period ended; left out for today's. */
  ended?: ChangeHow;
  /** What ended it, in one sentence. */
  endedBy?: string;
  source: { title: string; url: string };
}

export interface Lineage {
  /** The place, as a proposal names one: an ISO code or `scheme:value`. */
  place: string;
  name: string;
  /** Oldest first. */
  periods: readonly LineagePeriod[];
}

const wiki = (title: string) => ({
  title: `Wikipedia: ${title.replace(/_/g, " ")}`,
  url: `https://en.wikipedia.org/wiki/${title}`,
});

export const LINEAGES: readonly Lineage[] = [
  {
    place: "SK",
    name: "Slovakia",
    periods: [
      {
        from: "1000",
        to: "1918",
        authority: "Kingdom of Hungary (under the Habsburgs from 1526)",
        ended: "declaration",
        endedBy:
          "Slovak representatives declared for a common state with the Czechs (Martin Declaration, 30 October 1918), as Austria-Hungary collapsed.",
        source: wiki("History_of_Slovakia"),
      },
      {
        from: "1918",
        to: "1939",
        authority: "Czechoslovakia",
        ended: "occupation",
        endedBy:
          "After the Vienna Award gave the south to Hungary (November 1938), Nazi Germany broke up Czechoslovakia in March 1939.",
        source: wiki("First_Czechoslovak_Republic"),
      },
      {
        from: "1939",
        to: "1945",
        authority: "Slovak State, a client of Nazi Germany",
        ended: "war",
        endedBy: "Ended with Germany's defeat; Czechoslovakia was restored.",
        source: {
          title: "Wikipedia: Slovak Republic (1939–1945)",
          url: "https://en.wikipedia.org/wiki/Slovak_Republic_(1939%E2%80%931945)",
        },
      },
      {
        from: "1945",
        to: "1992",
        authority: "Czechoslovakia (a federation of a Czech and a Slovak republic from 1969)",
        ended: "act",
        endedBy:
          "The federal parliament dissolved the federation by constitutional act (25 November 1992), without a referendum and without violence.",
        source: wiki("Dissolution_of_Czechoslovakia"),
      },
      {
        from: "1993-01-01",
        authority: "Slovak Republic",
        source: wiki("Slovakia"),
      },
    ],
  },
  {
    place: "SI",
    name: "Slovenia",
    periods: [
      {
        from: "1335",
        to: "1918",
        authority:
          "Habsburg lands: Carniola, Styria, Carinthia and the Littoral (Austria-Hungary from 1867)",
        ended: "declaration",
        endedBy:
          "As Austria-Hungary collapsed, the State of Slovenes, Croats and Serbs was proclaimed (29 October 1918).",
        source: wiki("History_of_Slovenia"),
      },
      {
        from: "1918",
        to: "1941",
        authority:
          "Kingdom of Serbs, Croats and Slovenes (from 1 December 1918), Kingdom of Yugoslavia from 1929",
        ended: "occupation",
        endedBy: "Invaded and divided between Germany, Italy and Hungary in April 1941.",
        source: wiki("Kingdom_of_Yugoslavia"),
      },
      {
        from: "1941",
        to: "1945",
        authority: "Occupied by Germany, Italy and Hungary",
        ended: "war",
        endedBy: "Ended with the Axis defeat; Yugoslavia was restored as a socialist federation.",
        source: wiki("Slovenia_in_World_War_II"),
      },
      {
        from: "1945",
        to: "1991",
        authority: "Yugoslavia: the Socialist Republic of Slovenia, one of its six republics",
        ended: "war",
        endedBy:
          "After an independence referendum (23 December 1990), Slovenia declared independence on 25 June 1991; a ten-day war with the Yugoslav army followed, ended by the Brioni Agreement.",
        source: wiki("Ten-Day_War"),
      },
      {
        from: "1991-06-25",
        authority: "Republic of Slovenia",
        source: wiki("Slovenia"),
      },
    ],
  },
  {
    place: "EE",
    name: "Estonia",
    periods: [
      {
        from: "1721",
        to: "1918",
        authority: "Russian Empire (ceded by Sweden in the Treaty of Nystad)",
        ended: "declaration",
        endedBy: "The Estonian Declaration of Independence, 24 February 1918.",
        source: wiki("History_of_Estonia"),
      },
      {
        from: "1918",
        to: "1940",
        authority: "Republic of Estonia (recognised by Soviet Russia in the Treaty of Tartu, 1920)",
        ended: "occupation",
        endedBy: "Occupied and annexed by the Soviet Union in June 1940.",
        source: wiki("Occupation_of_the_Baltic_states"),
      },
      {
        from: "1940",
        to: "1991",
        authority: "Soviet Union (occupied by Germany 1941–1944)",
        ended: "vote",
        endedBy:
          "After a referendum in March 1991, Estonia's Supreme Council restored independence on 20 August 1991.",
        source: wiki("Estonian_Restoration_of_Independence"),
      },
      {
        from: "1991-08-20",
        authority: "Republic of Estonia",
        source: wiki("Estonia"),
      },
    ],
  },
  {
    place: "IT-BZ",
    name: "South Tyrol",
    periods: [
      {
        from: "1363",
        to: "1918",
        authority: "County of Tyrol, a Habsburg land (Austria-Hungary from 1867)",
        ended: "treaty",
        endedBy:
          "Occupied by Italy in November 1918 and ceded to it by the Treaty of Saint-Germain (1919).",
        source: wiki("History_of_South_Tyrol"),
      },
      {
        from: "1919",
        authority:
          "Italy (under German occupation 1943–1945); an autonomous province since the statutes of 1948 and 1972",
        source: wiki("South_Tyrol"),
      },
    ],
  },
  {
    place: "bfs_canton:26",
    name: "Canton of Jura",
    periods: [
      {
        from: "1792",
        to: "1815",
        authority: "France (after the Prince-Bishopric of Basel)",
        ended: "treaty",
        endedBy: "The Congress of Vienna gave the Jura to the canton of Bern (1815).",
        source: wiki("Canton_of_Jura"),
      },
      {
        from: "1815",
        to: "1978",
        authority: "Canton of Bern",
        ended: "vote",
        endedBy:
          "A cascade of votes from 1974, then a federal vote on 24 September 1978: 82.3% yes for a new canton.",
        source: {
          title: "Federal Chancellery: vote no. 288",
          url: "https://www.bk.admin.ch/ch/f/pore/va/19780924/can288.html",
        },
      },
      {
        from: "1979-01-01",
        authority: "Republic and Canton of Jura",
        source: wiki("Canton_of_Jura"),
      },
    ],
  },
];

/** A place's lineage, by any of the references it carries (`scheme:value`). */
export function lineageFor(refs: readonly string[]): Lineage | undefined {
  const held = new Set(refs);
  return LINEAGES.find((l) => {
    const at = l.place.indexOf(":");
    const ref =
      at > 0 ? l.place : `${l.place.includes("-") ? "iso_3166_2" : "iso_3166_1"}:${l.place}`;
    return held.has(ref);
  });
}
