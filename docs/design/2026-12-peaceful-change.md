# Peaceful change: borders move, and Solon keeps them moving by vote

_Design, 2026-12-07. Status: plan; what is built is marked **[built]**. Rests
on `2026-12-parallel-governance.md` (planned places, parallel institutions),
`2026-11-world-of-jurisdictions.md` (every place, neutral kinds),
`2026-09-places-and-jurisdictions.md` (areas, assertions, valid time) and the
blog post "States through time, and states that never were" (2026-11-10),
which this plan turns into work. It does not repeat them._

## 1. What the owner said

From the conversation of 2026-12-07, in substance:

- Think of Slovakia and Slovenia. Neither existed as a state for most of
  history. What were they before that? And before that? Maps change; it is
  normal that people decide to govern themselves differently than they did
  before.
- Sometimes it happens in blood, sometimes without. It is up to us to make
  sure it never becomes bloody, because it is always easier for people to
  negotiate, decide, agree, move, and leave.
- That is what Solon empowers. We have to work out how, write about it, and
  keep writing about it; every page, from the marketing pages and the blog to
  the product itself, is made with this in mind.

## 2. The thesis, in facts

Two states that were born in the same years from the same kind of
federation, one by vote and one by war:

| | Slovakia | Slovenia |
| --- | --- | --- |
| Before 1918 | Part of the Kingdom of Hungary for about nine centuries, under the Habsburgs from 1526 | Lands of the Habsburgs (Carniola, Styria, Carinthia, the Littoral) for about six centuries |
| 1918 | Part of Czechoslovakia (Martin Declaration, 30 October) | Part of the State of Slovenes, Croats and Serbs, then of the Kingdom of Serbs, Croats and Slovenes (1 December), Yugoslavia from 1929 |
| 1938–1945 | South ceded to Hungary by the Vienna Award; from March 1939 a Slovak State under Nazi Germany | Occupied and divided by Germany, Italy and Hungary in 1941 |
| 1945–1990 | Czechoslovakia; a Slovak republic within a federation from 1969 | A republic within socialist Yugoslavia |
| Independence | 1 January 1993, by an act of the federal parliament, without a referendum and without a shot | 25 June 1991, after a referendum (December 1990); a ten-day war followed |

Czechoslovakia divided by law; Yugoslavia divided by war, and in Croatia,
Bosnia and Kosovo by years of it. The difference was not the size of the
new states or their history. It was whether there was an agreed way to
change, and whether people used it.

So the question Solon answers is never _whether_ a border may move. It is
_how_: by what route, with whose consent, settling what, recorded where.
Solon's work is to make the peaceful route the easy one.

## 3. Principles the product keeps

1. **Change is normal; violence is not.** Every page that shows a place can
   show what it was before, and how it changed: by vote, treaty, agreement,
   or war, with the source.
2. **The land's history, not only the state's.** "Slovakia replaces
   Czechoslovakia" (Wikidata's chain, checked 2026-12-07) stops in 1918; the
   land was Hungarian for nine centuries before. Solon records who governed an
   area when (`administers` assertions with valid time, already in the schema
   **[built]**), so the question "and before that?" always has an answer.
3. **No side.** Solon never says who a territory should belong to. It shows
   claims, routes, votes held and their results, each with its source.
4. **Consent over compulsion.** A planned place may do anything a state does
   for those who take part (`2026-12-parallel-governance.md` §2); nobody is
   counted who did not join, and every member can leave with their record.
5. **Exit is a right of people, not only of territories.** Comparing places
   and moving between them is peaceful change one person at a time; Solon
   already compares law, tax and budgets across places **[built]**.
6. **The divorce papers come first.** Every peaceful split settled the same
   things: debt, assets, currency, citizenship, the border, the rights of
   those who end up a minority. Solon makes those questions visible before a
   vote, not after.

## 4. What exists

| Piece | State |
| --- | --- |
| Places with valid time, areas, `administers` and `claims` assertions | **[built]** schema; filled for today's places only |
| The world list: UN members, self-governing places, proclaimed states, projects | **[built]** |
| Contested law: one place, two sets of law, side by side | **[built]** |
| Routes register: how a part of a country gains say, in eight languages, with examples | **[built]** |
| Proposed places: 20 proposals with maps, records and routes | **[built]** 2026-12-07 |
| Exit measures (renouncing citizenship, exit tax) coded from the law | **[built]** for 3 countries |
| Budgets of states; tax of every Swiss commune | **[built]** |
| Organizations, proposals, votes (ranked method included) | **[built]** |
| A place's history (what governed it before) | missing |
| Borders through time on the atlas | missing |
| How each state was born (vote, treaty, war), as data | missing |
| A separation's terms (debt, citizenship, currency…) as a structured draft | missing |
| A planned place's own state functions (statistics, registers, documents) | designed, not built |

## 5. Workstreams

Each workstream ships on its own; the order is §6.

### A. "And before that?": a place's lineage

**What:** on every country's and region's page, a timeline of who governed
that land: each period with its dates, the authority, and how the period
ended (by vote, treaty, war, or agreement), every line with its source.
Slovakia's page reads back through the Slovak Republic, Czechoslovakia, the
Slovak State, Czechoslovakia again, the Kingdom of Hungary.

**How:** a curated, sourced register first (`src/lib/config/world/lineage.ts`),
for the places where it matters most and the facts are settled: the states
born since 1990 in Europe, the places with proposals, and the Swiss and
Italian examples. Each period is an `administers` assertion in waiting; when
the register is loaded into the database, the page reads the assertions.

**Scale-up, later:** the whole world back to 1886 from CShapes 2.0 (ETH
Zürich). Its licence is CC BY-NC 4.0 (ETH research collection record), and
Solon sells plans, so it is loaded only with ETH's written permission, asked
for first. Meanwhile Wikidata (CC0) supplies predecessor and successor states
(P1365, P1366) for the state-level chain.

### B. The map through time

**What:** the atlas gains a year control (1900, 1914, 1938, 1945, 1990, today)
and a play button: the borders of Europe redrawn year by year, each change a
dot you can open (what changed, how, the source). The video people share of
borders moving, but every frame cited.

**How:** chartkit's `RaceChart` shows the pattern for ranked numbers **[built]
2026-12-07**; a geo-kit `TimeMap` does the same for outlines, frame per date,
server-drawn first frame, reduced motion respected. Outlines from CShapes once
permitted (A); until then, the curated register of A drives the map for the
places it holds.

### C. How states were born: the evidence

**What:** a dataset of every state that came into being since 1900, each with
its route: referendum (result, turnout), act of parliament, treaty, dissolution
by agreement, unilateral declaration, or war, with casualties where a war
was fought. A page that answers, with numbers, "when do separations stay
peaceful?"

**How:** births from Wikidata (P571 inception on sovereign states), routes
coded by hand against a written rubric (as the freedom framework codes law,
`2026-11-freedom-framework.md`), each coding with its source and a second
reader. Referendum results from the official publisher where one exists;
conflict deaths from a published dataset, its licence read first.

### D. Planned places, continued

From `2026-12-parallel-governance.md`, in order:

1. Found a group for a proposal: the founding form links the organization to
   the proposal (a table `organization_proposals`); the proposal's page lists
   its groups.
2. Ranked support per electorate where proposals compete (Veneto alone,
   Padania, more autonomy, no change).
3. County outlines for the State of Jefferson and Greater Idaho (US Census
   cartographic boundary files, public domain).
4. A planned place's own state functions, in its own name: a statistics
   office (its own series on Solon's statistics pipeline), registers,
   documents it issues, taxes its members agreed to (through OrangeCat).

### E. The divorce papers

**What:** for a proposal, a structured draft of what a separation or a
transfer must settle, clause by clause: debt and assets, currency, citizenship
and residence, the border and its crossings, pensions, the rights of those who
end up a minority, and how a later reunion or further split would work. Each
clause shows how real cases settled it: Czechoslovakia's 1992 acts, Scotland's
Edinburgh Agreement and the 2013 white paper, Greenland's Self-Government Act,
Moutier's agreement between Bern and Jura, the EU withdrawal agreement.

**How:** the amendment drafting Solon already has (proposals against a real
text, `2026-11-amending-the-law.md`) **[built]**, pointed at a model
agreement; Causius drafts and reads; members vote clause by clause.

### F. Writing about it, everywhere

**Articles** (OrangeCat, each with visuals and "Under the hood" sections,
published also on BiasLens and, once it has an editor, Solon's blog):

1. "Smaller countries, drawn by vote" — published 2026-12-07; its second
   version (Scotland, company tax, growth since 1995, the race chart, maps)
   waits only on a sign-in.
2. "And before that?" — Slovakia and Slovenia, back to 1000, with the
   lineage timelines of A and a map through time.
3. "Velvet or bloody" — how the states born since 1990 came about, from C.
4. "The divorce papers" — what every peaceful split had to settle, from E.
5. "A state of Jefferson" — the American case: a new state by consent of
   two legislatures and Congress.
6. "A statistics office for a place that does not exist yet" — a planned
   place's first parallel institution, from D.4.

**Pages:** Solon's home, about and "what you can do" pages say what Solon is
for in this light: a place where people agree how they are governed, and
change it without force. Each says it with a door: compare your place, see
the proposals, start a group. OrangeCat's and Loki's ecosystem pages say the
same in one line each.

### G. The product has to be simple enough to use for this

Someone who arrives to start a group for Veneto must not meet a wall of
settings. The account page today lists voting weight, how you vote, how you
voted, found an organization, add an email, display name, a safe way to sign
in, and continue with OrangeCat, all at once (owner, 2026-12-07). Redo it
around what the person came to do: their groups and their votes first;
settings behind one link; every item with a sentence saying why it is there,
or removed.

Also in this workstream: Solon's blog written in Solon, through the shared
back office (`@bitbaum/adminkit`) and writingkit's composer, so the articles
in F have a home here.

## 6. Order and cost

Each line is one pull request in Solon unless it says otherwise (the forge
is small: one verify, one merge, one deploy each).

| # | Ships | Depends on |
| --- | --- | --- |
| 1 | This plan, and A's register for the first places with the timeline on their pages | — |
| 2 | Article 2, "And before that?" (OrangeCat, BiasLens) | 1 |
| 3 | G: the account page | — |
| 4 | D.1 and D.2: groups for a proposal, ranked support | — |
| 5 | C: how states were born, the data and its page | — |
| 6 | Article 3, "Velvet or bloody" | 5 |
| 7 | B: the map through time, for the places A holds | 1 |
| 8 | E: the divorce papers | 4 |
| 9 | G: Solon's blog through adminkit | — |
| 10 | D.3, D.4 | 4 |

Asked of others, outside Solon's code: ETH Zürich's permission for CShapes
(A, B); the owner's npm trust for `@bitbaum/bip-kit` (BiasLens charts).

## 7. Risks

- **Neutrality.** Proposals include places where the question is fought
  over. Solon shows routes, records and claims, never a verdict, and says so
  on every page.
- **Groups that want force.** Not hosted (the platform's terms and the
  founding form), whatever their aim.
- **Members in states that punish the question.** Membership is pseudonymous
  by default (OrangeCat); a group decides what it shows.
- **Licences.** Historical borders (CShapes) are non-commercial; conflict
  datasets often are too. Nothing is loaded before its licence is read.
- **Overclaiming.** A chart of states that left and grew is chosen data;
  every such chart says what it does not show (the article's "Under the hood"
  is the pattern).

## 8. How we will know it works

- Every proposal page and every country page answers "and before that?".
- The number of groups founded for proposals, and of members in them.
- The share of readers of a proposal who open its route or its divorce
  papers.
- Articles: read through to the end, shared, and linked from outside.
