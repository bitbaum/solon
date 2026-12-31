/**
 * California, 1991 to 2024, by the rule below. Every line was read on the pages
 * it cites on the day in READ; nothing here comes from memory, and nothing says
 * an event moved anybody.
 */
import type { MoveEvent, MoveEventSet } from "./event-types";

const READ = "2026-12-31";
const page = (publisher: string, url: string) => ({ publisher, url, read: READ });

const ROSTER = page(
  "California Secretary of State, California Roster: history of officers",
  "https://admin.cdn.sos.ca.gov/ca-roster/2026/history-of-officers.pdf",
);
const WILSON = page(
  "California State Library, Governor’s Gallery",
  "https://governors.library.ca.gov/governor/pete-wilson/",
);
const SCHWARZENEGGER = page(
  "California State Library, Governor’s Gallery",
  "https://governors.library.ca.gov/governor/arnold-schwarzenegger/",
);
const SPEAKERS = page(
  "California Legislature, appendix of officers since 1849",
  "https://www.leginfo.ca.gov/pdf/caleg-apdx.pdf",
);
const SALES = page(
  "California Department of Tax and Fee Administration, rate history",
  "https://cdtfa.ca.gov/taxes-and-fees/sales-use-tax-rates-history.htm",
);
const RATES_TABLE = page(
  "California Senate Office of Research, Revenue and Taxation in California",
  "https://sor.senate.ca.gov/sites/sor.senate.ca.gov/files/Show_Me_the_Money--Rev_and_Tax_in_CA.pdf",
);
const EARTHQUAKE = page(
  "Legislative Analyst’s Office, Revenue Options for the 1990-91 Budget",
  "https://lao.ca.gov/1990/reports/0690_revenue_options_for_the_1990-91_budget.pdf",
);
const PLAN_1991 = page(
  "Legislative Analyst’s Office, State Spending Plan for 1991-92",
  "https://lao.ca.gov/1991/0991_spending_plan_91.pdf",
);
const FACTS_1996 = page(
  "Legislative Analyst’s Office, California Facts 1996",
  "https://lao.ca.gov/1996/011696_calfacts/cf96ch4.pdf",
);
const REVENUES_1997 = page(
  "Legislative Analyst’s Office, Perspectives on State Revenues 1997-98",
  "https://lao.ca.gov/analysis_1997/part_3_revenues_pi97.pdf",
);
const OUTLOOK_2000 = page(
  "Legislative Analyst’s Office, Fiscal Outlook, November 2000",
  "https://www.lao.ca.gov/2000/fisc_outlook/111500_fiscal_outlook.pdf",
);
const REVENUES_2002 = page(
  "Legislative Analyst’s Office, Perspectives on State Revenues 2002-03",
  "https://lao.ca.gov/analysis_2002/2002_pandi/pi_part_3_anl02.html",
);
const SUMMARY_2009 = page(
  "Assembly Committee on Revenue and Taxation, 2009 Legislative Summary",
  "https://arev.assembly.ca.gov/sites/arev.assembly.ca.gov/files/reports/2009%20Entire%20Leg%20Summary.pdf",
);
const VOTE_57 = page(
  "Secretary of State, Statement of Vote, March 2004",
  "https://elections.cdn.sos.ca.gov/sov/2004-primary/measures.pdf",
);
const VOTE_63 = page(
  "Secretary of State, Statement of Vote, November 2004",
  "https://elections.cdn.sos.ca.gov/sov/2004-general/sov_pref21_votes_for_and_against.pdf",
);
const LAO_63 = page(
  "Legislative Analyst’s Office, Proposition 63",
  "https://lao.ca.gov/ballot/2004/63_11_2004.htm",
);
const VOTE_30 = page(
  "Secretary of State, Statement of Vote, November 2012",
  "https://elections.cdn.sos.ca.gov/sov/2012-general/sov-complete.pdf",
);
const LAO_30 = page(
  "Legislative Analyst’s Office, Proposition 30",
  "https://lao.ca.gov/ballot/2012/30_11_2012.aspx",
);
const VOTE_55 = page(
  "Secretary of State, Statement of Vote, November 2016",
  "https://elections.cdn.sos.ca.gov/sov/2016-general/sov/2016-complete-sov.pdf",
);
const LAO_55 = page(
  "Legislative Analyst’s Office, Proposition 55",
  "https://lao.ca.gov/BallotAnalysis/Proposition?number=55&year=2016",
);

type Evidence = MoveEvent["evidence"];
const by = (evidence: Evidence, ...names: string[]) =>
  names.map((name) => ({ name, role: "responsible" as const, evidence }));

const event = (
  effective: string,
  slug: string,
  title: string,
  summary: string,
  who: string[],
  ...evidence: Evidence
): MoveEvent => ({
  effective,
  slug,
  title: { en: title },
  summary: { en: summary },
  actors: by(evidence, ...who),
  evidence,
});

const VOTERS = "California voters";
const LEGISLATURE = "Legislature";

export const CALIFORNIA_EVENTS: MoveEventSet = {
  rule: "Listed, for 1991 to 2024: every new governor; every time the Speaker of the Assembly came from the other party; every change of the statewide base sales tax rate; every change of the top personal income tax rate, and every vote extending one; every change of the general corporation tax rate.",
  leftOut:
    "Not listed: the state Senate; changes to what is taxed, credits and deductions; property, vehicle, fuel, payroll and local taxes; measures voters rejected; other laws of any kind.",
  events: [
    event(
      "1991-01-01",
      "ca-sales-tax-1991-january",
      "State sales tax rate falls from 5% to 4.75%",
      "A quarter-cent added for relief after the 1989 Loma Prieta earthquake ran until 31 December 1990, as the 1989 law set it.",
      [LEGISLATURE],
      SALES,
      EARTHQUAKE,
    ),
    event(
      "1991-01-01",
      "ca-income-tax-1991",
      "Top income tax rate rises from 9.3% to 11%",
      "New brackets of 10% and 11% on high incomes, set to end after five years (Chapter 117 of 1991, SB 169).",
      [LEGISLATURE, "Governor Pete Wilson (Republican)"],
      RATES_TABLE,
      PLAN_1991,
    ),
    event(
      "1991-01-07",
      "ca-governor-1991",
      "Pete Wilson (Republican) becomes governor",
      "Took office after the 1990 election.",
      [VOTERS],
      ROSTER,
      WILSON,
    ),
    event(
      "1991-07-15",
      "ca-sales-tax-1991-july",
      "State sales tax rate rises from 4.75% to 6%",
      "Part of the 1991 budget, which also taxed more goods (Chapter 85 of 1991, AB 2181).",
      [LEGISLATURE, "Governor Pete Wilson (Republican)"],
      SALES,
      PLAN_1991,
    ),
    event(
      "1995-06-05",
      "ca-speaker-1995",
      "Speaker of the Assembly: from Democrat to Republican",
      "Doris Allen (Republican) followed Willie Brown (Democrat). Brian Setencich and Curt Pringle, both Republicans, followed in 1995 and 1996.",
      ["State Assembly"],
      SPEAKERS,
    ),
    event(
      "1996-01-01",
      "ca-income-tax-1996",
      "Top income tax rate falls from 11% to 9.3%",
      "The 10% and 11% brackets ended at the end of 1995, as the 1991 law set.",
      [LEGISLATURE, "Governor Pete Wilson (Republican), in 1991"],
      RATES_TABLE,
      FACTS_1996,
    ),
    event(
      "1996-12-02",
      "ca-speaker-1996",
      "Speaker of the Assembly: from Republican to Democrat",
      "Cruz Bustamante (Democrat) followed Curt Pringle (Republican) when the new Assembly met.",
      ["State Assembly"],
      SPEAKERS,
    ),
    event(
      "1997-01-01",
      "ca-corporation-tax-1997",
      "Corporation tax rate falls from 9.3% to 8.84%",
      "Enacted in 1996, for income years from 1997.",
      [LEGISLATURE, "Governor Pete Wilson (Republican)"],
      REVENUES_1997,
    ),
    event(
      "1999-01-04",
      "ca-governor-1999",
      "Gray Davis (Democrat) becomes governor",
      "Took office after the 1998 election.",
      [VOTERS],
      ROSTER,
    ),
    event(
      "2001-01-01",
      "ca-sales-tax-2001",
      "State sales tax rate falls from 6% to 5.75%",
      "A 1991 law switched a quarter-cent off when the state’s reserve was large enough; the Director of Finance certified that it was.",
      ["Director of Finance, under a 1991 law"],
      SALES,
      OUTLOOK_2000,
    ),
    event(
      "2002-01-01",
      "ca-sales-tax-2002",
      "State sales tax rate returns to 6%",
      "The same 1991 law switched the quarter-cent back on when the reserve no longer met its test.",
      ["The 1991 law’s own test"],
      SALES,
      REVENUES_2002,
    ),
    event(
      "2003-11-17",
      "ca-governor-2003",
      "Arnold Schwarzenegger (Republican) becomes governor",
      "Elected when voters recalled Governor Gray Davis in 2003.",
      [VOTERS],
      ROSTER,
      SCHWARZENEGGER,
    ),
    event(
      "2004-07-01",
      "ca-sales-tax-2004",
      "State share of sales tax rises from 6% to 6.25%, local share falls",
      "After Proposition 57, the Economic Recovery Bond Act, passed with 63.4% in March 2004. The combined rate stayed 7.25%.",
      [VOTERS],
      SALES,
      VOTE_57,
    ),
    event(
      "2005-01-01",
      "ca-income-tax-2005",
      "Top income tax rate rises from 9.3% to 10.3%",
      "Proposition 63 added 1% on taxable income over $1 million, for mental health services. It passed with 53.8%.",
      [VOTERS],
      LAO_63,
      VOTE_63,
      RATES_TABLE,
    ),
    event(
      "2009-01-01",
      "ca-income-tax-2009",
      "Every income tax rate rises by 0.25 points for 2009 and 2010",
      "The top rate went from 10.3% to 10.55% (Chapter 18 of the 2009 third extraordinary session, ABX3 3).",
      [LEGISLATURE, "Governor Arnold Schwarzenegger (Republican)"],
      SUMMARY_2009,
      RATES_TABLE,
    ),
    event(
      "2009-04-01",
      "ca-sales-tax-2009",
      "State sales tax rate rises from 6.25% to 7.25%",
      "A temporary rise of one point (ABX3 3).",
      [LEGISLATURE, "Governor Arnold Schwarzenegger (Republican)"],
      SALES,
      SUMMARY_2009,
    ),
    event(
      "2011-01-01",
      "ca-income-tax-2011",
      "Top income tax rate returns to 10.3%",
      "The temporary 2009 and 2010 addition ended.",
      [LEGISLATURE, "Governor Arnold Schwarzenegger (Republican), in 2009"],
      RATES_TABLE,
      SUMMARY_2009,
    ),
    event(
      "2011-01-03",
      "ca-governor-2011",
      "Jerry Brown (Democrat) becomes governor",
      "Took office after the 2010 election; he had been governor from 1975 to 1983.",
      [VOTERS],
      ROSTER,
    ),
    event(
      "2011-07-01",
      "ca-sales-tax-2011",
      "State sales tax rate falls from 7.25% to 6.25%",
      "The temporary 2009 rise ended.",
      [LEGISLATURE, "Governor Arnold Schwarzenegger (Republican), in 2009"],
      SALES,
      SUMMARY_2009,
    ),
    event(
      "2012-01-01",
      "ca-income-tax-2012",
      "Top income tax rate rises from 10.3% to 13.3%",
      "Proposition 30 added 1 to 3 points on high incomes for 2012 to 2018. It passed with 55.4% in November 2012 and applied from 1 January.",
      [VOTERS],
      LAO_30,
      VOTE_30,
    ),
    event(
      "2013-01-01",
      "ca-sales-tax-2013",
      "State sales tax rate rises from 6.25% to 6.5%",
      "Proposition 30’s quarter-cent, for 2013 to 2016.",
      [VOTERS],
      SALES,
      LAO_30,
    ),
    event(
      "2016-11-08",
      "ca-income-tax-extension-2016",
      "Higher income tax rates extended through 2030",
      "Proposition 55 extended Proposition 30’s income tax rates, not its sales tax. It passed with 63.3%.",
      [VOTERS],
      LAO_55,
      VOTE_55,
    ),
    event(
      "2017-01-01",
      "ca-sales-tax-2017",
      "State share of sales tax falls from 6.5% to 6%",
      "Proposition 30’s quarter-cent ended and another quarter-cent went from the state share to the local one. The combined rate went from 7.5% to 7.25%.",
      [VOTERS],
      SALES,
      LAO_30,
    ),
    event(
      "2019-01-07",
      "ca-governor-2019",
      "Gavin Newsom (Democrat) becomes governor",
      "Took office after the 2018 election.",
      [VOTERS],
      ROSTER,
    ),
  ],
};
