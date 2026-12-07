# Planned places and parallel governance: Solon as a system of systems

_Design, 2026-12-07. Status: proposal. Nothing here is built unless it says
**[built]**. Rests on `2026-09-places-and-jurisdictions.md` (places, origin
`proposed`), `2026-09-solon-constitution-engine.md` (the three planes, mandates,
receipts), `2026-10-direction-notes.md` (founding is permissionless, execution
is contracts), `2026-11-global-law-and-exit.md` (exit) and the routes register
in `src/lib/config/law/routes-world.ts`. It does not repeat them._

## 1. What the owner asked for

From the conversation of 2026-12-07, in substance:

- Places with the potential to govern themselves (Liguria, Veneto, Lombardy,
  South Tyrol or one Tyrol, Catalonia, the Basque Country, Bavaria) should have
  a profile on Solon, and so should places that want a different status inside
  their country, not independence: the State of Jefferson would be a state of
  the United States, not a country.
- Those places should be encouraged to use Solon to build **parallel systems**:
  ways to function the way their people want, now, without waiting for the
  state. If the parallel system works better, people will use it more than the
  dysfunctional one, and that is the argument.
- Solon is to be built as a system of systems, and this has to fit with
  OrangeCat, Loki and the rest.

The principle already written at the top of the routes register holds here
unchanged: _"Doing the legit things the legit way. Helping people organize and
support each other and govern together."_

## 2. The line: everything a state does, by consent, in its own name

Owner, 2026-12-07, in substance: a planned place should be able to do on Solon
anything a state does — its own statistics office, its own registers, passports
and other documents it issues, its own taxes — and the only condition is that it
is voluntary. Nobody who lives there has to take part; whoever chooses to, may,
and Solon provides the means.

So the line is not between what states do and what groups do. It is between
**consent** and **compulsion**, and between **its own name** and **someone
else's**.

| A planned place may, for those who take part | Never |
| --- | --- |
| Hold members, citizens or residents who join and leave freely | Count anyone who did not join |
| Write a constitution and laws, and amend them by its own rules | Apply them to anyone who did not agree |
| Levy taxes its members have agreed to, and spend them by a voted budget | Collect from anyone who did not agree |
| Run a statistics office: its own series, its own methods, published and sourced | Publish its figures as another state's office |
| Keep registers: people, land claims, companies, associations, marriages | Present an entry as the state's register |
| Issue passports, identity cards, certificates, licences, plates, in its own name | Make them look like another state's, or present them as valid where they are not |
| Hold courts and arbitration that its members submit to | Judge anyone who did not submit |
| Run services: schools, insurance, security by contract, infrastructure | Grant anyone authority over non-members |
| Use every official instrument of the state it is in | Run an official vote, or one that pretends to be |
| Report its results beside the state's | Wear another state's codes, seals or name |

**Its own identifiers, never another's.** The database refuses a reserved
identifier (an ISO 3166 code, a state statistics office's number) on a place
whose origin is not `state` **[built]**. That rule does not stop a planned
place from numbering its own world: it gets identifier schemes of its own
(`veneto-libero:register`, its statistics office's codes), as many as it wants.
What it stops is a planned place taking the code another authority assigned to
something else: `IT-34` is the code ISO assigned to Italy's region of Veneto,
and a group cannot make it theirs by typing it. The day an authority assigns a
planned place a code of its own (as Kosovo received `XK`), the place's origin
changes and the code is its own.

**Documents.** A passport issued by a planned place states who issued it and
under which constitution, and is designed as its own document. Whether another
state accepts it is that state's decision; Solon records which states do, as
facts with sources, the way it records recognition.

Groups that advocate violence, or that target people for who they are, are not
hosted. That rule belongs in the platform's terms and in the founding form, not
in a charter a group could amend.

## 3. Kinds of aim

A planned place is defined by **where it is** and **what it wants to become,
relative to which state**. Independence is one aim among several, and most
movements want something smaller.

| Aim | Example | The official route, where one exists |
| --- | --- | --- |
| A quarter or commune with a fund of its own | Witikon (Zürich) | None needed: an association and a fund |
| A commune changing region or canton | Moutier (Bern → Jura, 2026), Sappada (Veneto → Friuli, 2017) | Swiss Constitution Art. 53; Italy Art. 132 |
| A border moved between states | Greater Idaho (eastern Oregon → Idaho) | US Constitution Art. IV § 3, plus both legislatures and Congress |
| A new unit inside the country | State of Jefferson (northern California, southern Oregon), Jura (1979) | US Art. IV § 3; Swiss Art. 53 |
| More powers inside the country | Lombardy, Veneto (Art. 116 para. 3, 2017) | Italy Art. 116 |
| A special statute | South Tyrol, Åland | Statute amendment (Italy Art. 138; Åland Autonomy Act) |
| Independence by agreement | Scotland (2014), Greenland (§ 21) | Where the constitution or an agreement provides it |
| Independence with no route | Catalonia, Veneto, Bavaria | None today: Spain Art. 2, Italy Art. 5, BVerfG 2 BvR 349/16 |

The routes register already holds the local-say routes and examples for the
countries it covers **[built]**. It does not yet hold the United States' new-state
route (Art. IV § 3) or Italy's Art. 132; both are data additions.

## 4. What a planned place is, in Solon's terms

Nothing new is invented. A planned place is the composition of things Solon
has or has designed:

```mermaid
flowchart TD
  O["Organization<br/>members, roles, governance profile"] --> J["Jurisdiction<br/>origin: proposed"]
  J --> C["Claim<br/>this group proposes for this area"]
  C --> A["Area<br/>the communes or region it covers"]
  J --> T["Aim<br/>status wanted, relative to which state"]
  T --> R["Route<br/>the official route, from the register"]
  O --> CH["Charter<br/>its rules as data"]
  O --> F["Fund<br/>OrangeCat, bound to the organization"]
  O --> M["Mandates<br/>who does what, paid how, judged by what"]
```

| Part | Today | To build |
| --- | --- | --- |
| Organization, founded by anyone with an account | **[built]** (`#founding`) | Its own pages everywhere: retire `primaryOrg()` (`ROADMAP.md`) |
| Jurisdiction with origin `proposed` | **[built]** in the schema | The form that creates one with its organization |
| Claim on an area | Designed (`jurisdiction_relations`, sourced assertions) | A founded place states its own claim (`located_in` is already exempt from the source rule; `claims` needs the same exemption when the claimant is the place itself) |
| Area | **[built]** for every Swiss and Liechtenstein commune; countries worldwide; Italy's regions and provinces as administrative units | Draw a claim as a set of existing areas, never a hand-drawn shape |
| Aim and route | Routes register **[built]** as config | `aim` (a closed list: §3) and `route_key` on the planned place |
| Charter | Designed (`ROADMAP.md` "The charter") | Versioned charters, amended by proposal |
| Fund | OrangeCat funds bound to groups **[built]** for groups; Solon reads the organization's Bitcoin **[built]** | Bind a planned place's fund at founding |
| Budget | State budgets **[built]** (`/budgets`) | Organizations' budgets as holders (`#budgets-entities`), voted |
| Mandates and receipts | Designed (constitution engine §1) | The mandate record and the receipt executors send back |
| Exit | Designed (`#fork`) | Leave with your record; fork the group |

## 5. Who speaks for a place

The first person to found "Veneto" must not own Veneto. Rules:

1. **A place's name is never a group's.** The area page (Veneto, the region)
   lists every planned place that claims any part of it, each under its own
   name ("Veneto Libero", "Autonomia Veneta"), never one as _the_ group.
2. **Support is counted per electorate, never summed.** A member who declares
   residence in the area counts toward that area; others are counted as
   supporters from elsewhere, separately. Residence is the person's, held by
   OrangeCat (its civic split), declared, never verified by Solon. The page
   says that it is declared. This is `#contested-results` in `ROADMAP.md`.
3. **People who disagree have a place too.** A group for staying in the state,
   or for a different border, is a planned place like any other, with its aim
   "keep the current status". The area page shows them side by side.
4. **Nested and competing aims are the normal case.** Veneto and Padania
   contradict each other: one wants Veneto out of Italy alone, the other wants
   Veneto out of Italy inside a northern state. A person in Venice may want
   Veneto first, Padania if Veneto alone is not possible, and anything rather
   than today's Italy, with further break-up possible later. Solon holds this
   as it is:
   - A planned place's claim is a **set of existing areas**, so Padania is the
     regions it names and Veneto is one of them. Neither needs a shape of its
     own, and the area page of Veneto shows both.
   - A planned place may name another as a **step**: Padania's charter may say
     it is open to its regions leaving it later; Veneto's may say it would join
     a northern federation by choice.
   - Support across competing aims for the same area is a **ranked** question,
     counted with the ranked method Solon already has **[built]**
     (`src/lib/domain/methods`, Borda ordering with the head-to-head winner
     reported beside it): Veneto alone, Padania, more autonomy inside Italy,
     today's status. One person, one ranking, per electorate.
5. **Places the world list does not hold.** Solon's world list already shows
   self-governing places and proclaimed states by one rule (South Ossetia,
   Liberland, `2026-11-world-of-jurisdictions.md`) **[built]**. Catalonia,
   Veneto, Padania and Jefferson are not on it and should not be: none governs
   itself as a state, and none was proclaimed by that rule. They enter Solon as
   planned places on the real areas, which is the honest description of what
   they are today.
6. **Overlap is allowed.** Venice may belong to a Veneto group and to a
   Venice-only group. Functional, overlapping, competing jurisdictions
   (`2026-10-direction-notes.md`) is the model, not a defect.

## 6. The parallel stack, function by function

Each function goes to the product that already owns it. Solon decides; the
executor carries it out and re-verifies the decision first; a receipt comes
back to the record (constitution engine §1).

| Function | What the parallel system does | Owner |
| --- | --- | --- |
| Membership and identity | Join with an OrangeCat account; residence declared | OrangeCat |
| Rules | The charter, amended by vote | Solon |
| Decisions | Proposals and votes, by account or Bitcoin signature | Solon **[built]** |
| Money in | Voluntary contributions, membership fees agreed in the charter | OrangeCat fund |
| Money out | A budget voted line by line; payments carried out after re-verification | Solon decides, OrangeCat pays |
| Services | Mandates to a person, a firm or an agent, with measures and an end date | Solon records, Loki runs the work that is software or coordination |
| Own laws, drafted | The place's own version of a law, written as amendments against the real text, compared side by side | Solon **[built]** (`2026-11-amending-the-law.md`) |
| Official instruments | Petitions, initiatives, referendums the state already offers, with signature counts | Solon routes **[built]**, the official channel itself |
| Disputes | Arbitration members agreed to in the charter | Causius drafts and reads; a panel the charter names decides |
| Results | The place's services measured beside the state's, with sources | Solon statistics (`2026-11-freedom-framework.md`) |
| A voice in public | The place's site and articles | Loki builds the site; OrangeCat articles; BiasLens for coverage |
| Leaving | A member leaves with every act they signed; a faction forks the group | Solon (`#fork`) |

"Parallel" in practice, for one place:

- **Free Liguria (independence, no route).** It cannot hold a lawful
  independence vote. It can: write its charter and its draft constitution; run
  a common fund for something the region lacks (a rail-commuter fund, a
  coastal-repair fund); hire for it on mandates with measures; publish its
  results beside the region's; draft the regional laws it would change; and
  use the instruments Italy does offer (regional popular initiative, Art. 116
  autonomy request through the region). Every lawful step is on the record.
- **State of Jefferson (new state, a route exists but needs Sacramento and
  Congress).** It can: count support per county electorate; draft the state
  constitution it proposes; run county-scale services by contract where
  counties agree; keep the record of each county board's resolution and ballot
  measure as sourced facts; track the Art. IV § 3 steps as a route with
  progress.
- **Witikon (a quarter with a fund).** The simplest case and the template:
  residents fund one thing the city does not do, vote how it is spent, and
  compare it with what neighbouring communes do with their budgets.

The test of a parallel system is not whether it is recognised. It is whether
people choose to use it. Solon shows that choice with numbers: members, money
contributed, services used, measures met, beside the official figures.

## 7. Order of work

One body of related work per PR, fewest PRs (`~/.claude/CLAUDE.md`). Each
phase is useful on its own.

| Phase | Ships | Depends on |
| --- | --- | --- |
| P0 | Every organization on its own pages; `/orgs` directory (both already on `ROADMAP.md`) | nothing |
| P1 | Found a planned place: one form = organization + jurisdiction (`proposed`) + claim (a set of existing areas) + aim + route; the area page lists every planned place that claims it, with support per electorate | P0 |
| P2 | Routes register gains US Art. IV § 3 and Italy Art. 132, with Greater Idaho and Jefferson's county resolutions as sourced examples; a route shows its steps and the place's progress on each | P1 |
| P3 | The charter as data, amended by vote; organizations' budgets voted and paid through OrangeCat | P0 |
| P4 | Mandates and receipts; Loki as executor for software and coordination work | P3 |
| P5 | Results beside the state's; exit and fork | P3 |

## 8. What is not decided

1. **Residence.** Declared only, or declared and confirmed by a second member
   who lives there? Declared is simplest and honest if labelled; confirmation
   invites gatekeeping.
2. **Moderation.** Who removes a group that breaks the terms in §2: the studio
   operator today, Solon's own organization by vote later?
3. **Names.** May a group use the bare name of a real place ("Liguria") as its
   name, or must it qualify it ("Liguria Libera")? Qualified is safer against
   being read as the region's own.
4. **Money across borders.** A fund for a place in Italy held through
   OrangeCat in Switzerland: which rules apply to contributions from Italian
   residents is a question for Causius before the first fund opens.
5. **Seeding.** Should the studio found the first planned places itself as
   examples, or wait for the people who live there? Founding them ourselves
   speaks for people we do not represent; the recommendation is to found
   **profiles of the area with its routes** (data Solon already has) and leave
   the groups to the people.
