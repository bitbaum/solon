# The world law model: amendment-aware, territory by territory

Status: proposal, 2026-12-02. **No migration in this document has been written or run; each needs G's yes.**
Input: [`feedback-2026-12-02.md`](feedback-2026-12-02.md), verbatim from the Solon user bot. Builds on
[`2026-10-law-as-data.md`](2026-10-law-as-data.md) and [`2026-11-amending-the-law.md`](2026-11-amending-the-law.md).

## 1. Frame

Solon is a **free governance tool**: the laws and every change to them, the statistics that measure them, the people who
propose changes, and a profile for every jurisdiction and entity. A proposal is only worth voting on if it points at the
exact text it would change, so **a proposal links to a law version** (`law_amendments.act_id` today; a version and provision
in the proposal, below). Everything else in this document serves that: the text must be complete, dated by the publisher,
and honest about what is missing.

## 2. Order: one territory finished before the next

| # | Territory | "Finished" means |
|---|---|---|
| 1 | **Liechtenstein** | every law and regulation governing a Liechtensteiner's life, plus the international law that applies to them |
| 2 | **Switzerland**: federal first, then the 26 cantons | the Classified Compilation (SR) with versions; then each cantonal collection |
| 3 | **Liberal lands** (Liberland and similar) | a jurisdiction profile, its own texts where they exist, and an early sign-up |

Each territory carries **completeness, a date range and a visible "what we don't hold yet"** on the coverage map. Nothing
moves to the next row while its checklist has an open item.

### 2.1 Liechtenstein, the ordered checklist

Official sources: **gesetze.li / LILEX** (consolidated law, `LGBl` issues, dated versions at
`/konso/pdf/<id>?version=N` and `/konso/<id>?version=N`). Lilex **does** publish dated versions (the Constitution has about
41) and prints each one's in-force date; any earlier claim here that it does not was wrong and is corrected. EEA law enters
LI law through Joint Committee decisions published as LGBl notices; the acts they incorporate are on **EUR-Lex** (CELEX);
UN and other treaties are published in LGBl with the UN Treaty Collection as the second source.

Order matters: each step makes the next one correct. The eleven gaps from the feedback:

1. **Versions** (gap 1): read every dated Lilex version, not one per act. `legal_act_versions` already holds many per act.
2. **Publisher dates** (2, 3): `in_force_from` is the printed in-force date, `date_basis = 'publisher'`; never the retrieval date. LGBl 2026/333 → 2026-07-01. The retrieval day goes in `recorded_at`.
3. **Links** (9): `publisherUrl` = `/konso/<id>?version=N`, per version.
4. **Kinds** (10): reclassify ABGB, PGR, Sachenrecht as codes; EEA notices as `eea_notice`, not `treaty`.
5. **Parent places** (5): LI `part_of` the EEA; the EEA's acquis applies (section 3).
6. **EEA text** (4): for each of the 1,306 Joint Committee notices, link the incorporated EU act (CELEX) and LI's adaptations; a notice with no linked text shows "text not held".
7. **Swiss law applying in LI** (6): the customs, currency and VAT treaties (lists in 170.551.631 and 170.551.95) → `applies_also_from` CH, per act.
8. **Repeal history** (7): import repealed acts and past versions; the `repealed` entry then appears in `law_changes`.
9. **Re-run the sync** (8): the newest LI change is 2026-11-08; schedule it weekly.
10. **Treaties** (11): check Convention 108, Aarhus, Lugano; add each as a treaty act with its LI accession date, or record "not party" as a fact.
11. **Cover check**: reconcile the register count (3,412) against Lilex's systematic register; publish the difference as the "not held" list.

## 3. What exists, what is added, what migrates

**Exists** (`src/lib/db/law-schema.ts`, `places-schema.ts`): `legal_acts` (one row per act, `authority`, `kind`, `in_force`,
`status_stated`, `jurisdiction_id`), `legal_act_identifiers` (scheme, value: the stable aliases), `legal_act_names`,
`legal_act_versions` (`lang`, `in_force_from`, `in_force_to`, `date_basis` ∈ publisher | retrieved, `status`),
`legal_provisions` (`path` like `art_40_a`, heading, text, `ord`), `text_translations`; `jurisdictions` with
`jurisdiction_relations` (`part_of`, one current parent); `statistic_records`; `law_amendments` and revisions;
`proposals`, `proposal_evidence`. `appliesAlsoFrom` is **derived** from the config tree (`chainOf`), not stored, which is why
EU/EEA law does not show in LI.

**Stable ID.** `legal_acts.id` is the one stable law ID; every identifier (SR number, LR number, CELEX, `ukpga/2018/12`,
`bgb`) is an alias row. A repeal or renumbering never changes the id.

**Proposed additions** (all additive; none written):

| Change | Why | Migration |
|---|---|---|
| `legal_provisions.valid_from`, `valid_to` (date, null = unknown) | per-article effective dates (refund-case 6, 7): OR 67 before/after 2020 | add two nullable columns; backfill from the version |
| `legal_provision_aliases(provision_id, citation)` | "Art. 40a OR" → `art_40_a`; SchlT ZGB Art. 49 → `disp_u1/art_49` | new table, unique `(act_id, citation)` |
| `legal_act_changes(act_id, kind amended / repealed / new / renumbered, effective_on, version_id, source_id, date_basis)` | repeal and amendment history as rows, not inferred; `law_changes` reads it | new table; backfill `new` and `amended` from versions |
| `legal_act_links(from_act, to_act, kind incorporates / adapts / implements / amends)` | EEA notice → EU act; treaty → Swiss act; LI adaptation | new table |
| `jurisdiction_applicability(jurisdiction_id, source_jurisdiction_id, basis treaty / eea / federal, valid_from, valid_to, act_id?)` | **stored** "applies also from" with its legal basis and dates; replaces `chainOf` for display | new table |
| `proposals.law_version_id`, `proposals.provision_path` (nullable) | a proposal links to the exact law version | add columns; no backfill |
| `statistic_records.law_act_id` (nullable) plus `statistic_law_links(record_key, act_id, effect_from)` | statistics on the same timeline as their laws | new table |
| `coverage_gaps(id, jurisdiction_id, subject, reported_by, status, source_note)` | user-side gap reports as tracked items | new table |
| `coverage_territories(jurisdiction_id, completeness, from_date, to_date, not_held jsonb)` | the map's per-territory numbers and "what we don't hold yet" | new table; computed nightly, not typed |

**Migrates**: existing LI versions (`date_basis = 'retrieved'`) are re-read from Lilex and replaced by dated versions; the old
rows are kept, marked superseded, so no permalink dies.

## 4. Amendment-aware reading

One stable law ID → many versions, each with `valid_from`/`valid_to` → a change history → a **timeline** on the act page.
"In force on 2020-01-01" is a query on `valid_from <= d < valid_to`, per provision where it has its own dates, else per
version. A date before the first held version says "not held for that date", never "no such provision".

```
OR · Art. 67                                    [ Compare ] [ Cite ]
 2000 ───────●━━━━━━━━━━━━━━━●━━━━━━━━━━━━━━━●━━━━━━▶ today
           2001-01-01     2020-01-01       2023-07-01
 ▲ you are reading: version in force on 2020-01-01      ◀ prev | next ▶
 ┌───────────────────────────────────────────────────────────────┐
 │ Art. 67 (valid 2020-01-01 → 2023-06-30)       Changed by: …    │
 │ 1  Der Anspruch aus ungerechtfertigter Bereicherung …           │
 └───────────────────────────────────────────────────────────────┘
 Statistics on this timeline:  ○ filings per year  (2019 → 2021)
```

## 5. Sources: official feeds only

| Territory | Feed | Notes |
|---|---|---|
| LI | gesetze.li / LILEX | dated versions, LGBl |
| CH federal | Fedlex SPARQL / LOD | one entry per act, versions by consolidation |
| UK | legislation.gov.uk API | OGL v3, attribution notice |
| DE | Gesetze im Internet XML + `gii-toc.xml` | no copyright (§ 5 UrhG) |
| EU / EEA | EUR-Lex / ELDS (CELEX) | Decision 2011/833/EU reuse |

**Never ingest Legal Data Hunter**: its terms forbid it. **AGPL collectors** (`github.com/worldwidelaw/legal-sources`) may be
studied or run for comparison. Solon's own readers are written from the official feeds above, not copied from them. If
Solon ever **ran a modified AGPL collector as a network-served service**, AGPL §13 would require offering its source to
every user: Solon would publish that modified source in its public repository and link it from `/credits`. The
default is not to serve any AGPL code, only to run it offline for cross-checks, which triggers no obligation.

## 6. Statistics, Ask, and outside apps

**Statistics on the timeline.** A statistic that measures a law carries a link to the act, and the act's timeline shows the
series with the law's effective dates marked, so "before and after" is one picture, not two pages.

**Ask.** Every answer cites and links the official text (the act version in force on the asked date); when the question is
outside what Solon holds it says so in plain words and names the gap, from `coverage_territories.not_held`. Weak title-only
search (refund-case 5) is fixed by searching aliases and citations first.

**Outside apps** (Causius cites laws in its matters; **to design with Developer Causius**). Stable permalinks per law,
version and provision:

```
/law/<jurisdiction>/<lawId>                 current
/law/<jurisdiction>/<lawId>@<version>       a dated version
/law/<jurisdiction>/<lawId>@<version>#art-N  a provision
```

plus a small **read-only JSON cite/lookup API**: `GET /api/v1/law/cite?ref=Art.%2040a%20OR&on=2020-01-01` →
`{ actId, version, provision, officialUrl, validFrom, validTo, coverage: "held" | "partial" | "not_held" }`.
**Built (2026-12-07)** for Swiss federal and Liechtenstein law: `GET /api/v1/law/cite` and `POST /api/v1/law/cite/batch`
(`src/lib/law/cite/`). It reads `OR 31`, `Art. 31a Abs. 2 OR`, `SR 220 Art. 31`, `LR 216.0 Art. 1` and `§ 1 ABGB` through
a reviewed alias table (`aliases.ts`); an abbreviation both jurisdictions use answers `partial` with candidates; a day
no held version covers answers `not_held`, never the newer text. Each answer carries the article's `contentHash` (also
the ETag) and curated deadlines, each quoting the held German text literally (`deadlines.ts`; what was verified and
what was skipped: `docs/design/cite-deadlines.md`; re-checked by `scripts/verify-cite-deadlines.ts`). The permalinks
above are not built; the cite answers with today's `/law/<id>?at=<anchor>`. User-side
coverage-gap reports (from a user bot) are filed as `coverage_gaps` rows, tracked to done and listed publicly.

## 7. Next lane: bugs and the refund-case backlog

From the feedback, not part of the model: Ireland (Statute of Limitations 1957 ss.11, 72; consumer law), US/California
(Civ. Code §1750 ff.; B&P §17600 ff.; CCP §§337–338), Directive 2019/770, Rome I, Brussels Ia as text; REST
`/api/v1/law/acts` paging; 192 LI acts missing from the sitemap; act `7730161e` (LI–EU Notenaustausch) number and title;
Steuergesetz stray headings after Art. 160. The 503 busy page, the count mismatch and the stalled Ask were fixed in PR D.
