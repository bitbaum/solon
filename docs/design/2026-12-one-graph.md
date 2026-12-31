# One hierarchy of places

_Design and findings, 2026-12-31. Built in this change: `config/places/unions.ts`,
`config/places/one-hierarchy.ts`, `lib/places/guards/one-hierarchy.ts`, `lib/government/place-level.ts`,
`lib/__tests__/one-graph.test.ts`. No database change, no page, address or API answer changed._

`docs/design/2026-09-places-and-jurisdictions.md` sets the model: a graph of authorities
(`jurisdictions`), levels per country as content (a pack's `levels`), typed, dated, sourced relations
(`jurisdiction_relations`: `part_of`, `member_of`, `located_in`, …). Its principle 2 is one producer per
fact. Two layers written later, the law and the services, each kept its own copy of who sits inside
whom and its own list of levels. This is what was found, what is now derived, what stays and why, and
what comes next.

## 1. Config and data: what can be asked without waiting

Places keeps two things apart, and this design keeps them apart too:

- **Config**, in the bundle, read synchronously: the packs (levels and their order, currency, the
  rules for a path), the world list, the registries.
- **Data**, in the database, read with `await`: every imported place, its identifiers and its
  relations.

The law tree and the governments are read synchronously in many places (the sitemap, prompts, pure
functions under test). So a fact is derived from config where config holds it, and from the database
only where a page already reads the database. Nothing here adds a database read.

## 2. What stated a hierarchy outside Places

Counted on main at `0ce5e5cd`.

### Services (`src/lib/config/services`)

| Where | What it said | Read by | Now |
|---|---|---|---|
| `government.ts` `level: "country" \| "canton" \| "state" \| "city"`, 8 rows (`governments.ts` 5, `united-states/*` 3) | a closed list of levels, with words the Swiss and US packs already define | one line: `governmentAbout` asked `level !== "country"` | **removed.** The question was "is the reader on a place inside the country, not on the country itself": now `at !== lineOf(at).at(-1)`. The level of a government is the level of its place in its pack (`placeLevelOf`) |
| `government.ts` `within?: string`, 5 rows | the government above | `lineOf`, and through it dealings, language, record, moves | **removed.** Derived from `path`: the nearest government whose place this one's lies in (`aboveOf`) |
| `government.ts` `path` | the place, as the atlas has it | `governmentFor`, the record link | **the one statement.** Level and parent come from it |
| `places/towns.ts` `currency` | what a town's residents pay in | the town page | kept (a town page must not load the whole Places config); a test proves it equals the pack's `currency` |
| `zurich/parse.ts` `OfficeLevel`, `Office.within: string[]`; `lib/government/offices.ts` | who runs an office (city, canton, court, church) and the bodies it sits in, by name | the offices pages and search | kept, listed in `ONE_HIERARCHY_KEPT`. It is the organisation of one authority, not a hierarchy of places: see §6, nested organisations |

Nothing in the services branched on "canton", "state" or "city": the only branch was country or not.
So no wording had to move to content. The hints ("City, canton and Confederation together") are
content already.

How a level is read from a path (`levelAt`, pure): the first segment names the pack (the world entry
of the pack, `worldEntryOfPack`); each further segment goes one level down, along the levels every
parent is divided into. Where a pack offers two such levels under one, or only partial ones, the
answer is null and the database is the one to ask. For the eight governments: nation, canton,
municipality (Zürich, Vaduz), state, and county for San Francisco, which is a city and a county and
has no page in the atlas yet (`atlas: false`).

### Law (`src/lib/config/law/index.ts`, `src/lib/law/places.ts`)

| Where | What it said | Read by | Now |
|---|---|---|---|
| `LawAuthority.members`, 1 row (the European Union, 27 codes) | who is a member of a union | `unionOf`, `levelOf`, `ask/plan.ts`, `ask/places.ts`, `ask/survey.ts` | **removed.** The authority names its union (`union: "european_union"`); members are read from `config/places/unions.ts` through `unionMembers` |
| `LawAuthority.within`, 47 rows (33 Swiss communes, 11 of Liechtenstein, 2 Estonian cities, Vladikavkaz) | the authority whose law also applies | `parentOf`, `partsOf`, `chainOf`, `countryOf`, `levelOf`, the assistant | **kept, with a guard** (below) |
| `LawAuthority.place` | the place, by an identifier | names, the place pages, the join to Places | the statement of which place; already checked by `authority-places.test.ts` |
| `LawAuthority.topLevel`, 1 row and every extra place | a place with no ISO code stands at the top of its tree | `levelOf` | kept: it says what kind of authority this is, for a place whose pack root the database holds. With the union as a jurisdiction (§5) it becomes "the root of its own pack" |
| `places.ts` `PlaceLevel = "union" \| "country" \| "region" \| "commune" \| "shared"` | five levels | the law API (`law_authorities`), `/law/numbers`, `llms.txt` | **kept, as the law's own notion**, now `LAW_TREE_LEVELS` with the reason written on it |
| `numbers.ts` `level: "country" \| "region" \| "commune"` | three of the five, typed again | `/law/numbers` | derived: `Exclude<PlaceLevel, "union" \| "shared">` |
| `countryOf` in `config/law/index.ts` | `bfs_canton` and the key `intercantonal` mean Switzerland | every chain | kept: named here as a second copy of "a canton is part of Switzerland". It goes when a scheme says which pack it belongs to (§5) |

**Why `within` stays for now.** A commune's canton is a `part_of` relation in the database. The 33
Swiss communes are not in any file of the repository (they are imported from the Federal Statistical
Office), so nothing synchronous can say which canton Baar is in. Reading the database would turn
`parentOf` and `chainOf`, which about twenty callers use synchronously, into requests. So the field
stays as the one synchronous statement, listed in `ONE_HIERARCHY_KEPT`, and
`one-graph.test.ts` proves it against the places the repository does hold: for 14 of the 47 (the
communes of Liechtenstein, Tallinn, Narva, Vladikavkaz) the place is part of its parent's place in the
import files. The other 33 are unproven until §5, step 2.

**Why the five law levels stay.** They are not levels of any country. A pack's levels are the country's
own words and differ everywhere; these five are the shapes the law tree has everywhere: a union above
countries, the top of a tree, a part directly under the top, a part under another, and a body no single
place holds. `shared` is law-only: the cantons together (the intercantonal agreements) and the model
texts have no place, and Places has no level for "no place". The words are returned by the law API, so
they are a contract. They are derived from `place`, `within`, `union` and `topLevel`, never typed per
authority.

### Places config itself

`config/places/world.ts` holds `OECD_MEMBERS` (38 codes), used to ask the OECD's tax series of its
members only. It is inside Places, so it has one producer, but it is a second membership beside
`unions.ts`. It moves there with §5, step 1.

## 3. Unions and memberships

Nothing in Places held a union: no `member_of` relation is written by any importer, and no pack has a
level for a union. The membership of the European Union existed once, in the law config.

**Now:** `src/lib/config/places/unions.ts` is the one producer: a union's key, its names, the day
since which the list holds, and its members by ISO 3166-1 code. The law authority says which union it
speaks for and reads the members from there. Anything else that asks "which union is this country
in" asks `unionsOf`.

**Not done: the union as a row in the graph.** It is larger than a file and an importer run:

1. a jurisdiction needs a pack and a level, and no pack has a level above a nation (the world pack's
   root only groups); a level for unions is a config change that puts a new kind of place on
   `/places`, `/compare` and the sitemap, which is a visible change;
2. every relation other than a self-stated one must cite a source whose bytes are kept, and the
   membership list has none recorded yet (the old comment gave the day, not the page);
3. `PLACES_REPO_FILES` imports into production on merge.

So the next step (§5, step 1) is a change with its own review, and `unions.ts` is the content it
will load from.

## 4. The guard

"A rule arrives with its guard" (principle 11). Three parts, so that renaming a field does not get
past it:

1. **A scan of the source** (`lib/places/guards/one-hierarchy.ts`, run by `pnpm run
   check:places-literals` and by `one-graph.test.ts`) over every file of `src` outside Places. It finds
   - a closed list of words (a union of string types, or an `as const` list) of which two or more are
     level keys of the packs: this is what `level: "country" | "canton" | "state" | "city"` was;
   - a `within` that names one thing, in a type or in a row;
   - a list of five or more countries by ISO code, also one written in halves: what `members` was.

   It has no list of its own: level keys come from the packs, countries from `Intl`.
2. **What stays is written down** (`config/places/one-hierarchy.ts`, `ONE_HIERARCHY_KEPT`): five rows,
   each a file, a kind and a reason. A statement with no row fails; a row that no longer finds a
   statement fails too, so the list shrinks.
3. **Checks on the values, not the names** (`one-graph.test.ts`): no government has a field whose
   value is another government's id or a level key of a pack; no law authority names another but by
   `within`, and none holds a list; every government's path is a place of a pack at one of its
   levels; the government above is at a level above its own in the same pack; a union's law is one
   authority whose members are the union's own list; `within` equals what the import files say
   wherever they hold the place.

What it does not catch: a parent expressed as code rather than a value (a function that says "every
key starting with `bfs` is Swiss"). `countryOf` is one, and is named above.

## 5. Next steps, in order

1. **Unions in the graph.** A level for an organisation of states, a jurisdiction for each union and a
   `member_of` relation per member, each dated and sourced, loaded from `unions.ts` through the
   existing importer and repo-files workflow. `OECD_MEMBERS` moves into the same list.
2. **`within` from Places.** Two ways, to be chosen then: the Swiss communes' cantons as a file in the
   repository (so the test above covers all 47), or the law tree read from a cached projection of
   `part_of` where a page already awaits the database. After either, `within` is derived or deleted.
3. **A scheme says its pack.** `bfs_canton` belongs to Switzerland's pack; with that stated in the
   identifier scheme, `countryOf` asks config and names no scheme.
4. **Levels on a government's page.** `placeLevelOf` gives the pack's own name for the level in the
   reader's language; nothing shows it yet.

## 6. Left out on purpose

- **Treaties and global rules as authorities.** A treaty is an authority with members and no area: a
  jurisdiction of origin `founded` by states, with `member_of` from each party and the law side's
  `union` naming it. Its law then applies above its members' own, as the Union's does. Open: a state
  party to a treaty with a reservation is a relation with a qualifier the table does not have.
- **Nested organisations.** A department inside a city administration, a subsidiary inside a company:
  `part_of` between founded jurisdictions (or state ones, for offices), with the same rule of one
  current parent. `Office.within` and `OfficeLevel` in the Zürich directory are this, held as names
  today.
- **A person in many authorities at once.** A resident of a commune, a canton, a country and a union,
  a member of a church and of two associations. Solon stores no residence (principle 9), so this is
  asked on the device: a set of places chosen there, each walked upward.
- **"What applies here", one read function.** Law (`chainOf`), services (`lineOf`) and moves each walk
  upward by their own means. One function over the graph: from a place, follow `part_of` to the root,
  then `member_of` outward, and return every authority met, nearest first; law, dealings and moves
  each filter that list. It needs steps 1 and 2 first.

## 7. Proof that nothing changed

Before any edit, a test wrote down for all 8 governments their line, record, language, dealings,
town, nearest government for a path below, and whose dealings a question is about from each page; for
every law authority its level, parent, chain, parts, country and union, and the whole tree; the first
sitemap; the towns: 4,534 lines. After the change the same test passed against the same file without
rewriting it (sha256 `d558b62e…2851` before and after). The file is not kept: it would change with
every new dealing. What is kept is §4.
