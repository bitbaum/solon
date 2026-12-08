/**
 * The divorce papers: what a separation or a transfer of territory must
 * settle, clause by clause, and how real cases settled each one (design:
 * docs/design/2026-12-peaceful-change.md §5 E).
 *
 * A proposal that wants to happen by agreement has to answer these questions
 * before the vote, not after it. Each precedent says what was decided, in one
 * sentence, with the page it was read from; none says whether it was right.
 */

export interface Precedent {
  /** The case, as people name it: "Czechoslovakia, 1992". */
  case: string;
  /** What was decided, in one sentence. */
  how: string;
  source: { title: string; url: string };
}

export interface Clause {
  id: string;
  title: string;
  /** The question the papers must answer. */
  question: string;
  precedents: readonly Precedent[];
}

const wiki = (title: string) => ({
  title: `Wikipedia: ${title}`,
  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
});

const CS = wiki("Dissolution of Czechoslovakia");
const SCOTLAND = wiki("Scotland's Future");
const EDINBURGH = wiki("Edinburgh Agreement (2012)");
const WITHDRAWAL = wiki("Brexit withdrawal agreement");

export const CLAUSES: readonly Clause[] = [
  {
    id: "vote",
    title: "The vote itself",
    question:
      "Who votes, on what question, what majority counts, and do both sides promise beforehand to respect the result?",
    precedents: [
      {
        case: "Scotland, 2014",
        how: "Both governments signed the Edinburgh Agreement in 2012: one question, a vote held under Scottish law, and a promise to respect the outcome.",
        source: EDINBURGH,
      },
      {
        case: "Montenegro, 2006",
        how: "The European Union set the bar at 55% of votes cast on a turnout of at least half; independence passed with 55.5%.",
        source: wiki("2006 Montenegrin independence referendum"),
      },
      {
        case: "Canada and Quebec, 1998",
        how: "The Supreme Court held that a clear majority on a clear question would oblige the rest of Canada to negotiate, though not to accept any terms.",
        source: wiki("Reference Re Secession of Quebec"),
      },
      {
        case: "Moutier, 2017 and 2021",
        how: "The first vote to move to Jura was annulled over irregularities and held again under federal observation; the second result stood.",
        source: wiki("Moutier"),
      },
    ],
  },
  {
    id: "debt",
    title: "Debt and what the state owns",
    question:
      "How are the common debt, buildings, land and holdings abroad divided, and by what key: population, territory, or contribution?",
    precedents: [
      {
        case: "Czechoslovakia, 1992",
        how: "Buildings and land went to the republic they stood in; the rest of the federation's property and debt was split two to one, the ratio of the populations.",
        source: CS,
      },
      {
        case: "Soviet Union, 1991–93",
        how: "Russia took on all of the Soviet Union's foreign debt and in return kept all of its property abroad, under agreements with the other republics.",
        source: wiki("Dissolution of the Soviet Union"),
      },
      {
        case: "Scotland, 2013 proposal",
        how: "The Scottish government's white paper offered to take a share of UK debt by population or by historical contribution; the UK Treasury guaranteed all existing UK debt in 2014.",
        source: SCOTLAND,
      },
      {
        case: "United Kingdom and the EU, 2020",
        how: "The withdrawal agreement set out a financial settlement covering the UK's share of commitments made while it was a member.",
        source: WITHDRAWAL,
      },
    ],
  },
  {
    id: "currency",
    title: "Money",
    question:
      "Which currency is used on the first day, who sets interest rates, and is there a period of monetary union, or a clean break?",
    precedents: [
      {
        case: "Czechoslovakia, 1993",
        how: "The two republics kept a common currency for about five weeks, then separated it in February 1993 by stamping the old notes.",
        source: wiki("Czechoslovak koruna"),
      },
      {
        case: "Slovenia, 1991",
        how: "Introduced its own currency, the tolar, in October 1991, months after independence.",
        source: wiki("Slovenian tolar"),
      },
      {
        case: "Scotland, 2013 proposal",
        how: "Proposed keeping the pound in a currency union with the rest of the UK; the main UK parties said in 2014 they would not agree to one.",
        source: SCOTLAND,
      },
      {
        case: "Montenegro, since 2002",
        how: "Uses the euro without being in the euro area or having a central bank that issues it.",
        source: wiki("Montenegro and the euro"),
      },
    ],
  },
  {
    id: "citizens",
    title: "Citizenship and residence",
    question:
      "Who becomes a citizen of the new state automatically, who may choose, who may keep both, and what happens to people already living there?",
    precedents: [
      {
        case: "Czechoslovakia, 1993",
        how: "Each person took the citizenship of the republic they were already registered in; the conditions of the Czech law left some Roma without one until it was changed.",
        source: wiki("Czech nationality law"),
      },
      {
        case: "Estonia and Latvia, 1991",
        how: "Citizenship went to citizens of the pre-1940 republics and their descendants; others had to naturalise, leaving many residents without citizenship for years.",
        source: wiki("Non-citizens (Latvia)"),
      },
      {
        case: "Scotland, 2013 proposal",
        how: "British citizens living in Scotland would become Scottish citizens automatically, and could keep British citizenship as well.",
        source: SCOTLAND,
      },
      {
        case: "United Kingdom and the EU, 2020",
        how: "Citizens already living on the other side kept the right to stay, work and use services, for life.",
        source: WITHDRAWAL,
      },
    ],
  },
  {
    id: "border",
    title: "The border and its crossings",
    question:
      "Where exactly does the line run, is there a customs or passport check, and how do people and goods cross on the first day?",
    precedents: [
      {
        case: "Czechoslovakia, 1993",
        how: "A customs union from the first day kept trade open; the two states later settled the last details of the line by treaty.",
        source: CS,
      },
      {
        case: "Ireland and Northern Ireland, 1998 and 2020",
        how: "The Good Friday Agreement made an open border part of the peace, and the Brexit withdrawal agreement kept it open by placing checks elsewhere.",
        source: wiki("Protocol on Ireland/Northern Ireland"),
      },
      {
        case: "Moutier, 2026",
        how: "A move from one canton to another inside Switzerland: no check of any kind, only the administration changed.",
        source: wiki("Moutier"),
      },
    ],
  },
  {
    id: "services",
    title: "Pensions, the army and the civil service",
    question:
      "Who pays the pensions already earned, how are the armed forces and public servants divided, and who runs the services until the new ones exist?",
    precedents: [
      {
        case: "Czechoslovakia, 1993",
        how: "The army and its equipment were divided two to one, like the rest of the federation's property.",
        source: CS,
      },
      {
        case: "Russia and Ukraine, 1997",
        how: "The Soviet Black Sea Fleet was divided between them by agreement, with Russia leasing bases in Crimea.",
        source: wiki("Partition Treaty on the Status and Conditions of the Black Sea Fleet"),
      },
      {
        case: "Scotland, 2013 proposal",
        how: "State pensions would be paid by Scotland at no lower level, with shared services with the UK during a transition.",
        source: SCOTLAND,
      },
    ],
  },
  {
    id: "minorities",
    title: "The people who end up a minority",
    question:
      "What rights does the new minority have, in language, schools, jobs and representation, and who guarantees them?",
    precedents: [
      {
        case: "Åland, 1921",
        how: "The League of Nations left the islands to Finland on condition of autonomy, the Swedish language and demilitarisation, guarantees still in force.",
        source: wiki("Åland Islands"),
      },
      {
        case: "South Tyrol, 1946 and 1972",
        how: "An Austrian–Italian agreement and later an autonomy statute guaranteed German-language schools, bilingual offices and public jobs shared by language group.",
        source: wiki("Gruber–De Gasperi Agreement"),
      },
      {
        case: "Northern Ireland, 1998",
        how: "Power is shared between the two communities by rule, and anyone born there may be British, Irish, or both.",
        source: wiki("Good Friday Agreement"),
      },
    ],
  },
  {
    id: "later",
    title: "How a later change would work",
    question:
      "Can the new arrangement itself be changed or left again, by whom, and how: is the next border change written in from the start?",
    precedents: [
      {
        case: "Greenland, 2009",
        how: "The Self-Government Act says independence is the Greenlandic people's decision, followed by negotiation and an agreement approved by the Danish parliament.",
        source: wiki("Greenland"),
      },
      {
        case: "Serbia and Montenegro, 2003",
        how: "The union's constitutional charter let either member leave by referendum after three years; Montenegro did in 2006.",
        source: wiki("Serbia and Montenegro"),
      },
      {
        case: "Ethiopia, 1995",
        how: "The constitution gives each nation within it the right to secede, after a two-thirds vote of its council and a referendum.",
        source: wiki("Constitution of Ethiopia"),
      },
      {
        case: "Switzerland, 1999",
        how: "Article 53 of the federal constitution lets cantonal borders change with the consent of the people and cantons concerned; Moutier used it.",
        source: wiki("Federal Constitution of Switzerland"),
      },
    ],
  },
];
