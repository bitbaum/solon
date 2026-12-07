# Curated deadlines in the cite (`/api/v1/law/cite`)

The cite answers each article with the periods it sets, written down by hand in
`src/lib/law/cite/deadlines.ts` for Causius. The law's words stay the authority: every
row quotes the German text Solon holds, literally, and is re-checked by
`pnpm tsx scripts/verify-cite-deadlines.ts`, which reads the quote from
`/api/v1/law/provisions` and from the Fedlex page the text was read from. The unit test
(`src/lib/law/cite/__tests__/deadlines.test.ts`) checks the table's shape, not the law.

A row is only added after its quote is verified against the held text **and** the
publisher's page. Anything that could not be verified is listed below with the reason,
not added.

## How a deadline is computed

| field | meaning |
|---|---|
| `period` | ISO 8601: `P10D`, `P30D`, `P1M`, `P1Y` |
| `startRule: day_after` | the trigger day is not counted (ZPO 142 Abs. 1, OR 77 Abs. 1 Ziff. 1, OR 132 Abs. 1); months and years end on the day bearing the trigger's number |
| `weekendRule: next_working_day` | a last day on a Saturday, Sunday or public holiday moves to the next working day (ZPO 142 Abs. 3, OR 78, SR 173.110.3) |
| `weekendRule: none` | the end is a fixed date (the end of the month a notice of termination runs to) |
| `courtHolidays` | whether the ZPO 145 court holidays stop the period |
| `computationRef` | the rules, each with its own verified quotes in `COMPUTATION_RULES`: `ZPO 142-145`, `SchKG 31, 56` (plus SchKG 63), `OR 77-78`, `OR 77-78, 132` |

`quoteFound` in an answer says whether the quote is still in the text returned: `false`
means the words changed since the row was written and it needs review; `null` means the
text returned is not German (lang fallback the other way round).

## Curated (verified 2026-12-07)

Held versions: SchKG of 2026-01-01, ZPO of 2026-07-01, OR of 2026-10-01 (Fedlex
consolidations). 30 deadlines and 15 rule quotes, 45 of 45 verified by the script against
the API and the Fedlex page.

| id | provision | period | court holidays |
|---|---|---|---|
| ch-schkg-74-1-rechtsvorschlag | SchKG 74 Abs. 1 | P10D | no (Betreibungsferien: SchKG 56, 63) |
| ch-schkg-17-2-beschwerde | SchKG 17 Abs. 2 | P10D | no (ZPO 145 Abs. 4; SchKG 63) |
| ch-zpo-311-1-berufung | ZPO 311 Abs. 1 | P30D | yes |
| ch-zpo-314-1-berufung-summarisch | ZPO 314 Abs. 1 | P10D | no (summary, ZPO 145 Abs. 2 lit. b) |
| ch-zpo-321-1-beschwerde | ZPO 321 Abs. 1 | P30D | yes |
| ch-zpo-321-2-beschwerde-summarisch | ZPO 321 Abs. 2 | P10D | no (summary) |
| ch-zpo-321-2-beschwerde-verfuegung | ZPO 321 Abs. 2 | P10D | yes (procedural rulings outside summary proceedings) |
| ch-or-273-1-anfechtung-kuendigung | OR 273 Abs. 1 | P30D | no |
| ch-or-273-2a-erstreckung | OR 273 Abs. 2 lit. a | P30D | no |
| ch-or-271a-1e-sperrfrist | OR 271a Abs. 1 lit. e | P3Y | no (a protection period) |
| ch-or-336b-2-klage-entschaedigung | OR 336b Abs. 2 | P180D | no |
| ch-or-335c-1-kuendigungsfrist-1 / -2 / -3 | OR 335c Abs. 1 | P1M / P2M / P3M | no; `weekendRule: none` |
| ch-or-210-1-gewaehrleistung | OR 210 Abs. 1 | P2Y | no |
| ch-or-210-2-gewaehrleistung-werk | OR 210 Abs. 2 | P5Y | no |
| ch-or-210-3-kulturgueter-entdeckung / -absolut | OR 210 Abs. 3 | P1Y / P30Y | no |
| ch-or-201-4-maengelruege-werk / -verdeckt | OR 201 Abs. 4 | P60D / P60D | no |
| ch-or-31-1-anfechtung-willensmangel | OR 31 Abs. 1 | P1Y | no |
| ch-or-60-1-relativ / -absolut | OR 60 Abs. 1 | P3Y / P10Y | no |
| ch-or-60-1bis-absolut-koerperverletzung | OR 60 Abs. 1bis | P20Y | no |
| ch-or-67-1-relativ / -absolut | OR 67 Abs. 1 | P3Y / P10Y | no |
| ch-or-127-verjaehrung | OR 127 | P10Y | no |
| ch-or-128-verjaehrung | OR 128 | P5Y | no |
| ch-or-128a-relativ / -absolut | OR 128a | P3Y / P20Y | no |

ZPO 142–145, SchKG 31, 56, 63, OR 77, 78 and 132 are computation rules, not deadlines:
they are in `COMPUTATION_RULES`, each with verified quotes, and named by `computationRef`.

## Skipped, with the reason

| provision | reason |
|---|---|
| OR 201 Abs. 1, 3 (notice of defects, "sofort") | no fixed length: "sofort" cannot be an ISO 8601 period |
| OR 336b Abs. 1 (objection to an abusive dismissal) | runs to the end of the notice period, which differs per case: no fixed length |
| OR 273 Abs. 2 lit. b, Abs. 3 (extension of a fixed-term lease, second extension: 60 days *before* the end) | counted back from an end date; `startRule` cannot express a backward period without a misleading row |
| OR 130, 132, 134–136, 138, 142 | no period of their own: start, computation, suspension, interruption and the court's own motion. 130 and 132 are named in notes and `COMPUTATION_RULES` |
| OR 137 Abs. 2, 139, 141 Abs. 1 (new period after acknowledgment by deed or judgment, the additional period after a rejection for incompetence, the 10-year limit on a waiver) | not verified in this pass: their held text was not read and cross-checked against Fedlex; add them after running the script |
| OR 271a Abs. 1 lit. a–d, f | no period (only lit. e sets one) |
| Liechtenstein deadlines (ZPO, EO, PGR) | not in this pass; the LI register holds the text (LR 271.0, 281.0, 216.0) and rows can be added the same way |
