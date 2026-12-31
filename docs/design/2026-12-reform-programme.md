# The reform programme

2026-12-31. Builds on [amending the law](2026-11-amending-the-law.md) and
[law as model](2026-12-law-as-model.md). What existed before it is listed in
[what exists](../research/2026-12-reform-what-exists.md); what is known about
reform by transplant and by template, with the limits of that reading, is in
[what is known](../research/2026-12-reform-what-is-known.md).

## Purpose

Make it easy for anybody to propose a change to the rules they live under. A
person says an aim for a place in one sentence and ends up with one page, a
programme, that holds several drafts: changes to acts the place has, laws of
other places adapted to it, laws started from a template, and laws written
from nothing. Each draft is checked, and people can support the whole as one,
make a variant of it, share it and carry it along the place's official route.

Nothing here is law, and no page says it is. A count says what it counts. No
draft and no programme is ranked, and no sentence says one thing happened
because of another.

## The model

One new table, `law_programme_revisions`, insert-only like the amendment
tables (migration `0049`, with the same trigger that refuses update and
delete). A row is one immutable revision of one programme:

| column | meaning |
|---|---|
| `programme_id`, `revision` | the stable id and the revision's number, unique together |
| `authority` | the place the programme is for; never changes |
| `title`, `aim` | the words; the aim is the page's headline |
| `items` | the ordered drafts: `{ amendment, revision, contentHash, note? }` |
| `content_hash` | sha256 of the canonical JSON of authority, title, aim and items |
| `author`, `proof`, `signature` | as on an amendment revision |
| `forked_from_revision_id` | on revision 1 of a variant: the revision it started from |
| `recorded_at` | when it was filed |

An item is an amendment revision. A change to an act of the place is an
amendment; a draft made from another place's act, from a template or from
nothing is an amendment with its `law_adoptions` row. The programme pins each
to one revision by that revision's own content hash, so the programme's hash
covers the exact words of every draft. Nothing else about a programme is
stored: where it stands, what is open in a draft and what the checks say are
derived on every read.

Filing, revising and forking a programme are entries in the existing hash
chain (`programme_filed`, `programme_revised`, `programme_forked`), which
anyone can read and recount at `/api/v1/law/amendments/log`. A programme's
author files its next revision; anybody else makes a variant, which is a new
programme that names the revision it started from.

A draft's own author may file a newer revision of the draft. The programme
goes on holding the revision it pinned until its author takes the newer one,
which is a new revision of the programme. The pages that save a draft's
revision do that for the author's own programmes in the same step.

## Support as one

**What the frame assumed and what holds.** The frame was: write a support row
on each item revision in one act, and derive "people who support all of it"
from those rows. The rows cannot be intersected. A supporter's name on an
amendment is a pseudonym made for that amendment alone
(`src/lib/law/amend/pseudonym.ts`), so the same person has a different name on
every draft and the public rows do not say that two names are one person. That
is deliberate, and it is not weakened here.

**What is built, with no further table.** Supporting a programme revision:

1. writes an ordinary support row on each item revision the person does not
   support yet, under their own name on that draft;
2. appends one chain entry, `programme_supported`, whose payload lists the
   person's name on each item.

The entry is the person's own statement that these names are theirs. The count
"people who support all of it" is the number of people whose latest such entry
for the revision names every item, and whose latest row on each of those item
revisions is still a support. It is derived from the rows as they are now:
withdrawing support from one draft takes the person out of the count without
anything being rewritten. Withdrawing from all writes a withdrawal row on each
draft and one `programme_withdrawn` entry.

**What the count does not say.** A person who supports every draft one by one,
without the one act, is counted on each draft and not in "all of it": nothing
public links their names. The page says so beside the button. Each draft's own
count is shown next to it and counts everybody who supports that draft.

**Signing.** An account signs nothing, as elsewhere. A key signs the programme
message (first line `Law reform programme`, then the act, the programme id,
the revision and its content hash, which covers every item's hash) and, for
each item, the amendment engine's own message for that draft
(`itemSignatures`). So each support row can be recounted exactly as a single
support can, and the programme entry binds the signer to the list they saw. A
signed support without a signature for every draft is refused.

**The other ways considered.** Linking names by a stable identifier would undo
the pseudonyms for everyone. A support table for programmes would be a second
table and would let "supports the programme" drift from "supports its
drafts". The chain entry does neither.

## Templates are acts

A law from a template and a law from nothing use no new mechanism. One
authority in the configuration is marked `models: true`: it publishes model
texts, not law. Its acts are written into the law tables like any
publisher's (`src/lib/law/models/sync.ts`), never in force, and no draft can
target that authority as the place it is for. A draft made from one of its acts
is a law-as-model draft.

- **A template** is a text, choices marked in the text, and a commentary beside
  each provision (`src/lib/config/law/models/`). A mark is
  `[[label: option | option]]` or `[[label]]`. Choices are read from the text
  on every read by a pure function (`choices.ts`), as misfits are; a choice is
  resolved by an ordinary replace of the provision's words; the marks left are
  counted. The commentary keeps why a place might want a rule apart from what
  to check when enacting it. It is content beside the template, shown beside
  the provision, and never enters a draft.
- **The empty act** has no provisions. "Write a new law" is a draft made from
  it in which every provision is an insertion.

Every page of a template says who wrote it, who paid for it and who has read
it since, and that it is law nowhere. One template is shipped, "Trial permits
for new services": ten articles, ten choices. It was written for this site
with an AI model, copies no published model law, was paid for by nobody, and
has not been read by a lawyer; its pages say each of these. It makes no claim
about any place. A new template is a file and a line in a list.

The texts are written into the law tables when the server starts in
production and by the hourly call that also writes the statistics records, so
a template merged is on the site with the deploy that carries it.

## Checks are content

A check is a pure function over the drafts and over content recorded with its
source (`src/lib/law/checks/checks.ts`). It has three outcomes: **passed**,
**open** (it says what to look at) and **not checked** (there was nothing to
check with). "Not checked" is never shown as "passed". No check says whether a
draft is lawful or wise.

| check | reads | cannot see |
|---|---|---|
| References | every change's target exists with the hash it was written against; every article the draft's own words name by number (`Art. 12`, `§ 12`, `статья 12`, `ст. 12`) exists in the act as the draft leaves it | a reference in other words; an article of another act is compared with this act, and the finding says so |
| Who applies it | the bodies a draft names, against the bodies recorded for the place (`vocabulary.ts`); a whole text that still names a body of the place it came from, or names none of the place it is for | whether the body can do what is asked; a draft in a language with no recorded names is not checked |
| Who outside can undo it | a list per authority of outside dependencies, each with its source (`OUTSIDE_DEPENDENCIES`) | anything nobody has read yet; most places have no list and read "not checked" |
| Capacity | words that show a draft asks for staff, public money, courts or electricity, beside the place's own held figure where one measures it | whether the figure is enough; courts and electricity have no held figure and read "not checked" |
| What stands in the way | for a place more than one authority holds to be its own: a standing list with sources (`STANDING_OBSTACLES`) | the list is not complete; what taking part may cost is shown before the official route |

Content is recorded for one place, South Ossetia, and only from what this
repository already held and cited: the two aid lines and the revenue total of
its law on the execution of the 2023 State Budget
(`src/lib/config/budgets/documents/south-ossetia.ts`; a test holds the figures
in the check to that document), the article of Georgia's constitution already
quoted in `contested.ts`, and the recorded fact that neither site publishing
its law states which acts are in force. A new place's content is new rows in
`src/lib/config/law/reform.ts`.

## Surfaces

- `/law/programmes/new?for=<authority>`: the aim, one sentence, one action.
  Reached from a place's law page and from `/change`.
- `/law/programmes/<id>`: the aim as headline, one sentence of standing, the
  drafts as one list (kind, title, standing, own support), the checks as one
  list, the place's official route (with what taking part may cost first,
  where that is recorded), support for all of it, a variant, share.
- `/law/programmes/<id>/suggest`: suggested drafts for the programme's aim
  (below); the same list stands under the aim on `/law/programmes/new`.
- `/law/programmes/<id>/add`: four ways as one list. Each ends in the ordinary
  page that starts such a draft, with `?programme=` in the address so the
  context survives signing in; the draft is put into the programme when it is
  filed.
- A draft made from a template or from nothing is written on its own page: the
  open choices one at a time with the template's note beside each, then the
  text, every article editable. Nothing is decided for the person.

## API

`/api/v1/law/programmes` mirrors the amendment API: the same actor resolution
(a signed key, or the signed-in account on a request from this site's own
pages), the same hourly limit, the same refusals.

| | |
|---|---|
| `GET /programmes?authority=` | the programmes for a place, newest first |
| `POST /programmes` | file revision 1, or a variant with `forkOf` |
| `GET /programmes/<id>` | every revision, and the support behind the latest |
| `POST /programmes/<id>/revisions` | the author's next revision |
| `POST /programmes/<id>/items` | add a draft, or move one to its latest revision |
| `POST /programmes/<id>/support` | support all of it, or stop |
| `GET /programmes/<id>/checks` | the checks, derived now |

## Suggestions from the aim

On `/law/programmes/new` and on `/law/programmes/<id>/suggest` a person can ask
for suggested drafts from the aim sentence. It is the one part of the programme
an AI model writes, so it is built around what the research found to go wrong
(what is known, section F and implication 14): invented citations, weak
amending of existing text, undisclosed authorship.

**The pipeline** (`src/lib/law/reform/`). `suggest.ts` holds the three prompts
and what is believed of each reply, `guard.ts` what a sentence may say,
`run.ts` the run with the model and the reading of the law handed in, and
`sources.ts` the reading. The route is `POST /api/law/suggest`, an event stream
like a wish.

1. **Words.** The model is asked for the few words the rules would use, in
   the language the place's law is held in (read from the held versions), plus
   English words for the subject, plus words for the subject in up to three
   other languages that other places' law is held in (also read from the held
   versions; no language is named in code). This is how an aim in one language
   finds law in another, the same way the wish page and the law assistant do
   it. Law elsewhere is searched once for each set of words and the results
   take turns, so the words of one language do not bury a law written in
   another. If no usable words come back, the aim's own words are searched.
2. **Reading.** The existing search (`searchProvisions`) finds provisions of
   the place's acts, provisions of other places' acts (one for each act, never
   a template), and the templates and the empty act held as acts. No model is
   involved.
3. **Choosing.** The model sees those passages, each under a handle (`P1`,
   `E1`, `T1`), and answers by handle with one sentence of why. It may also
   outline a new law: a title and headings, no words of law.
4. **Wording.** For each provision chosen, the provision is read whole in the
   language a change to its act is written in, and the model is asked to
   reword it. The redline shown is the amendment engine's own.

**What the code guarantees, whatever the model says.**

- Every act id, provision path, present text and base hash in a suggestion is
  read from the held law by code. The reply's own ids are never read.
- A handle that stands for nothing shown is dropped. So is a provision the
  search found that is not held whole in the language of the change.
- A sentence (a why, a title, a heading) is refused when it carries a number,
  the name of a place, a word with two capitals in it or a quotation that the
  text it is about, the aim and the place's name do not carry. A wording is
  refused when it points at an article, an act or a year the provision does
  not carry, or names such a place or short form; it may set a new figure,
  which is the proposal. A wording that is the same words, or far from the
  provision's length, is no wording.
- The page says how many things were left out, and says plainly when nothing
  in the place's law matched; then no change to its law is suggested.
- A reply that cannot be read, or no reply, is a failure the page says, with
  the other ways to a draft. It is never shown as "nothing fits".
- Nothing is written. The run has no database handle to write with, the route
  keeps no answer, and the list lives in the reader's tab. "Use this" hands a
  suggestion to the ordinary page for its kind in that tab: the change form
  with the wording filled in, the adopt page for an act or a template, the
  new-law page with the title and with the headings as articles without
  words. Each of those marks what an AI suggested, and the person files there
  as they would have. Looking needs no account; using one needs sign-in.
- It runs on the free models with the wish's limit, and the reader's own
  stronger model is offered through the same model button as every chat.

**What still depends on the model, and what the code cannot see.**

- Whether a chosen provision really stands in the way of the aim, whether the
  one sentence describes it rightly, and whether a wording is good law. The
  guard checks what a sentence names, not what it means.
- A law named in plain lowercase words with no number and no place in it, and
  a number written as a word, pass the guard.
- Relevance of the search: a provision that uses none of the words found is
  not read, and law of other places is found only where it shares the words
  in the place's language, in English, or in one of the three most-held
  other languages.
- A provision longer than 4,000 characters is suggested without a wording.

The page says each suggestion was written by an AI, may be wrong and is not
legal advice; the programme's checks run on whatever is filed.

## Not built

- **Bodies and members with hand-over.** Who sits in the body a route ends at,
  and handing a programme to them.
- **Fields and claims.** A structured statement of what a draft is expected to
  do, with what would show it did not.
- **A group's charter.** Rules a group writes for itself and runs.
- A programme cannot yet take a draft that somebody else's programme for
  another place holds, and a draft's place cannot change.
