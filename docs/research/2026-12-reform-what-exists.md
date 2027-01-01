# Solon, the reformer's path: what exists (audit, 2026-12-31)

Read-only, on the branch `feat/law-as-model` (HEAD b987e387).
Paths are relative to the repository. Read: code, config, design docs, ROADMAP. Not read: the database, production,
any web page. So "held in config" is verified; "loaded in production" is what ROADMAP/design claim, not checked.
Marks: EXISTS / PARTLY / MISSING (= the docs themselves say not built, or a search of src+docs+scripts found nothing;
each says which). Example throughout: South Ossetia, law authority key `rso`, place Wikidata Q23427, slug `south-ossetia`.

## What is held for South Ossetia, in one list
- Law authority `rso` (topLevel, no ISO code): `src/lib/config/law/index.ts:159`.
- Two publishers: Parliament `PARLIAMENTRSO` (parliamentrso.org, laws, constitutional laws, resolutions, Constitution node 3567)
  and President `PRESIDENTRUO` (presidentruo.org, decrees, documents, treaties; 1,849 acts on 2026-11-10 per design):
  `src/lib/config/law/index.ts:892-975`; readers `src/lib/law/text/so-text.ts`, `import-so-text.ts`, `import-so-registers.ts`,
  `drupal-listing.ts`, `wp-rest.ts`; design `docs/design/2026-10-law-as-data.md` §"South Ossetia: the register as built".
- Two official routes: `rso-deputy-initiative` (Art. 69) and `rso-constitutional-amendment` (Art. 92, 93): `src/lib/config/law/routes.ts:803, 862`.
- Vocabulary (6 terms: President, Parliament, Government …) for the misfit check: `src/lib/config/law/vocabulary.ts:140`.
- Places pack, five units: `src/lib/config/places/countries/south_ossetia.ts`, `data/places/south-ossetia/administrative-units.json`.
- Comparison with Georgia, six questions: `src/lib/config/places/contested.ts:684`, page `src/app/[locale]/places/contested/[slug]/page.tsx`.
- Town page Tskhinval(i), both sides' offers and contacts: `src/lib/config/places/towns.ts:56`, `src/lib/config/places/serving.ts:361-627`.
- Budget 2023 (execution law): `src/lib/config/budgets/documents/south-ossetia.ts`.
- Statistics, 13 series from the 2025 compendium: `src/lib/config/places/so-series.ts`; notes `src/lib/config/statistics/series-notes-so.ts`;
  gaps `src/lib/config/statistics/gaps-so.ts`; office contact `src/lib/config/statistics/offices.ts:32`.
- World profile from Wikidata: `data/world/profiles.json` → `south-ossetia`; one override (languages): `src/lib/config/world/overrides.ts:90`.
- Research note: `docs/research/2026-11-south-ossetia-sources.md` (publishers, licences, gaps, recognition).
- NOT held (searched, none found): a proposed-place entry (`src/lib/config/world/proposals.ts`), a lineage entry
  (`src/lib/config/world/lineage.ts`), a `GOVERNMENTS` entry (`src/lib/config/services/governments.ts`), a `PlaceAdministration`.

## (a) Who holds power: bodies, deputies, official websites
- PARTLY. Head of state, head of government, form of government, capital, website, from Wikidata (P35, P6, P122, P36, P856):
  `scripts/world-profiles.ts:113-136`, `src/lib/places/world-profile.ts`, corrected by hand in `src/lib/config/world/overrides.ts`.
  For South Ossetia `data/world/profiles.json` has names for both heads and `"website": null`. The names are Wikidata's as read;
  I did not check them against the Republic's own pages and they look worth checking (no override exists for them).
- PARTLY. Bodies as words only: who holds legislative initiative (President, Government, deputies, three courts' bodies, the
  electoral commission) is a sentence inside the route (`routes.ts:803-816`), not a list of bodies with pages and links.
- PARTLY. Official websites appear in four unrelated places, never as "the bodies of this place": publisher homepages
  (`law/index.ts` `homepage`), route `source.url`, serving contacts (`serving.ts:514-530`: Government citizens' appeals rsogov.org,
  Foreign Ministry mfa.rsogov.org), statistics office (`statistics/offices.ts`). `ugosstat.ru`, `rsogov.org`, `parliamentrso.org`,
  `presidentruo.org` are all known to the repo.
- EXISTS, but for two cities only: a model of departments, who heads each, units and URLs: `PlaceAdministration` in
  `src/lib/config/services/zurich-city-administration.ts`, `amsterdam-city-administration.ts`, registered in
  `src/lib/config/services/index.ts:26`, rendered by `src/components/places/place-administration.tsx` on
  `src/app/[locale]/places/[...slug]/page.tsx`. This is the shape to reuse for a country's bodies; no country uses it.
- MISSING (docs say so): deputies as people. `docs/design/2026-11-from-comparison-to-change.md` §4 "Hand over": "No list of
  deputies; no hand-over"; ROADMAP `{#contested-handover}` unchecked. Search for deputies/members/parties/factions/office-holders
  in `src` found only route texts. No table or config type for a person holding a public office exists that I could find.
- MISSING / not on this branch: "who passed it". A branch `feat/who-passed-it` exists but
  has no commit beyond main (tip d4460fa3); its uncommitted state was not inspected. On this branch: `src/lib/law/numbers.ts`
  (how many acts, how long) and `src/lib/law/faults/` (laws that disagree, CH and LI only). No votes, sponsors or parties.
- EXISTS. Who may change the law, per place, with source: `src/lib/config/law/routes.ts`, `routes-world.ts` (5,964 lines),
  `routes-eu.ts`, `routes-sa.ts`, `routes-middle-east.ts`, `routes-cantons.ts`; shown by `src/components/law/official-routes.tsx`,
  `src/components/places/place-change.tsx`.

## (b) Present law, budget, figures
- EXISTS. Law register and texts for `rso` (see top). Constitution article by article; President's decrees cut into provisions.
  Every act `status_stated = false` (neither publisher says what is in force). Pages `src/app/[locale]/law/place/[key]/page.tsx`,
  `law/[id]/page.tsx`; machine translation of acts `src/lib/law/translate.ts`, `act-translation.ts`.
- PARTLY. The codes (tax, civil, procedure) are Word files; reader exists (`src/lib/law/publishers/linked-documents.ts`, ROADMAP
  `{#law-documents}` checked) but ROADMAP `{#contested-codes}` (the Parliament's codes into articles) is unchecked. Whether the
  Tax Code is held article by article in production: not verified.
- MISSING. Banking, securities, company, AI or digital-asset law of `rso` as a topic view. Nothing groups a place's law by field.
  I found no "field" or "sector" taxonomy over acts anywhere (search: blockchain, crypto, banking, fintech in `src/lib/config`).
- EXISTS. Budget: 2023 execution law as a document held to its totals; aid share computed (81% of revenue per ROADMAP):
  `src/lib/config/budgets/documents/south-ossetia.ts`, model `src/lib/config/budgets/`, pages `src/app/[locale]/budgets/[slug]/page.tsx`,
  design `docs/design/2026-11-budgets.md`. One year only. Plan figures for 2025 and 2026 "read, not loaded"; execution laws
  2019 to 2022 not loaded; Georgia's budget beside it unchecked (ROADMAP `{#contested-budget-claimant}`, `{#so-statistics-more}`).
- EXISTS. Figures: 13 series (population, births, deaths, net migration, employed, registered unemployed, mean wage, GDP,
  revenue, aid received, expenditure, registered crime, physicians), page `src/app/[locale]/statistics/place/[place]/page.tsx`
  (`/statistics/place/wikidata-q23427`), other publishers' figures beside them.
- EXISTS. Gaps: what the office does not publish, who does, a proposal and the office's contact:
  `src/lib/config/statistics/gaps-so.ts` (census, labour-force survey, life expectancy and more; ROADMAP says seven, I did not
  count them exactly), `gaps.ts`, `src/lib/statistics/gaps.ts`, `gap-places.ts`, pages `statistics/gaps`, `gaps/[topic]`.
- MISSING: compulsion and exit rubrics for either side; districts' figures, education, health, prices, pensions (ROADMAP `{#so-statistics-more}`).
- MISSING for this place, probably: international indices (governance, economic freedom, voice). `/change` warns of risk when
  the World Bank voice score is under 35 (`src/app/[locale]/change/page.tsx`, `RISKY_VOICE`); a place with no ISO code likely
  has no such score, so the warning would not fire. Not verified in data. The claimed-place notice (`serving.ts`) does show.

## (c) Create a law, three ways
### c1. Talk it through with the AI and form it
- EXISTS. A wish in plain words → who decides, the rule in the way, the official step; then "go where it is so" and "build it":
  `src/lib/law/wish/wish.ts`, `run.ts`, `src/app/api/law/wish`, `src/components/wish/`, page `src/app/[locale]/change/page.tsx`;
  design `docs/design/2026-12-three-choices.md`. Free models only; nothing about another place from the model's memory.
- EXISTS. Thinking a drafted change through (effects, who gains, who pays, where it is already law, cited):
  `src/lib/law/ask/consult.ts`; general law questions `src/lib/law/ask/` (plan, research, answer), `/law/ask`, `/ask`, `src/app/api/assistant`.
- EXISTS. Amendment engine: replace, insert, repeal against a hashed provision, redline, immutable revisions, variants, support,
  hash-chained log: `src/lib/law/amend/`, `src/lib/db/amendments-schema.ts`, `law/[id]/amend`, `law/amendments/[id]`, `/api/v1/law/amendments`.
- MISSING. A whole new act written from nothing for a place. Every proposal amends one held act (or, since today, takes one
  as a model). ROADMAP `{#amend-without-text}` (a change in words on an act not held) unchecked. Search found no "new act" path.
- MISSING. The AI forming the draft itself in conversation. `consult.ts` says it "may suggest wording, but never files anything";
  ROADMAP governance agent "Draft a proposal from a plain-words request" unchecked. `adopt/suggest.ts` rewords one provision only.
- MISSING. One sentence that drafts changes across several laws, and a grouping of proposals supported as one
  (`docs/design/2026-12-law-as-model.md` §6). A reform programme ("AI, blockchain and banking centre") has no object to hold it.
### c2. Start from a template or model law
- MISSING as a library. No collection of model laws (UNCITRAL-style, or Solon's own) exists that I could find; search for
  "model law" and "template" in `src/lib/config` and `data/` found only rule templates for organisations and letter templates.
- PARTLY. Any held act can serve as the starting text (c3), so a model law would be "content only" once it is loaded as an act
  of some authority (design §5). Nothing marks an act as a template, and no authority exists for "model laws".
### c3. Take a law from a place where the field thrives
- EXISTS (built today). `src/lib/law/adopt/` (store, target, misfits, terms, vocabulary, suggest, translation), table
  `law_adoptions`, pages `src/app/[locale]/law/[id]/adopt/page.tsx`, `law/adoptions/[id]/page.tsx`, API `/api/v1/law/adoptions`;
  design `docs/design/2026-12-law-as-model.md`. Worked example: Liechtenstein's constitution as a model for South Ossetia.
- PARTLY. Vocabularies exist for two authorities only (`li`, `rso`); a model from any other place is "not checked" for misfits.
- MISSING (design §6): evidence beside a draft (what happened where the model is in force); translation of the draft into the
  target's language (the example draft stays German for a Russian-language place); provision-by-provision view beside the
  target's own act; misfits of meaning.
- MISSING. Finding the model: nothing says "this field thrives here". The wish's second choice finds places where a thing is
  already allowed, by read sentences, not places that prosper in a field. Statistics rank places per metric
  (`statistics/[metric]`, `statistics/compare`, `places/explore`) but no metric for AI, digital assets or banking was found.
- EXISTS as raw material: law held for Liechtenstein (all levels), Switzerland and cantons, Wyoming (statutes, DAO LLC per
  ROADMAP `{#law-wy-statutes}`), Estonia, Luxembourg, UK, Austria and others (111 `key:` rows in `law/index.ts`); the plan for
  every country `data/law/plan.json`. Whether a given act (for example Liechtenstein's token law) is loaded: not verified.

## (d) Design a whole new governance system and try it
- EXISTS. Seven governance profiles for an organisation (SOLE, TOWN, DELEGATED, ASSOCIATION, COOPERATIVE, COLLECTIVE,
  COMPANY): `src/lib/db/enums.ts:25`, `src/lib/config/governance-profiles.ts`, compared on `/governance/profiles`; six counting
  methods `src/lib/domain/methods/`; three structures (one, all, delegates) `/governance/who-decides`; thresholds `/governance/thresholds`.
- EXISTS. Twelve kinds of group (circle, family, association, cooperative, collective, company, guild, dao, town, charter_city,
  network_state, local_fund): `src/lib/collective-kinds/kinds.ts` (vendored from OrangeCat).
- EXISTS. Found an organisation in one step and vote in it: `src/app/[locale]/orgs/new/page.tsx` (takes `?place=`, `?proposal=`,
  `?kind=`), `src/lib/domain/`, humans-only categories changeable by vote (`src/lib/domain/effects.ts`).
- EXISTS. Papers for real legal bodies: association statutes and founding minutes `src/lib/government/association.ts`; GmbH and
  sole-business papers `src/lib/government/company.ts`, `company-draft.ts`; founding by questions `src/lib/config/services/founding.ts`.
  Swiss and Liechtenstein law only.
- Not governance: `/structures` compares four wealth-holding legal forms (`src/lib/config/structures.ts`); `/people`, `/profiles` are users' profiles.
- PARTLY. Constitutions as texts to start from: Liechtenstein, South Ossetia, Russia, Ukraine, Liberland, Wyoming (ROADMAP);
  usable through c3 for a place's authority only, not for a group.
- MISSING (ROADMAP `{#charter}`, all unchecked): the charter as a versioned document amended by the group's own vote. Today a
  group's rules are a profile chosen at founding. So a person cannot write their own system; they pick one of seven.
- MISSING: templates of whole constitutions or state forms to choose and combine (direct democracy with recall, a monarchy with
  a right of communes to leave, a city run by a hired manager, a charter city). Searched `src/lib/config`; none found.
  The Verein rule template (ROADMAP "Later") and the minimal rule set `{#fork-minimal}` are unchecked.
- MISSING: "try it" as a simulation or scenario. ROADMAP `{#whatif}` (a scenario as data, think it through) unchecked;
  `{#time-constitutions}` (constitutions on the same questions) unchecked. Trying today means founding a real group.
- MISSING: a group taking a drafted law or constitution as its own rules (law-as-model §6); fork a group, nested groups,
  leave with your record (ROADMAP `{#fork}`); mandates, receipts, contracts with measures (`{#mandates}`, `{#contracts}`).

## (e) Gather people and carry it: the official route, or in parallel
### Official route
- EXISTS. Support for a proposal or draft: one click or a signed vote, per revision; a new pseudonym per proposal
  (`src/lib/law/amend/support.ts`, `pseudonym.ts`); lists on the act and the target's law page.
- EXISTS. The route shown on the proposal, for `rso`: one deputy introduces a bill; the constitution by the President or one
  third of deputies, two thirds to adopt, chapters I, II, IX by referendum (`routes.ts:803-900`), in ru, de, fr, it.
- EXISTS for other places: the letter or petition as a PDF (`src/lib/law/amend/letter.ts`, `letter-pdf.ts`,
  `law/amendments/[id]/letter`). Templates exist for Zürich and the places ROADMAP `{#more-ways}` names; none for `rso` that I found.
- MISSING for South Ossetia (ROADMAP unchecked): hand-over to deputies with redline, counts and log hash, their answer
  recorded (`{#contested-handover}`); support per electorate and tier (`{#contested-electorates}`); counts without lists,
  support without account or email, a page saying what is kept (`{#contested-safe-support}`, design says "before any outreach");
  Telegram bot, signed mirror, onion address (`{#contested-reach}`); what local law says about petitions and collecting
  signatures (`from-comparison-to-change.md` §5 point 6); a conversation under a proposal (`{#law-discuss}`); a route's steps
  with progress (`{#planned-progress}`); a static money effect on a tax proposal (`{#contested-proposal-money}`).
- MISSING. Residency: Solon does not know who lives where (`2026-11-amending-the-law.md`, "Known limits").
### Parallel, as a voluntary community
- EXISTS. Join by invitation and vote, leave at will, one page for all of a person's communities: `src/lib/domain/belonging.ts`,
  `belonging-actions.ts`, design `docs/design/2026-12-belonging.md` (§4 open joining not built, needs a table).
- EXISTS. Groups for a proposal: `organization_proposals`, `src/lib/places/proposal-groups.ts`, `groups.ts`; ranked vote between
  competing futures (ROADMAP `{#planned-ranked-groups}`); proposed places as data, twenty of them, Europe and the US
  (`src/lib/config/world/proposals.ts`, `/places/proposed`); "divorce papers" (`/places/divorce-papers`); how states were
  born since 1990 (`src/lib/config/world/births.ts`, `/places/births`).
- EXISTS. Needs and offers in a town, certificates anybody may give: `src/lib/places/needs.ts`, `src/lib/government/certificate.ts`, `src/app/api/wants`.
- MISSING (ROADMAP `{#planned}`, unchecked): found a planned place in one form (organisation + jurisdiction `proposed` + claim +
  aim + route) `{#planned-found}`; the area page listing planned places with support per electorate `{#planned-area}`;
  a planned place's own state functions (statistics, registers, documents, taxes) `{#planned-state-functions}`.
- MISSING: a common fund and a voted budget for a founded place (`{#commons}`; treasury stays watch-only by rule);
  wishes many people share as the start of a community (`2026-12-three-choices.md` §4, needs a table);
  results of the parallel system beside the state's (parallel-governance §7 P5); arbitration (`{#without-office-dispute}`).
- Aim list does not fit the example: `PROPOSAL_AIMS` is independence, new_state, join_state, move_border, autonomy,
  cross_border_region. "Reform this place into a centre for X" is none of them; there is no object for a reform programme.

## The shortest statement of the gap
The pieces are per article and per act. The reformer's path needs three things that have no object yet: (1) a programme that
groups several drafts and proposals under one aim and gathers support as one; (2) the people in the bodies (deputies, with the
official page each comes from) and the hand-over to them; (3) a charter a group can write and run, so a designed system can be
tried. Everything else named above is content (routes, vocabularies, model acts, a `PlaceAdministration` for the Republic).

## Library (Tlonix)
Source read: a list of 422 works, not held in this repository.
The same list in prose: not held in this repository.
Ids as printed there. Shelf R is "Liberty and the free society", D "Cypherpunk and money", V "Other views".
### Law as a system, liberty, constitutions
- R01 The Law (La Loi), Frédéric Bastiat; R02 What Is Seen and What Is Not Seen, Frédéric Bastiat; R07 The Road to Serfdom, F. A. Hayek
  R08 The Open Society and Its Enemies, Karl R. Popper; R12 The Constitution of Liberty, F. A. Hayek; R13 Capitalism and Freedom, Milton Friedman
  R16 For a New Liberty, Murray N. Rothbard; R17 The Machinery of Freedom, David D. Friedman; R18 Anarchy, State, and Utopia, Robert Nozick
  R20 The Ethics of Liberty, Murray N. Rothbard; C12 Code v2, Lawrence Lessig; V09 Governing the Commons, Elinor Ostrom
  P15 Do Artifacts Have Politics?, Langdon Winner; V10 Authoritarian and Democratic Technics, Lewis Mumford
### How places become prosperous
- R03 Speeches on Questions of Public Policy, John Bright; R04 Speeches on Questions of Public Policy, Richard Cobden
  R05 Economic Calculation in the Socialist Commonwealth, Ludwig von Mises; R09 Human Action, Ludwig von Mises; R11 I, Pencil, Leonard E. Read
  D10 The Use of Knowledge in Society, Friedrich A. Hayek; L12 We Need a New Science of Progress, Patrick Collison and Tyler Cowen
  L13 Where Is My Flying Car?, J. Storrs Hall; I08 The Beginning of Infinity, David Deutsch
  P29 The Rise and Fall of American Growth, Robert J. Gordon; P30 Power and Progress, Daron Acemoglu and Simon Johnson
  A10 A Pattern Language, Christopher Alexander and others; Q01 The Timeless Way of Building, Christopher Alexander
- Other views: V05 Capital vol. I, Marx; V07 On the Economic Theory of Socialism, Lange; V08 The General Theory, Keynes;
  P24 Small Is Beautiful, Schumacher; P25 Degrowth, Kallis
### Exit, competition between jurisdictions, new places
- M06 The Network State, Balaji S. Srinivasan; M01 Zero to One, Peter Thiel and Blake Masters; A12 Snow Crash, Neal Stephenson
### Money and blockchain
- D01 Blind Signatures for Untraceable Payments, David Chaum; D02 The Crypto Anarchist Manifesto, Timothy C. May
  D03 A Cypherpunk's Manifesto, Eric Hughes; D04 b-money, Wei Dai; D05 Hashcash, Adam Back; D06 RPOW, Hal Finney
  D07 Bit gold, Nick Szabo; D15 Shelling Out: The Origins of Money, Nick Szabo; D08 Bitcoin: A Peer-to-Peer Electronic Cash System, Satoshi Nakamoto
  D09 The Bitcoin Lightning Network, Joseph Poon and Thaddeus Dryja; D13 How to time-stamp a digital document, Haber and Stornetta
  D16 Names: Distributed, Secure, Human-Readable: Choose Two, Zooko
  F13 Formalizing and Securing Relationships on Public Networks, Nick Szabo (smart contracts)
  F05 A scalable verification solution for blockchains (TrueBit), Teutsch and Reitwießner
  R14 What Has Government Done to Our Money?, Murray N. Rothbard; R19 Denationalisation of Money, F. A. Hayek
  J07 The Case Against Micropayments, Andrew Odlyzko
### Asked for and NOT in that list (zero matches for each name)
Hans-Adam II, Hoppe, Hirschman, Buchanan, Girard, Lee Kuan Yew, de Soto, James C. Scott. Also not found: Tiebout, Olson,
North, Leoni, Benson, Tocqueville, Montesquieu, the Federalist, Jane Jacobs, Romer. Present from the asked list: Hayek (D10,
R07, R12, R19), Milton Friedman (R13), David Friedman (R17), Ostrom (V09), Bastiat (R01, R02).
