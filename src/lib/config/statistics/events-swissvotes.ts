/**
 * Every decided federal popular vote since 1848 as a law event, built from the
 * Swissvotes dataset (scripts/fetch-swissvotes.mjs writes swissvotes.json).
 * A vote already written up by hand in events.ts keeps that record; the rest
 * are stated here from the dataset's own columns and nothing else: what was
 * voted on, how the chambers and the people voted, who recommended what.
 *
 * The statistics an event charts are chosen by the policy area Swissvotes
 * files the vote under, not by reading the proposal, and every such event
 * says so in its caveat. Text is English; titles are also kept in German and
 * French as the dataset gives them.
 */
import type { CuratedRecordInput } from "@/lib/statistics/records";
import rows from "./swissvotes.json";

/** One proposal as scripts/fetch-swissvotes.mjs writes it. */
export interface SwissVote {
  /** Swissvotes' number for the proposal; a counter-proposal and its initiative share the whole part. */
  anr: string;
  date: string;
  /** 1 mandatory referendum, 2 optional referendum, 3 popular initiative, 4 counter-proposal, 5 deciding question. */
  form: number;
  title: { de: string; fr: string; en?: string };
  /** Policy areas, most specific level given, in the dataset's order. */
  domains: string[];
  /** The Federal Council's and Parliament's positions: 1 for, 2 against, 3 none, 8 or 9 on a deciding question. */
  council: number | null;
  parliament: number | null;
  nationalCouncil: number[] | null;
  councilOfStates: number[] | null;
  signatures: number | null;
  collectionDays: number | null;
  author: string | null;
  /** 1 accepted, 0 rejected; on a deciding question 8 or 9, or null where the answer did not matter. */
  result: number | null;
  people: number | null;
  /** Whether a majority of the cantons was needed as well. */
  cantonsCount: boolean;
  yes: number;
  turnout: number | null;
  cantons: number[] | null;
  inForce: string | null;
  stances: { yes: string[]; no: string[]; free: string[] };
  /** The FSO's number for the same proposal, where Solon holds its commune results. */
  fso: string | null;
}

export const SWISS_VOTES = rows as readonly SwissVote[];

/** Votes written up by hand in events.ts, by Swissvotes number: their slug there. */
const CURATED: Readonly<Record<string, string>> = {
  "554": "ch-weapons-initiative-2011",
  "628": "ch-eu-weapons-directive-2019",
};

/** The path segment of a vote's event page. */
export const swissVoteSlug = (anr: string): string =>
  CURATED[anr] ?? `ch-federal-vote-${anr.replace(".", "-")}`;

const BY_FSO = new Map(SWISS_VOTES.flatMap((v) => (v.fso ? [[v.fso, v] as const] : [])));
const BY_SLUG = new Map(SWISS_VOTES.map((v) => [swissVoteSlug(v.anr), v] as const));

/** The event page of the proposal the FSO numbers `id`, if Swissvotes holds it. */
export const eventSlugOfFederalVote = (id: string): string | null => {
  const vote = BY_FSO.get(id);
  return vote ? swissVoteSlug(vote.anr) : null;
};

/** The FSO's number of the proposal an event page is about, where Solon holds its commune results. */
export const federalVoteOfEvent = (slug: string): string | null => BY_SLUG.get(slug)?.fso ?? null;

const READ = "2026-11-27";
const PUBLISHER = "Swissvotes, Année Politique Suisse, University of Bern (CC BY 4.0)";
const DATASET = "https://swissvotes.ch/page/dataset/swissvotes_dataset.csv";

/** The vote's own page for a reader, and the dataset row a program can check. */
function evidence(v: SwissVote) {
  const [y, m, d] = v.date.split("-");
  return [
    {
      publisher: PUBLISHER,
      url: `https://swissvotes.ch/vote/${v.anr.includes(".") ? v.anr.replace(/\.(\d)$/, ".$10") : `${v.anr}.00`}`,
      read: READ,
      expect: [],
      unchecked: true as const,
    },
    {
      publisher: `${PUBLISHER}, the dataset`,
      url: DATASET,
      read: READ,
      expect: [`${v.anr};${d}.${m}.${y};`],
    },
  ];
}

/** Parties, associations and conferences of cantonal directors, by the dataset's abbreviation. */
const ACTORS: Readonly<Record<string, string>> = {
  fdp: "FDP (The Liberals)",
  sps: "SPS (Social Democratic Party)",
  svp: "SVP (Swiss People's Party)",
  mitte: "Die Mitte (The Centre)",
  evp: "EVP (Evangelical People's Party)",
  gps: "GPS (Green Party)",
  glp: "GLP (Green Liberal Party)",
  pda: "PdA (Swiss Party of Labour)",
  sd: "SD (Swiss Democrats)",
  edu: "EDU (Federal Democratic Union)",
  fps: "FPS (Freedom Party, formerly the Motorists' Party)",
  lega: "Lega (Lega dei Ticinesi)",
  kvp: "KVP (Catholic People's Party)",
  mcg: "MCG (Geneva Citizens' Movement)",
  ucsp: "CSP (Christian Social Party)",
  cvp: "CVP (Christian Democratic People's Party)",
  bdp: "BDP (Conservative Democratic Party)",
  lps: "LPS (Liberal Party)",
  ldu: "LdU (Alliance of Independents)",
  poch: "POCH (Progressive Organisations of Switzerland)",
  rep: "Republikaner (Swiss Republican Movement)",
  eco: "Economiesuisse (business federation; before 2000 the Vorort)",
  sgv: "SGV (Swiss Trade Association)",
  sbv: "SBV (Swiss Farmers' Union)",
  sgb: "SGB (Swiss Federation of Trade Unions)",
  travs: "TravS (Travail.Suisse; before 2003 the CNG)",
  sav: "SAV (Swiss Employers' Association)",
  vsa: "VSA (Federation of Swiss Employees' Associations)",
  vpod: "VPOD (Public Service Union)",
  voev: "VöV (Public Transport Association)",
  tcs: "TCS (Touring Club Switzerland)",
  vcs: "VCS (Transport and Environment Association)",
  acs: "ACS (Automobile Club of Switzerland)",
  sbk: "SBK (Swiss Bishops' Conference)",
  ssv: "SSV (Swiss Union of Cities)",
  gem: "SGV (Association of Swiss Communes)",
  kdk: "KdK (Conference of Cantonal Governments)",
  kkjpd: "KKJPD (Conference of Cantonal Justice and Police Directors)",
  gdk: "GDK (Conference of Cantonal Health Directors)",
  ldk: "LDK (Conference of Cantonal Agriculture Directors)",
  vdk: "VDK (Conference of Cantonal Economic Directors)",
  sodk: "SODK (Conference of Cantonal Social Directors)",
  endk: "EnDK (Conference of Cantonal Energy Directors)",
  fdk: "FDK (Conference of Cantonal Finance Directors)",
  edk: "EDK (Conference of Cantonal Education Directors)",
  bpuk: "BPUK (Conference of Cantonal Building, Planning and Environment Directors)",
};

/** Swissvotes' policy areas, first and second level, in English. */
const AREAS: Readonly<Record<string, string>> = {
  "1": "the state",
  "1.1": "national identity",
  "1.2": "the political system",
  "1.3": "institutions",
  "1.4": "popular rights",
  "1.5": "federalism",
  "1.6": "the legal order",
  "2": "foreign policy",
  "2.1": "the basic stance in foreign policy",
  "2.2": "European policy",
  "2.3": "international organisations",
  "2.4": "development cooperation",
  "2.5": "treaties with single states",
  "2.6": "foreign trade",
  "2.7": "diplomacy",
  "2.8": "the Swiss abroad",
  "3": "security",
  "3.1": "public security",
  "3.2": "the army",
  "3.3": "national supply",
  "4": "the economy",
  "4.1": "economic policy",
  "4.2": "work and employment",
  "4.3": "finance, money and banking",
  "4.4": "leisure and tourism",
  "5": "agriculture",
  "5.1": "agricultural policy",
  "5.2": "animal production",
  "5.3": "crop production",
  "5.4": "forestry",
  "5.5": "fishing, hunting and pets",
  "6": "public finances",
  "6.1": "taxation",
  "6.2": "the federal financial order",
  "6.3": "public spending",
  "6.4": "savings and budget repair",
  "7": "energy",
  "7.1": "energy policy",
  "7.2": "nuclear energy",
  "7.3": "hydropower",
  "7.4": "alternative energy",
  "7.5": "oil and gas",
  "8": "transport and infrastructure",
  "8.1": "transport policy",
  "8.2": "road transport",
  "8.3": "rail transport",
  "8.4": "air transport",
  "8.5": "shipping",
  "8.6": "the post",
  "8.7": "telecommunications",
  "9": "environment and living space",
  "9.1": "land and planning",
  "9.2": "housing",
  "9.3": "the environment",
  "10": "social policy",
  "10.1": "health",
  "10.2": "social insurance",
  "10.3": "social questions",
  "11": "education and research",
  "11.1": "education policy",
  "11.2": "schools",
  "11.3": "universities",
  "11.4": "research",
  "11.5": "vocational training",
  "12": "culture, religion and media",
  "12.1": "cultural policy",
  "12.2": "language policy",
  "12.3": "religion and churches",
  "12.4": "sport",
  "12.5": "media and communication",
};

/** The area's name at its second level, or its first where the dataset stops there. */
const areaName = (code: string): string =>
  AREAS[code.split(".").slice(0, 2).join(".")] ?? AREAS[code.split(".")[0]!] ?? code;

/**
 * The statistics charted for a policy area: the first prefix a code starts
 * with decides. Areas no series here measures (foreign policy, work, money)
 * chart nothing, and the event page says no measure is kept for them.
 */
const AREA_SERIES: readonly (readonly [prefix: string, series: readonly string[]])[] = [
  ["1.3", ["budget.gg.expenditure.gf01", "governance.wgi.effectiveness"]],
  ["1.4", ["governance.wgi.voice"]],
  ["1.5", ["tax.revenue.central_share"]],
  ["1.6.5", ["crime.homicide.rate", "budget.gg.expenditure.gf03"]],
  ["3.1", ["budget.gg.expenditure.gf03"]],
  ["3.2", ["budget.gg.expenditure.gf02"]],
  ["4.1.2", ["governance.wgi.regulation"]],
  ["4.1", ["budget.gg.expenditure.gf04"]],
  ["5", ["budget.gg.expenditure.gf04"]],
  ["6.1.3", ["tax.income.top_rate", "budget.gg.revenue.d5rec"]],
  ["6.1.4", ["budget.gg.revenue.d2rec", "tax.revenue.general"]],
  ["6.1", ["tax.revenue.general", "tax.revenue.central_share"]],
  ["6.2", ["tax.revenue.central_share", "budget.gg.revenue.total"]],
  ["6.3", ["budget.gg.expenditure.total"]],
  ["6.4", ["budget.gg.balance", "budget.gg.expenditure.total"]],
  ["6", ["budget.gg.revenue.total", "budget.gg.expenditure.total"]],
  ["7", ["budget.gg.expenditure.gf04"]],
  ["8", ["budget.gg.expenditure.gf04"]],
  ["9.1", ["budget.gg.expenditure.gf06"]],
  ["9.2", ["budget.gg.expenditure.gf06"]],
  ["9.3", ["budget.gg.expenditure.gf05"]],
  ["10.1", ["budget.gg.expenditure.gf07"]],
  ["10.2.4", ["budget.gg.expenditure.gf07", "budget.gg.revenue.d61rec"]],
  ["10.2", ["budget.gg.expenditure.gf10", "budget.gg.revenue.d61rec"]],
  ["11", ["budget.gg.expenditure.gf09"]],
  ["12", ["budget.gg.expenditure.gf08"]],
];

const startsAt = (code: string, prefix: string): boolean =>
  code === prefix || code.startsWith(`${prefix}.`);

/**
 * The first vote day charted. The spending series by function begin in 1995
 * for Switzerland, and a vote before a series begins has no figure near it.
 */
const CHARTED_FROM = "1995-01-01";

/** At most three series for a vote, in the order of its policy areas; none for a vote before the series begin. */
export function seriesOf(v: Pick<SwissVote, "domains" | "date">): string[] {
  if (v.date < CHARTED_FROM) return [];
  const out: string[] = [];
  for (const code of v.domains) {
    const found = AREA_SERIES.find(([prefix]) => startsAt(code, prefix));
    for (const key of found?.[1] ?? []) if (!out.includes(key)) out.push(key);
  }
  return out.slice(0, 3);
}

const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const dayOf = (iso: string): string => DAY.format(new Date(`${iso}T00:00:00Z`));
const percent = (n: number): string => `${n.toFixed(2)}%`;
const DECIDING = 5;

const OPENING: Readonly<Record<number, (day: string, title: string) => string>> = {
  1: (day, title) =>
    `On ${day} Switzerland voted on “${title}”, a mandatory referendum: Parliament had passed it and the constitution required a vote of the people and the cantons.`,
  2: (day, title) =>
    `On ${day} Switzerland voted on “${title}”, an optional referendum: Parliament had passed it and enough signatures were collected to put it to the people.`,
  3: (day, title) => `On ${day} Switzerland voted on a popular initiative: “${title}”.`,
  4: (day, title) =>
    `On ${day} Switzerland voted on “${title}”, Parliament's counter-proposal to a popular initiative.`,
  5: (day, title) =>
    `On ${day} Switzerland answered “${title}”: which of the two should apply if the initiative and the counter-proposal were both accepted.`,
};

/** The result in words, from the dataset's counts alone. */
function resultSentences(v: SwissVote): string[] {
  const out: string[] = [];
  const cantons = v.cantons ? `${v.cantons[0]} of ${v.cantons[0]! + v.cantons[1]!}` : null;
  if (v.form === DECIDING) {
    out.push(
      cantons
        ? `${percent(v.yes)} of voters preferred the initiative, and ${cantons} cantonal votes.`
        : `${percent(v.yes)} of voters preferred the initiative.`,
    );
    out.push(
      v.result === 9
        ? "Both had been accepted, so the answer decided it: the initiative came into force."
        : v.result === 8
          ? "Both had been accepted, so the answer decided it: the counter-proposal came into force."
          : "The answer did not matter, because the two were not both accepted.",
    );
  } else {
    out.push(
      v.cantonsCount && cantons
        ? `${percent(v.yes)} of voters said yes, and ${cantons} cantonal votes.`
        : `${percent(v.yes)} of voters said yes; only the majority of the people counted.`,
    );
    out.push(v.result === 1 ? "It was accepted." : "It was rejected.");
  }
  if (v.turnout !== null) out.push(`Turnout was ${percent(v.turnout)}.`);
  if (v.form !== DECIDING && v.result === 1 && v.inForce) {
    out.push(
      v.inForce < v.date
        ? `It had been in force since ${dayOf(v.inForce)}, before the vote.`
        : `It came into force on ${dayOf(v.inForce)}.`,
    );
  }
  if (v.form !== DECIDING && v.result === 0) out.push("No law changed.");
  return out;
}

const CHAMBER_QUESTION: Readonly<Record<number, string>> = {
  1: "Final vote on the proposal",
  2: "Final vote on the proposal",
  3: "Whether to recommend the initiative to the voters",
  4: "Final vote on the counter-proposal",
};

function votesOf(v: SwissVote, title: string, cite: ReturnType<typeof evidence>) {
  const chambers =
    v.form === DECIDING
      ? []
      : (
          [
            ["National Council", v.nationalCouncil],
            ["Council of States", v.councilOfStates],
          ] as const
        ).flatMap(([body, counts]) =>
          counts
            ? [
                {
                  body: { en: body },
                  on: null,
                  question: { en: CHAMBER_QUESTION[v.form]! },
                  outcome: counts[0]! > counts[1]! ? ("adopted" as const) : ("rejected" as const),
                  for: counts[0]!,
                  against: counts[1]!,
                  evidence: cite,
                },
              ]
            : [],
        );
  const adopted = v.form === DECIDING ? v.yes > 50 : v.result === 1;
  return [
    ...chambers,
    {
      body: { en: v.cantonsCount ? "People and cantons" : "People" },
      on: v.date,
      question: {
        en: v.form === DECIDING ? `${title} (a yes prefers the initiative)` : title,
      },
      outcome: adopted ? ("adopted" as const) : ("rejected" as const),
      ...(v.cantons && v.cantonsCount
        ? { note: { en: `Cantonal votes: ${v.cantons[0]} yes, ${v.cantons[1]} no.` } }
        : {}),
      forPercent: v.yes,
      ...(v.turnout === null ? {} : { turnoutPercent: v.turnout }),
      evidence: cite,
    },
  ];
}

function actorsOf(v: SwissVote, cite: ReturnType<typeof evidence>) {
  const out: {
    name: string;
    role: "initiator" | "recommends_yes" | "recommends_no";
    note?: { en: string };
    evidence: ReturnType<typeof evidence>;
  }[] = [];
  if (v.author && (v.form === 2 || v.form === 3)) {
    const collected =
      v.signatures === null
        ? null
        : v.collectionDays === null
          ? `Collected ${v.signatures.toLocaleString("en-GB")} signatures.`
          : `Collected ${v.signatures.toLocaleString("en-GB")} signatures in ${v.collectionDays} days.`;
    const what = v.form === 2 ? "Called the referendum against the act." : null;
    const note = [what, collected].filter(Boolean).join(" ");
    out.push({
      name: v.author,
      role: "initiator",
      ...(note ? { note: { en: note } } : {}),
      evidence: cite,
    });
  }
  if (v.form === DECIDING) return out;
  const stance = (code: number | null) =>
    code === 1 ? ("recommends_yes" as const) : code === 2 ? ("recommends_no" as const) : null;
  for (const [name, code] of [
    ["Federal Council", v.council],
    ["Parliament", v.parliament],
  ] as const) {
    const role = stance(code);
    if (role) out.push({ name, role, evidence: cite });
  }
  for (const key of v.stances.yes) {
    out.push({ name: ACTORS[key] ?? key, role: "recommends_yes", evidence: cite });
  }
  for (const key of v.stances.no) {
    out.push({ name: ACTORS[key] ?? key, role: "recommends_no", evidence: cite });
  }
  return out;
}

function caveatOf(v: SwissVote, series: readonly string[]): { en: string } | undefined {
  if (series.length === 0) return undefined;
  const areas = [...new Set(v.domains.map(areaName))].join("; ");
  const chosen = `The measures are chosen by the policy area Swissvotes files this vote under (${areas}), not by reading the proposal.`;
  return {
    en:
      v.result === 1
        ? `${chosen} They show the field the vote was about. A line that moves after the vote does not show that the vote moved it.`
        : `The proposal did not become law, so nothing in the lines can be an effect of it. They are shown for context. ${chosen}`,
  };
}

/** A title without the quotation marks the dataset sets around the whole of it: a sentence sets its own. */
const bare = (title: string): string => title.replace(/^«\s*([^«»]*?)\s*»$/, "$1");

/** One vote as a law event. */
export function swissVoteEvent(v: SwissVote): CuratedRecordInput {
  const both = evidence(v);
  // Each line links the vote's page; the record as a whole also cites the row a program checks.
  const cite = both.slice(0, 1);
  const title = bare(v.title.en ?? v.title.de);
  const series = seriesOf(v);
  const caveat = caveatOf(v, series);
  const effective = v.form !== DECIDING && v.result === 1 && v.inForce && v.inForce >= v.date;
  return {
    key: `event:ch:federal-vote:${v.anr}`,
    kind: "event",
    metric: series[0] ?? null,
    body: {
      slug: swissVoteSlug(v.anr),
      place: { scheme: "iso_3166_1", value: "CH" },
      category: "referendum",
      on: v.date,
      ...(effective ? { effective: v.inForce! } : {}),
      title: { en: title, de: bare(v.title.de), fr: bare(v.title.fr) },
      summary: { en: [OPENING[v.form]!(dayOf(v.date), title), ...resultSentences(v)].join(" ") },
      process: [
        {
          on: v.date,
          step: { en: `Popular vote. ${resultSentences(v).slice(0, 2).join(" ")}` },
          evidence: cite,
        },
      ],
      votes: votesOf(v, title, cite),
      actors: actorsOf(v, cite),
      series,
      ...(caveat ? { caveat } : {}),
      evidence: both,
    },
  };
}

/** Every vote not already written up by hand, oldest first. */
export const SWISSVOTES_EVENTS: readonly CuratedRecordInput[] = SWISS_VOTES.filter(
  (v) => !(v.anr in CURATED),
).map(swissVoteEvent);
