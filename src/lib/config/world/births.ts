/**
 * How states were born: every state that came into being since 1990, with the
 * route it took, whether the state it left agreed, the referendum if one was
 * held, and whether people died in fighting tied to its birth (design:
 * docs/design/2026-12-peaceful-change.md §5 C).
 *
 * Coded by hand, one state at a time, each with the page it was read from.
 * A referendum result is given only where the source states it plainly;
 * otherwise it is left out, never estimated. Mergers (Germany, Yemen, 1990)
 * and the successors that kept a state's seat (Russia, Serbia) are not births.
 *
 * `violence` asks one question: did people die in fighting tied to the birth,
 * in the years around it? `deaths` is a few dozen at most; `war` is more. It
 * says nothing about who was right. Where the war was over a line inside the
 * new state rather than with the state it left (Moldova, Georgia, Armenia,
 * Azerbaijan, Tajikistan), the note says so.
 */
import type { ChangeHow } from "./lineage";

export const VIOLENCE = ["none", "deaths", "war"] as const;
export type Violence = (typeof VIOLENCE)[number];

export interface Birth {
  /** The state, in English. */
  state: string;
  /** Its ISO 3166-1 code (or `scheme:value` for one ISO does not list). */
  place: string;
  /** `YYYY-MM-DD`: the day independence took effect or was declared. */
  born: string;
  /** The state, or the union, it left. */
  from: string;
  /** How it was born: the act that made it a state. */
  how: ChangeHow;
  /** Did the state it left agree to it, at or before the birth? */
  parentAgreed: boolean;
  referendum?: { date: string; yes: number; turnout?: number };
  violence: Violence;
  /** One sentence: what happened. */
  note: string;
  source: { title: string; url: string };
}

const wiki = (title: string) => ({
  title: `Wikipedia: ${title}`,
  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
});

const USSR = "the Soviet Union";
const SFRY = "Yugoslavia";
const USSR_END =
  "Recognised when the Soviet Union was dissolved by agreement of its republics (Belavezha and Alma-Ata, December 1991).";

const CODED: readonly Birth[] = [
  {
    state: "Namibia",
    place: "NA",
    born: "1990-03-21",
    from: "South African rule",
    how: "agreement",
    parentAgreed: true,
    violence: "war",
    note: "Independence under the 1988 New York Accords and a UN-supervised election, ending a war that began in 1966.",
    source: wiki("Namibian War of Independence"),
  },
  {
    state: "Lithuania",
    place: "LT",
    born: "1990-03-11",
    from: USSR,
    how: "declaration",
    parentAgreed: false,
    referendum: { date: "1991-02-09", yes: 90.2, turnout: 84.7 },
    violence: "deaths",
    note: "Declared restored in 1990; Soviet troops killed 14 civilians in Vilnius in January 1991; Moscow recognised it in September 1991.",
    source: wiki("Act of the Re-Establishment of the State of Lithuania"),
  },
  {
    state: "Latvia",
    place: "LV",
    born: "1991-08-21",
    from: USSR,
    how: "declaration",
    parentAgreed: false,
    referendum: { date: "1991-03-03", yes: 73.7, turnout: 87.6 },
    violence: "deaths",
    note: "A transition declared in May 1990, completed in August 1991; a few people were killed at the barricades in Riga in January 1991.",
    source: wiki("On the Restoration of Independence of the Republic of Latvia"),
  },
  {
    state: "Estonia",
    place: "EE",
    born: "1991-08-20",
    from: USSR,
    how: "declaration",
    parentAgreed: false,
    referendum: { date: "1991-03-03", yes: 78.4, turnout: 82.9 },
    violence: "none",
    note: "Restored during the failed Moscow coup; Moscow recognised it on 6 September 1991.",
    source: wiki("Estonian Restoration of Independence"),
  },
  {
    state: "Georgia",
    place: "GE",
    born: "1991-04-09",
    from: USSR,
    how: "declaration",
    parentAgreed: false,
    referendum: { date: "1991-03-31", yes: 99.5 },
    violence: "war",
    note: "Wars followed over South Ossetia and Abkhazia, lines inside the new state, and a civil war in Tbilisi.",
    source: wiki("Georgian independence referendum, 1991"),
  },
  {
    state: "Ukraine",
    place: "UA",
    born: "1991-08-24",
    from: USSR,
    how: "vote",
    parentAgreed: true,
    referendum: { date: "1991-12-01", yes: 92.3, turnout: 84.2 },
    violence: "none",
    note: `Declared by its parliament and confirmed by referendum. ${USSR_END}`,
    source: wiki("1991 Ukrainian independence referendum"),
  },
  {
    state: "Belarus",
    place: "BY",
    born: "1991-08-25",
    from: USSR,
    how: "agreement",
    parentAgreed: true,
    violence: "none",
    note: USSR_END,
    source: wiki("Dissolution of the Soviet Union"),
  },
  {
    state: "Moldova",
    place: "MD",
    born: "1991-08-27",
    from: USSR,
    how: "agreement",
    parentAgreed: true,
    violence: "war",
    note: `${USSR_END} A war followed in 1992 over Transnistria, a line inside the new state.`,
    source: wiki("Transnistria War"),
  },
  {
    state: "Uzbekistan",
    place: "UZ",
    born: "1991-08-31",
    from: USSR,
    how: "agreement",
    parentAgreed: true,
    referendum: { date: "1991-12-29", yes: 98.3 },
    violence: "none",
    note: USSR_END,
    source: wiki("Dissolution of the Soviet Union"),
  },
  {
    state: "Kyrgyzstan",
    place: "KG",
    born: "1991-08-31",
    from: USSR,
    how: "agreement",
    parentAgreed: true,
    violence: "none",
    note: USSR_END,
    source: wiki("Dissolution of the Soviet Union"),
  },
  {
    state: "Tajikistan",
    place: "TJ",
    born: "1991-09-09",
    from: USSR,
    how: "agreement",
    parentAgreed: true,
    violence: "war",
    note: `${USSR_END} A civil war over who would govern the new state followed, 1992 to 1997.`,
    source: wiki("Tajikistani Civil War"),
  },
  {
    state: "Armenia",
    place: "AM",
    born: "1991-09-21",
    from: USSR,
    how: "vote",
    parentAgreed: true,
    referendum: { date: "1991-09-21", yes: 99.5 },
    violence: "war",
    note: `${USSR_END} The war with Azerbaijan over Nagorno-Karabakh was already under way.`,
    source: wiki("First Nagorno-Karabakh War"),
  },
  {
    state: "Azerbaijan",
    place: "AZ",
    born: "1991-10-18",
    from: USSR,
    how: "agreement",
    parentAgreed: true,
    violence: "war",
    note: `${USSR_END} The war with Armenia over Nagorno-Karabakh was already under way.`,
    source: wiki("First Nagorno-Karabakh War"),
  },
  {
    state: "Turkmenistan",
    place: "TM",
    born: "1991-10-27",
    from: USSR,
    how: "vote",
    parentAgreed: true,
    referendum: { date: "1991-10-26", yes: 94.1 },
    violence: "none",
    note: USSR_END,
    source: wiki("Dissolution of the Soviet Union"),
  },
  {
    state: "Kazakhstan",
    place: "KZ",
    born: "1991-12-16",
    from: USSR,
    how: "agreement",
    parentAgreed: true,
    violence: "none",
    note: `The last republic to declare, eight days after the Belavezha Accords. ${USSR_END}`,
    source: wiki("Dissolution of the Soviet Union"),
  },
  {
    state: "Slovenia",
    place: "SI",
    born: "1991-06-25",
    from: SFRY,
    how: "declaration",
    parentAgreed: false,
    referendum: { date: "1990-12-23", yes: 88.5, turnout: 93.2 },
    violence: "deaths",
    note: "A ten-day war killed several dozen people; the Brioni Agreement ended it. 88.5% is of all registered voters.",
    source: wiki("Ten-Day War"),
  },
  {
    state: "Croatia",
    place: "HR",
    born: "1991-06-25",
    from: SFRY,
    how: "declaration",
    parentAgreed: false,
    referendum: { date: "1991-05-19", yes: 93.2, turnout: 83.6 },
    violence: "war",
    note: "A war with the Yugoslav army and Serb forces followed, until 1995.",
    source: wiki("Croatian War of Independence"),
  },
  {
    state: "North Macedonia",
    place: "MK",
    born: "1991-09-08",
    from: SFRY,
    how: "vote",
    parentAgreed: false,
    referendum: { date: "1991-09-08", yes: 95.3, turnout: 75.7 },
    violence: "none",
    note: "The Yugoslav army withdrew in 1992 without fighting.",
    source: wiki("1991 Macedonian independence referendum"),
  },
  {
    state: "Bosnia and Herzegovina",
    place: "BA",
    born: "1992-03-03",
    from: SFRY,
    how: "vote",
    parentAgreed: false,
    referendum: { date: "1992-03-01", yes: 99.7, turnout: 63.4 },
    violence: "war",
    note: "Most Bosnian Serbs boycotted the vote; the war that followed lasted until the Dayton Agreement of 1995.",
    source: wiki("Bosnian War"),
  },
  {
    state: "Czech Republic",
    place: "CZ",
    born: "1993-01-01",
    from: "Czechoslovakia",
    how: "act",
    parentAgreed: true,
    violence: "none",
    note: "The federal parliament dissolved the federation by constitutional act, without a referendum.",
    source: wiki("Dissolution of Czechoslovakia"),
  },
  {
    state: "Slovakia",
    place: "SK",
    born: "1993-01-01",
    from: "Czechoslovakia",
    how: "act",
    parentAgreed: true,
    violence: "none",
    note: "The federal parliament dissolved the federation by constitutional act, without a referendum.",
    source: wiki("Dissolution of Czechoslovakia"),
  },
  {
    state: "Eritrea",
    place: "ER",
    born: "1993-05-24",
    from: "Ethiopia",
    how: "vote",
    parentAgreed: true,
    referendum: { date: "1993-04-25", yes: 99.8, turnout: 98.5 },
    violence: "war",
    note: "Ethiopia's new government agreed to the referendum after a thirty-year war.",
    source: wiki("1993 Eritrean independence referendum"),
  },
  {
    state: "Palau",
    place: "PW",
    born: "1994-10-01",
    from: "the UN Trust Territory administered by the United States",
    how: "agreement",
    parentAgreed: true,
    violence: "none",
    note: "Independence in free association with the United States, approved by plebiscite in 1993.",
    source: wiki("Compact of Free Association"),
  },
  {
    state: "Timor-Leste",
    place: "TL",
    born: "2002-05-20",
    from: "Indonesian rule, then UN administration",
    how: "vote",
    parentAgreed: true,
    referendum: { date: "1999-08-30", yes: 78.5, turnout: 98.6 },
    violence: "war",
    note: "Indonesia agreed to the vote; militias killed about 1,400 people around it, and a UN force restored order.",
    source: wiki("1999 East Timorese independence referendum"),
  },
  {
    state: "Montenegro",
    place: "ME",
    born: "2006-06-03",
    from: "Serbia and Montenegro",
    how: "vote",
    parentAgreed: true,
    referendum: { date: "2006-05-21", yes: 55.5, turnout: 86.5 },
    violence: "none",
    note: "The union's own charter allowed a referendum; the EU set the bar at 55%, and it passed by half a point.",
    source: wiki("2006 Montenegrin independence referendum"),
  },
  {
    state: "Kosovo",
    place: "XK",
    born: "2008-02-17",
    from: "Serbia",
    how: "declaration",
    parentAgreed: false,
    violence: "war",
    note: "Declared after the war of 1998–99 and UN administration; Serbia does not recognise it, and neither does every state.",
    source: wiki("2008 Kosovo declaration of independence"),
  },
  {
    state: "South Sudan",
    place: "SS",
    born: "2011-07-09",
    from: "Sudan",
    how: "vote",
    parentAgreed: true,
    referendum: { date: "2011-01-15", yes: 98.8, turnout: 97.6 },
    violence: "war",
    note: "The 2005 peace agreement that ended Sudan's civil war promised the referendum; Sudan recognised the result.",
    source: wiki("2011 South Sudanese independence referendum"),
  },
];

/** Oldest first. */
export const BIRTHS: readonly Birth[] = [...CODED].sort((a, b) => a.born.localeCompare(b.born));

/** How many births fall in each cell of agreed × violence. */
export function birthsTable(births: readonly Birth[] = BIRTHS) {
  const cell = (agreed: boolean, v: Violence) =>
    births.filter((b) => b.parentAgreed === agreed && b.violence === v);
  return {
    agreed: VIOLENCE.map((v) => cell(true, v)),
    refused: VIOLENCE.map((v) => cell(false, v)),
  };
}
