/**
 * Proposed places: proposals for a place to govern itself differently, which
 * people have made and which have a record (design:
 * docs/design/2026-12-parallel-governance.md).
 *
 * A proposal is a fact about the world, not a group on Solon: "Padania, a
 * state of northern Italy, was declared by the Lega Nord in Venice on
 * 15 September 1996" is true whoever reads it. Groups that organise for a
 * proposal are Solon organizations, founded by anyone; several may work for
 * one proposal, and none of them is the proposal.
 *
 * Neutral by construction, as the world list is
 * (`docs/design/2026-11-world-of-jurisdictions.md`): each entry says what is
 * proposed, where, what has happened and by which route, never whether it is
 * right. Every event names where it was read. Named one by one: there is no
 * rule here yet that picks proposals for us, so each one added is a choice,
 * made in the open by pull request.
 */

/** What a proposal asks for, relative to the state it lies in today. A closed list. */
export const PROPOSAL_AIMS = [
  "independence",
  "new_state",
  "join_state",
  "move_border",
  "autonomy",
  "cross_border_region",
] as const;
export type ProposalAim = (typeof PROPOSAL_AIMS)[number];

/** Achieved: what was proposed is in force. Open: it is not, and people still work for it. */
export type ProposalStatus = "open" | "achieved";

/** Outlines to draw: the features of one country's first-level file (`public/geography/world/admin1/<country>.json`). */
export interface ProposalOutline {
  /** ISO 3166-1 alpha-2: the file the features are in. */
  country: string;
  /** Feature ids in that file (ISO 3166-2 where Natural Earth has one), or `all` for the whole file. */
  ids: readonly string[] | "all";
}

export interface ProposalEvent {
  /** `YYYY`, `YYYY-MM` or `YYYY-MM-DD`. */
  date: string;
  what: string;
  source: { title: string; url: string };
}

export interface Proposal {
  slug: string;
  /** English name, then the name in the place's own language where it differs. */
  name: string;
  localName?: string;
  /** The movement or proposal's Wikidata item, where Wikidata has one. */
  wikidata?: string;
  aim: ProposalAim;
  status: ProposalStatus;
  /** The states the change concerns (ISO 3166-1 alpha-2): the state it lies in, and the one it would join. */
  states: readonly string[];
  /** One neutral sentence: what is proposed, by whom in general terms, for where. */
  summary: string;
  /**
   * Solon places it covers, each linking to its page: an ISO 3166-2 code
   * (`IT-34`), an ISO 3166-1 code for a whole country (`GL`), or
   * `scheme:value` for a place known by another of Solon's identifier schemes
   * (`bfs_canton:26`). The scheme is never inferred from a name.
   */
  places: readonly string[];
  /** What the map draws. Empty when Solon has no outline at that level yet (`unmapped` says why). */
  outlines: readonly ProposalOutline[];
  /** Why there is no map, when `outlines` is empty or partial. */
  unmapped?: string;
  /** A larger proposal this one sits inside (Veneto inside Padania). */
  partOf?: string;
  /** Proposals for some of the same land that would exclude this one. Read both ways. */
  alternativeTo?: readonly string[];
  /** Official routes from the routes register (`src/lib/config/law/routes-world.ts`) that a step of this proposal could take. */
  routes?: readonly string[];
  /** What has happened, oldest first. */
  record: readonly ProposalEvent[];
}

/**
 * Italy's regions as Natural Earth draws them: by their provinces. From
 * `data/places/italy/administrative-units.json` (each province's region),
 * plus the provinces Natural Earth 1:10m still draws and ISTAT no longer
 * lists (Friuli-Venezia Giulia's four, Sardinia's four pre-2016 ones).
 * `src/lib/config/__tests__/world-proposals.test.ts` checks every id against
 * both files.
 */
export const ITALY_REGION_PROVINCES: Readonly<Record<string, readonly string[]>> = {
  "IT-21": ["IT-AL", "IT-AT", "IT-BI", "IT-CN", "IT-NO", "IT-TO", "IT-VB", "IT-VC"],
  "IT-23": ["IT-AO"],
  "IT-25": [
    "IT-BG",
    "IT-BS",
    "IT-CO",
    "IT-CR",
    "IT-LC",
    "IT-LO",
    "IT-MB",
    "IT-MI",
    "IT-MN",
    "IT-PV",
    "IT-SO",
    "IT-VA",
  ],
  "IT-32": ["IT-BZ", "IT-TN"],
  "IT-34": ["IT-BL", "IT-PD", "IT-RO", "IT-TV", "IT-VE", "IT-VI", "IT-VR"],
  "IT-36": ["IT-GO", "IT-PN", "IT-TS", "IT-UD"],
  "IT-42": ["IT-GE", "IT-IM", "IT-SP", "IT-SV"],
  "IT-45": ["IT-BO", "IT-FC", "IT-FE", "IT-MO", "IT-PC", "IT-PR", "IT-RA", "IT-RE", "IT-RN"],
  "IT-88": ["IT-CA", "IT-CI", "IT-NU", "IT-OG", "IT-OR", "IT-OT", "IT-SS", "IT-VS"],
};

const italy = (...regions: string[]): ProposalOutline => ({
  country: "IT",
  ids: regions.flatMap((r) => ITALY_REGION_PROVINCES[r] ?? []),
});

/** Scotland's 32 council areas, as the United Kingdom's file draws Scotland. */
const SCOTLAND_COUNCILS = [
  "ABE",
  "ABD",
  "ANS",
  "AGB",
  "CLK",
  "DGY",
  "DND",
  "EAY",
  "EDU",
  "ELN",
  "ERW",
  "EDH",
  "ELS",
  "FAL",
  "FIF",
  "GLG",
  "HLD",
  "IVC",
  "MLN",
  "MRY",
  "NAY",
  "NLK",
  "ORK",
  "PKN",
  "RFW",
  "SCB",
  "ZET",
  "SAY",
  "SLK",
  "STG",
  "WDU",
  "WLN",
].map((c) => `GB-${c}`);

const NORTHERN_ITALY = ["IT-21", "IT-23", "IT-25", "IT-32", "IT-34", "IT-36", "IT-42", "IT-45"];

const CC_118_2015 = {
  title: "Corte costituzionale, sentenza 118/2015",
  url: "https://www.cortecostituzionale.it/scheda-pronuncia/2015/118",
};
const VENETO_2017 = {
  title: "Regione Emilia-Romagna, Le Istituzioni del Federalismo (results of 22 October 2017)",
  url: "https://regione.emilia-romagna.it/idf/numeri/2017/1-2017/trabucco.pdf/@@download/file",
};

export const PROPOSALS: readonly Proposal[] = [
  {
    slug: "veneto",
    name: "Veneto",
    wikidata: "Q1890981",
    aim: "independence",
    status: "open",
    states: ["IT"],
    summary:
      "Veneto as a state of its own, out of Italy: proposed by Venetian nationalist movements and parties since the 1980s.",
    places: ["IT-34"],
    outlines: [italy("IT-34")],
    partOf: "padania",
    alternativeTo: ["padania"],
    routes: ["it-local-differentiated-autonomy", "it-local-new-region"],
    record: [
      {
        date: "2015-06-25",
        what: "Italy's Constitutional Court struck down the regional law calling a referendum on independence, and let the one calling a referendum on autonomy stand.",
        source: CC_118_2015,
      },
      {
        date: "2017-10-22",
        what: "Consultative referendum on asking Rome for more autonomy (not independence): 98.1% yes on 57.2% turnout.",
        source: VENETO_2017,
      },
    ],
  },
  {
    slug: "padania",
    name: "Padania",
    wikidata: "Q505632",
    aim: "independence",
    status: "open",
    states: ["IT"],
    summary:
      "A state of northern Italy, the regions of the Po valley and the Alps: declared by the Lega Nord in 1996, with no legal effect. Definitions differ; some also count Tuscany, Umbria and the Marche.",
    places: NORTHERN_ITALY,
    outlines: [italy(...NORTHERN_ITALY)],
    alternativeTo: ["veneto", "south-tyrol", "sardinia"],
    routes: ["it-local-differentiated-autonomy"],
    record: [
      {
        date: "1996-09-15",
        what: "Umberto Bossi read a Declaration of Independence and Sovereignty of Padania in Venice. No state recognised it, and it had no legal effect.",
        source: {
          title: "Wikipedia: Padanian Declaration of Independence",
          url: "https://en.wikipedia.org/wiki/Padanian_Declaration_of_Independence",
        },
      },
    ],
  },
  {
    slug: "lombardy-autonomy",
    name: "Lombardy, more autonomy",
    localName: "Autonomia della Lombardia",
    aim: "autonomy",
    status: "open",
    states: ["IT"],
    summary:
      "More powers for Lombardy inside Italy, under Article 116 of the Constitution: asked for by the region after its 2017 referendum.",
    places: ["IT-25"],
    outlines: [italy("IT-25")],
    partOf: "padania",
    routes: ["it-local-differentiated-autonomy"],
    record: [
      {
        date: "2017-10-22",
        what: "Consultative referendum on asking for more autonomy: 95.1% yes on 38.74% turnout.",
        source: {
          title: "Regione Lombardia: la cronistoria dal referendum del 2017",
          url: "https://www.regione.lombardia.it/attivita-istituzionali/autonomia/la-cronistoria-dal-referendum-del-2017-al-2023",
        },
      },
      {
        date: "2018-02-28",
        what: "Preliminary agreement with the Government on labour, education, health, environment, and international and EU relations.",
        source: {
          title: "Regione Lombardia: la cronistoria dal referendum del 2017",
          url: "https://www.regione.lombardia.it/attivita-istituzionali/autonomia/la-cronistoria-dal-referendum-del-2017-al-2023",
        },
      },
      {
        date: "2024-12-03",
        what: "Constitutional Court ruling 192/2024: powers may be transferred function by function, not whole matters.",
        source: {
          title: "Corte costituzionale, sentenza 192/2024",
          url: "https://www.cortecostituzionale.it/scheda-pronuncia/2024/192",
        },
      },
    ],
  },
  {
    slug: "south-tyrol",
    name: "South Tyrol",
    localName: "Südtirol",
    wikidata: "Q16010017",
    aim: "join_state",
    status: "open",
    states: ["IT", "AT"],
    summary:
      "South Tyrol out of Italy, as a state of its own or rejoined with Austria: proposed by South Tyrolean parties; the province already governs itself under a special statute.",
    places: ["IT-BZ"],
    outlines: [{ country: "IT", ids: ["IT-BZ"] }],
    alternativeTo: ["padania"],
    routes: ["it-local-trentino-suedtirol-statute-change"],
    record: [
      {
        date: "1972-08-31",
        what: "Italy's second autonomy statute for Trentino-Alto Adige/Südtirol (D.P.R. 670/1972).",
        source: {
          title: "Normattiva: D.P.R. 31 agosto 1972, n. 670",
          url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:presidente.repubblica:decreto:1972-08-31;670",
        },
      },
      {
        date: "2026-06-23",
        what: "Constitutional Law 2/2026 in force: a change to the statute now needs the agreement of the regional and provincial councils.",
        source: {
          title: "Normattiva: legge costituzionale 18 maggio 2026, n. 2",
          url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge.costituzionale:2026-05-18;2",
        },
      },
    ],
  },
  {
    slug: "tyrol",
    name: "One Tyrol",
    localName: "Gesamttirol",
    aim: "cross_border_region",
    status: "open",
    states: ["AT", "IT"],
    summary:
      "The Austrian state of Tyrol and the Italian provinces of South Tyrol and Trentino working as one region across the border; some propose more than cooperation.",
    places: ["AT-7", "IT-BZ", "IT-TN"],
    outlines: [
      { country: "AT", ids: ["AT-7"] },
      { country: "IT", ids: ["IT-BZ", "IT-TN"] },
    ],
    routes: ["at-local-tirol-volksbegehren", "it-local-trentino-suedtirol-statute-change"],
    record: [
      {
        date: "2011-06-14",
        what: "The three governments signed the founding treaties of the European Grouping of Territorial Cooperation Tyrol–South Tyrol–Trentino; it was registered in September 2011.",
        source: {
          title: "Euregio: milestones",
          url: "https://www.europaregion.info/en/euregio/about-us/milestones/",
        },
      },
    ],
  },
  {
    slug: "sardinia",
    name: "Sardinia",
    localName: "Sardigna",
    wikidata: "Q547509",
    aim: "independence",
    status: "open",
    states: ["IT"],
    summary:
      "Sardinia as a state of its own: proposed by Sardinian nationalist parties; the island already governs itself under a special statute.",
    places: ["IT-88"],
    outlines: [italy("IT-88")],
    alternativeTo: ["padania"],
    routes: ["it-local-sardinia-statute-change", "it-local-sardinia-popular-initiative"],
    record: [],
  },
  {
    slug: "catalonia",
    name: "Catalonia",
    localName: "Catalunya",
    wikidata: "Q893331",
    aim: "independence",
    status: "open",
    states: ["ES"],
    summary:
      "Catalonia as a state of its own, out of Spain: proposed by Catalan independence parties, which have governed the region for much of the period since 2012.",
    places: ["ES-CT"],
    outlines: [{ country: "ES", ids: ["ES-B", "ES-GI", "ES-L", "ES-T"] }],
    routes: ["es-local-catalonia-statute-reform"],
    record: [
      {
        date: "2006-07-19",
        what: "Reformed Statute of Autonomy (Organic Law 6/2006), ratified by Catalonia's voters; parts later interpreted by Constitutional Court judgment 31/2010.",
        source: {
          title: "BOE: Ley Orgánica 6/2006",
          url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-13087",
        },
      },
      {
        date: "2014-11-09",
        what: "A non-binding 'participation process', held after the Constitutional Court suspended the consultation: 80.76% of 2,305,290 ballots for an independent state. It had no official electorate.",
        source: {
          title: "Government of Catalonia, press note",
          url: "https://govern.cat/gov/notes-premsa/277304/total-of-2305290-catalans-have-taken-part-in-the-9-n-participative-process",
        },
      },
      {
        date: "2017-10-01",
        what: "Referendum held after the Constitutional Court had suspended it: 90.18% yes on 43.03% turnout, by the Catalan government's count. The law calling it was declared void on 17 October 2017.",
        source: {
          title: "Wikipedia: 2017 Catalan independence referendum",
          url: "https://en.wikipedia.org/wiki/2017_Catalan_independence_referendum",
        },
      },
    ],
  },
  {
    slug: "basque-country",
    name: "Basque Country",
    localName: "Euskal Herria",
    wikidata: "Q3336983",
    aim: "independence",
    status: "open",
    states: ["ES", "FR"],
    summary:
      "A Basque state: proposed by Basque nationalist parties for the Basque Autonomous Community and Navarre in Spain, and the Northern Basque Country in France.",
    places: ["ES-PV", "ES-NC"],
    outlines: [{ country: "ES", ids: ["ES-VI", "ES-SS", "ES-BI", "ES-NA"] }],
    unmapped:
      "The Northern Basque Country is part of the French department of Pyrénées-Atlantiques, which also holds Béarn: it is not drawn.",
    routes: ["es-local-statute-reform"],
    record: [],
  },
  {
    slug: "scotland",
    name: "Scotland",
    wikidata: "Q891905",
    aim: "independence",
    status: "open",
    states: ["GB"],
    summary:
      "Scotland as a state of its own, out of the United Kingdom: proposed by the Scottish National Party and others.",
    places: ["GB-SCT"],
    outlines: [{ country: "GB", ids: SCOTLAND_COUNCILS }],
    routes: ["gb-local-scotland-s30-order", "gb-local-scotland-referendum-lock"],
    record: [
      {
        date: "2014-09-18",
        what: "Referendum agreed with the UK government: 55.3% voted to stay in the United Kingdom.",
        source: {
          title: "Wikidata: 2014 Scottish independence referendum",
          url: "https://www.wikidata.org/wiki/Q1458570",
        },
      },
      {
        date: "2022-11-23",
        what: "The UK Supreme Court ruled that the Scottish Parliament cannot legislate for a referendum on independence without Westminster's consent ([2022] UKSC 31).",
        source: {
          title: "UK Supreme Court: Reference by the Lord Advocate",
          url: "https://www.supremecourt.uk/cases/uksc-2022-0098",
        },
      },
    ],
  },
  {
    slug: "flanders",
    name: "Flanders",
    localName: "Vlaanderen",
    wikidata: "Q13632420",
    aim: "independence",
    status: "open",
    states: ["BE"],
    summary:
      "Flanders as a state of its own, out of Belgium: proposed by Flemish nationalist parties. No referendum has been held.",
    places: ["BE-VLG"],
    outlines: [{ country: "BE", ids: ["BE-VAN", "BE-VBR", "BE-VLI", "BE-VOV", "BE-VWV"] }],
    record: [],
  },
  {
    slug: "bavaria",
    name: "Bavaria",
    localName: "Bayern",
    wikidata: "Q255857",
    aim: "independence",
    status: "open",
    states: ["DE"],
    summary:
      "Bavaria as a state of its own, out of Germany: proposed by the Bavaria Party, among others.",
    places: ["DE-BY"],
    outlines: [{ country: "DE", ids: ["DE-BY"] }],
    routes: ["de-laender-reorganisation-initiative"],
    record: [
      {
        date: "2016-12-16",
        what: "Germany's Federal Constitutional Court refused to hear a complaint seeking a referendum on Bavaria leaving the Federal Republic: under the Basic Law, a state has no right to secede (2 BvR 349/16).",
        source: {
          title: "Bundesverfassungsgericht, 2 BvR 349/16",
          url: "https://www.bundesverfassungsgericht.de/SharedDocs/Entscheidungen/DE/2016/12/rk20161216_2bvr034916.html",
        },
      },
    ],
  },
  {
    slug: "corsica",
    name: "Corsica, autonomy",
    localName: "Corsica",
    wikidata: "Q2712033",
    aim: "autonomy",
    status: "open",
    states: ["FR"],
    summary:
      "Autonomy for Corsica inside France, written into the Constitution: a constitutional bill passed France's National Assembly in 2026 and was rejected by the Senate.",
    places: ["FR-20R"],
    outlines: [{ country: "FR", ids: ["FR-2A", "FR-2B"] }],
    routes: ["fr-local-corsica-proposals", "fr-local-special-status-consultation"],
    record: [
      {
        date: "2018-01-01",
        what: "Corsica became a single collectivity with special status, replacing its two departments' councils.",
        source: {
          title: "Code général des collectivités territoriales",
          url: "https://codes.droit.org/PDF/Code%20g%C3%A9n%C3%A9ral%20des%20collectivit%C3%A9s%20territoriales.pdf",
        },
      },
      {
        date: "2026-06-23",
        what: "The National Assembly adopted at first reading the bill 'pour une Corse autonome au sein de la République' (271 for, 202 against); the Senate rejected it on 26 October 2026.",
        source: {
          title: "Assemblée nationale: dossier législatif",
          url: "https://www.assemblee-nationale.fr/dyn/17/dossiers/projet_loi_constitutionnelle_pour_Corse_autonome_au_sein_Republique",
        },
      },
    ],
  },
  {
    slug: "greenland",
    name: "Greenland",
    localName: "Kalaallit Nunaat",
    aim: "independence",
    status: "open",
    states: ["DK"],
    summary:
      "Greenland as a state of its own, out of the Danish Realm: Denmark's law already says the decision is Greenland's people's to take.",
    places: ["GL"],
    outlines: [{ country: "GL", ids: "all" }],
    routes: ["dk-local-greenland-art21", "dk-local-greenland-takeover"],
    record: [
      {
        date: "2008-11-25",
        what: "Referendum on self-government: 75.5% yes on 72% turnout.",
        source: {
          title: "Wikipedia: 2008 Greenlandic self-government referendum",
          url: "https://en.wikipedia.org/wiki/2008_Greenlandic_self-government_referendum",
        },
      },
      {
        date: "2009-06-21",
        what: "The Act on Greenland Self-Government in force; § 21: a decision on independence is taken by the people of Greenland.",
        source: {
          title: "Retsinformation: Act no. 473 of 12 June 2009",
          url: "https://www.retsinformation.dk/eli/lta/2009/473",
        },
      },
    ],
  },
  {
    slug: "faroe-islands",
    name: "Faroe Islands",
    localName: "Føroyar",
    wikidata: "Q16500062",
    aim: "independence",
    status: "open",
    states: ["DK"],
    summary:
      "The Faroe Islands as a state of their own, out of the Danish Realm: proposed by Faroese parties; the islands have governed themselves since 1948.",
    places: ["FO"],
    outlines: [{ country: "FO", ids: "all" }],
    routes: ["dk-local-faroe-home-rule", "dk-local-faroe-takeover"],
    record: [
      {
        date: "1946-09-14",
        what: "Referendum: about 50.7% of valid votes for independence. The declaration that followed was not recognised by Denmark, and home rule was agreed instead.",
        source: {
          title: "Wikipedia: 1946 Faroese independence referendum",
          url: "https://en.wikipedia.org/wiki/1946_Faroese_independence_referendum",
        },
      },
      {
        date: "1948-04-01",
        what: "The Home Rule Act in force: the Faroe Islands a self-governing community within the Danish Realm.",
        source: {
          title: "Retsinformation: Act no. 137 of 23 March 1948",
          url: "https://www.retsinformation.dk/eli/lta/1948/137",
        },
      },
    ],
  },
  {
    slug: "quebec",
    name: "Quebec",
    localName: "Québec",
    wikidata: "Q1321476",
    aim: "independence",
    status: "open",
    states: ["CA"],
    summary:
      "Quebec as a sovereign state: proposed by the Parti Québécois and others; Quebec's voters said no twice.",
    places: ["CA-QC"],
    outlines: [{ country: "CA", ids: ["CA-QC"] }],
    record: [
      {
        date: "1980-05-20",
        what: "Referendum on sovereignty-association: 59.56% no on 85.61% turnout.",
        source: {
          title: "The Canadian Encyclopedia: Québec Referendum (1980)",
          url: "https://thecanadianencyclopedia.ca/en/article/quebec-referendum-1980",
        },
      },
      {
        date: "1995-10-30",
        what: "Referendum on sovereignty: 50.58% no, 49.42% yes.",
        source: {
          title: "The Canadian Encyclopedia: Québec Referendum (1995)",
          url: "https://thecanadianencyclopedia.ca/en/article/quebec-referendum-1995",
        },
      },
      {
        date: "1998-08-20",
        what: "The Supreme Court of Canada: Quebec cannot secede unilaterally, but a clear majority on a clear question would oblige the rest of Canada to negotiate.",
        source: {
          title: "The Canadian Encyclopedia: Quebec Secession Reference",
          url: "https://thecanadianencyclopedia.ca/en/article/quebec-secession-reference",
        },
      },
    ],
  },
  {
    slug: "jefferson",
    name: "State of Jefferson",
    wikidata: "Q1686385",
    aim: "new_state",
    status: "open",
    states: ["US"],
    summary:
      "A new state of the United States from rural counties of northern California and southern Oregon: proposed since 1941. A state, not a country.",
    places: ["US-CA", "US-OR"],
    outlines: [],
    unmapped:
      "Jefferson is a set of counties. Solon draws counties for Wyoming only so far; the California and Oregon counties are next.",
    routes: ["us-local-new-state"],
    record: [
      {
        date: "1941-11-27",
        what: "Local boosters in Yreka handed out a 'Proclamation of Independence' and named a provisional governor; the campaign stopped after Pearl Harbor.",
        source: {
          title: "Oregon Encyclopedia: State of Jefferson",
          url: "https://oregonencyclopedia.org/articles/state_of_jefferson",
        },
      },
      {
        date: "2013-09",
        what: "The boards of supervisors of Siskiyou (4–1) and Modoc (4–0) counties voted to seek withdrawal from California. Symbolic: California's legislature and Congress would have to agree.",
        source: {
          title: "UPI: Siskiyou County board votes to secede from state",
          url: "https://www.upi.com/Top_News/US/2013/09/05/Siskiyou-County-Calif-board-votes-to-secede-from-state/UPI-24801378402867/",
        },
      },
    ],
  },
  {
    slug: "greater-idaho",
    name: "Greater Idaho",
    wikidata: "Q115475959",
    aim: "move_border",
    status: "open",
    states: ["US"],
    summary:
      "Eastern Oregon's rural counties moved into Idaho: the border between two US states redrawn, which both legislatures and Congress would have to approve.",
    places: ["US-OR", "US-ID"],
    outlines: [],
    unmapped:
      "Greater Idaho is a set of Oregon counties. Solon draws counties for Wyoming only so far; Oregon's counties are next.",
    record: [
      {
        date: "2023-02-15",
        what: "The Idaho House adopted a non-binding memorial calling for talks with Oregon, 41–28. The Senate did not vote on it.",
        source: {
          title: "Idaho Capital Sun",
          url: "https://idahocapitalsun.com/2023/02/15/idaho-house-passes-nonbinding-measure-calling-for-formal-greater-idaho-talks/",
        },
      },
      {
        date: "2024",
        what: "Voters in 13 eastern Oregon counties had approved county ballot measures on moving to Idaho between 2020 and 2024.",
        source: {
          title: "Ballotpedia: Greater Idaho countywide ballot measures (2020–2024)",
          url: "https://ballotpedia.org/Greater_Idaho,_Oregon,_countywide_ballot_measures_(2020-2024)",
        },
      },
    ],
  },
  {
    slug: "texas",
    name: "Texas",
    wikidata: "Q2690341",
    aim: "independence",
    status: "open",
    states: ["US"],
    summary:
      "Texas as a state of its own, out of the United States: proposed by Texas nationalist groups.",
    places: ["US-TX"],
    outlines: [{ country: "US", ids: ["US-TX"] }],
    record: [
      {
        date: "1869",
        what: "In Texas v. White the US Supreme Court held that a state cannot leave the Union unilaterally.",
        source: {
          title: "Justia: Texas v. White, 74 U.S. 700 (1869)",
          url: "https://supreme.justia.com/cases/federal/us/74/700/",
        },
      },
    ],
  },
  {
    slug: "jura",
    name: "Canton of Jura",
    localName: "République et Canton du Jura",
    aim: "new_state",
    status: "achieved",
    states: ["CH"],
    summary:
      "A new Swiss canton from the French-speaking north of the canton of Bern: approved by Swiss voters in 1978, in force since 1979.",
    places: ["bfs_canton:26"],
    outlines: [{ country: "CH", ids: ["CH-JU"] }],
    record: [
      {
        date: "1978-09-24",
        what: "Federal popular vote: 82.3% of Swiss voters approved the new canton.",
        source: {
          title: "Federal Chancellery: vote no. 288",
          url: "https://www.bk.admin.ch/ch/f/pore/va/19780924/can288.html",
        },
      },
      {
        date: "1979-01-01",
        what: "The canton of Jura's constitution in force.",
        source: {
          title: "Federal Chancellery: vote no. 288",
          url: "https://www.bk.admin.ch/ch/f/pore/va/19780924/can288.html",
        },
      },
    ],
  },
  {
    slug: "moutier",
    name: "Moutier to Jura",
    aim: "move_border",
    status: "achieved",
    states: ["CH"],
    summary:
      "The town of Moutier moved from the canton of Bern to the canton of Jura, by its own vote and with the consent of both cantons.",
    places: ["bfs_canton:26", "bfs_canton:2"],
    outlines: [],
    unmapped:
      "Moutier is one commune: the canton outlines Solon draws here are too coarse to show it.",
    record: [
      {
        date: "2021-03-28",
        what: "Communal vote: 54.9% for joining Jura, repeating a 2017 vote that had been annulled.",
        source: {
          title: "SRF: Moutier darf zum Kanton Jura wechseln",
          url: "https://www.srf.ch/news/schweiz/abstimmungen-22-september-24/abstimmungen-bern-und-jura-adieu-bern-moutier-darf-zum-kanton-jura-wechseln",
        },
      },
      {
        date: "2026-01-01",
        what: "Moutier became part of the canton of Jura.",
        source: {
          title: "swissinfo: Swiss town of Moutier celebrates move from Bern to Jura",
          url: "https://www.swissinfo.ch/eng/swiss-politics/swiss-town-of-moutier-celebrates-move-from-bern-to-jura/90714704",
        },
      },
    ],
  },
];

/**
 * The overview map on the proposals' index: the countries it draws, and the
 * ones it leaves out because they would stretch the frame (Greenland lies
 * across the Atlantic from every other European claim).
 */
export const PROPOSAL_OVERVIEW = {
  countries: ["IT", "ES", "FR", "GB", "BE", "DE", "AT", "CH", "DK", "FO"],
  leaveOut: ["GL"],
} as const;

/** One proposal by its slug. */
export const proposalBySlug = (slug: string): Proposal | undefined =>
  PROPOSALS.find((p) => p.slug === slug);

/** The proposals that would exclude this one, read both ways. */
export function alternativesOf(proposal: Proposal): Proposal[] {
  const named = new Set(proposal.alternativeTo ?? []);
  return PROPOSALS.filter(
    (p) =>
      p.slug !== proposal.slug &&
      (named.has(p.slug) || (p.alternativeTo ?? []).includes(proposal.slug)),
  );
}

/** The proposals that sit inside this one (Veneto inside Padania). */
export const partsOf = (proposal: Proposal): Proposal[] =>
  PROPOSALS.filter((p) => p.partOf === proposal.slug);

/** The proposals that cover a place, by its ISO code (3166-2, or 3166-1 for a country): what the place's page lists. */
export const proposalsFor = (code: string): Proposal[] =>
  PROPOSALS.filter((p) => p.places.includes(code));

/** A proposal's place reference as the scheme and value `/places/by/<scheme>/<value>` reads. */
export function placeRef(ref: string): { scheme: string; value: string } {
  const at = ref.indexOf(":");
  if (at > 0) return { scheme: ref.slice(0, at), value: ref.slice(at + 1) };
  return { scheme: ref.includes("-") ? "iso_3166_2" : "iso_3166_1", value: ref };
}
