# A law as a model for another place

2026-12-31. The design behind `ROADMAP.md` → "Law you can act on" → `{#law-as-model}`.
The purpose is the one the amendment engine already has: make it easy for anybody to
propose a change to the rules they live under. Often the change a person wants already
exists, as the law of another place. This file says how a person takes that law, word
for word, proposes it for their own place, and adapts it there.

The code is `src/lib/law/adopt/`, the one table is `law_adoptions` in
`src/lib/db/amendments-schema.ts`, the surfaces are `/law/<act>/adopt` and
`/law/adoptions/<id>`, and the API is `/api/v1/law/adoptions`.

## 1. The model: an amendment, and one row

A **draft made from a model** is an amendment whose act is the model act, plus one
row that says for which authority it is proposed.

- Revision 1 may carry **no changes at all**: it is the model's text as published.
- Each adaptation is one of the engine's three operations (replace, insert, repeal)
  on one provision, pinned to the hash of the publisher's text.
- Revisions are immutable, only the author makes the next one, anybody else makes a
  variant (a fork that keeps its lineage), and support binds to one revision.

So there is no second engine. Hashing, signatures, pseudonyms, the redline, the
standing of a draft when the model's text moves, the rate limit and the hash-chained
log are the amendment engine's, unchanged (`docs/design/2026-11-amending-the-law.md`).

```
law_adoptions
  amendment_id     uuid  primary key, references law_amendments
  for_authority    text  the authority the draft is proposed for
  replaces_act_id  uuid  null, or the target's own act the draft would take the place of
  recorded_at      timestamptz
```

The table is insert-only: the trigger the other amendment tables use refuses every
update and delete, and the primary key refuses a second row. A draft has one target
for as long as it exists. A person who wants the same text for another place makes
another draft.

Nothing else is stored. In particular no table or column anywhere holds a misfit, a
suggestion, a count or a status.

### What is refused

`checkTarget` in `src/lib/law/amend/store.ts`: the target must be an authority of the
configuration, it may not be the model's own authority (that is an ordinary
amendment), and an act the draft would replace must belong to the target.

### What an ordinary amendment list shows

`listAmendments` leaves drafts out unless they are asked for (`drafts: true`, a
target authority, or a list of ids, which is how a person's own proposals are read).
A proposed change to a place's own law and a draft that borrows that law for another
place are different things to that place's readers, and are never counted together.
The address `/law/amendments/<id>` of a draft leads to `/law/adoptions/<id>`.

## 2. How the target is bound to what a supporter signs

A supporter signs `amendmentMessage`: the amendment's id, the revision number and the
revision's content hash. The target is bound three ways, and the first is the one a
stranger can check alone.

1. **In the hash.** For a draft, the hashed content carries
   `adoptedFor: { authority, replaces }` (`RevisionContent` in
   `src/lib/law/amend/hash.ts`). The same words proposed for another place have another
   hash, so a signature over one cannot be shown as support for the other. An ordinary
   amendment has no such field, and canonical JSON leaves an absent field out, so every
   hash made before this change is still the hash of its content.
2. **In the chain.** The `filed` (or `forked`) event's payload carries the same
   `adoptedFor` beside the content hash, so the log anybody can verify says where each
   draft was proposed, from its first event.
3. **In the row.** A revision reads the target from the row and never from the
   request, and the row cannot change.

`src/lib/law/adopt/__tests__/store.integration.test.ts` signs a support over the hash
for another place and expects a refusal.

## 3. Misfits are read, never stored

A model law names things that are the model's own: its head of state, its parliament,
its courts, its currency, its place names. `findMisfits`
(`src/lib/law/adopt/misfits.ts`) is a pure function:

```
provisions of the draft as it now reads
+ the model authority's vocabulary, in the draft's language
+ the target authority's vocabulary (or none)
→ the provisions that still name something of the model's, each with what it names,
  where in the text, and what the target calls its own thing of the same idea
```

- A vocabulary is content: `src/lib/config/law/vocabulary.ts`, one entry per
  authority, each with the text it was read from. A term has a kind (office,
  institution, place, currency, act), the forms it takes per language, and optionally
  a `concept` that links it to another authority's term for the same idea.
- Place names are not typed there. They come from Places: the authority's own name and
  the names of its parts, in the draft's language (`src/lib/law/adopt/vocabulary.ts`).
- Because the function reads the draft as it now is, replacing the words or removing
  the provision makes the misfit go away, and keeping it leaves it counted. There is
  nothing to keep in step.
- **No vocabulary is not "no misfits".** When nothing is recorded for the model in
  the draft's language the answer is `{ checked: false }`, and the pages say the text
  was not checked for that place. When only place names are known, the pages say so.
  When nothing is recorded for the target, every name of the model's is shown, with no
  claim about what the target has.
- It finds names, not meaning. A provision that fits the target in every word and not
  at all in substance is not found. The pages call these "things the model's place has
  and the other may not", never errors.

### The optional suggestion

For one misfit a person may ask for a wording (`POST /api/v1/law/adoptions/suggest`).
It goes through the door every assistant call uses, on free models only, with its own
rate-limit bucket. The answer is shown beside the person's text, marked as suggested
by an AI model, with the names it still carries; it enters the draft only when the
person takes it, and is saved only when they save the revision. Nothing about the
request is stored. Without a model the button says none could be made and everything
else works.

## 4. The surfaces

One action on an act's page leads to a place picker; the place resolves to the
nearest authority that makes law there, and the page says so when that is not the
place picked. The start screen says in one sentence what is being taken and how many
provisions name things of the model's; signing in keeps the address. The draft page
is one sentence of standing ("N changes from the model. M names still open."), then
the names the draft still carries, each decided once (below), then the redline
against the model, what
it would stand beside in the target's law, the target's official route, and support.
For a place more than one side claims, the page shows, before the route, what taking
part may cost a person there, from the same sourced content the place's own page uses
(`servingFor`). Lists of drafts are on the model act and on the target's law page.

Solon never says a draft is law. Counts say what they count. No draft is ranked or
called better than another.

### Decide once per name

A constitution names its parliament in dozens of provisions; asking about each
provision in turn is not easy. The author's main way is the list of names: one name,
what the target has for it (from its vocabulary, or "nothing is recorded"), and three
choices for every provision that carries it: other words everywhere (the target's own
word is offered where it has one in the draft's language, and the person may write
another), remove these provisions, or keep the name. The count is shown before
anything is applied.

`src/lib/law/adopt/terms.ts` is the pure part. `replaceTerm` gives the new text of
every provision that carries the name; `changesFrom` turns the decisions into the
next revision's changes, **one per provision** however many names were replaced in
it, because each replacement is made in the text as it reads after the one before.
Nothing is saved until the person saves: every changed provision is shown as a redline
against the model, can be edited by hand and can be put back.

Only the words are replaced. An ending or the rest of a compound stays as written
(`Landtages` becomes the new word with `es`), and no article or adjective around the
word is touched, because whether the sentence still agrees is not something this can
know. Every provision where the name stood in another form than the plain one says
"check the wording" and names the form. The provisions one at a time are still there
as the second way.

### The reader's language

A draft is written in the model's language, and what people support is that text. A
reader in another language is told which language the draft is in, and can ask for
its changes in their own. This uses the law's own translation path and nothing else
(`src/lib/law/translate.ts`, the `text_translations` cache keyed by the hash of the
words, free models only, the `translate` rate limit, the pause after a refusal, no
request without a person's tap, nothing for a crawler). No table or column was added.

- A provision the draft leaves as the model has it has the model's hash: it is
  translated wherever the model act's own page was, and the draft links there.
- A provision the draft rewrites has new words. `POST
  /api/v1/law/adoptions/<id>/translate` reads those words on the server and
  translates the ones not yet held, 24 passages a request; each is then held for every
  reader. They are shown under the redline, marked as a machine translation, with the
  original above and one tap back to the original alone.

What is missing: translations exist only for pages a reader has asked for, so a model
act nobody has opened in a language is not yet held in it; and the names list and the
author's editing are in the draft's language only.

## 5. A new model law or a new target is content only

No authority, act or place is named in the code of this feature.

| To do this | Add this |
| --- | --- |
| Use any held act as a model | Nothing. The action is on every act whose text is held. |
| Propose for any place | Nothing, if the place resolves to an authority in `LAW_AUTHORITIES`. |
| Have a model's text checked for misfits | A vocabulary entry for the model's authority, in the language of its text. |
| Say what the target calls its own | A vocabulary entry for the target, with `concept` on the terms that correspond. |
| Show the target's official route | A route in `src/lib/config/law/routes.ts`, with its source. |
| Show what taking part may cost | The place's entry in `src/lib/config/places/serving.ts`. |

### The worked example

Liechtenstein's constitution (LR 101, 125 provisions, in German as gesetze.li
publishes it) as a model for South Ossetia, whose own constitution is held in
Russian. Recorded for it: Liechtenstein's vocabulary in German (14 terms: the
offices, institutions, courts, the gazette and the currency its constitution names),
South Ossetia's in Russian with the German and English words Solon's route texts
already use (6 terms), and the route its constitution gives for its own amendment
(Art. 92 and 93). On the unchanged text 83 of 125 provisions name something of the
model's. The draft is in German, the model's language: translating a draft is not
part of this.

## 6. Not built

- **Evidence beside a draft**: what happened where the model law is in force. It
  needs sourced figures per act, and care never to imply cause.
- **A group taking a draft as its own rules**: a draft whose target is an
  organization on Solon and whose adoption is that group's decision. The target here
  is always a law authority.
- **One sentence that drafts changes across several laws.** That needs a grouping of
  proposals (several amendments and drafts supported as one), which does not exist:
  support binds to one revision of one amendment.
- **A draft written in the target's language** (the draft stays in the model's;
  readers get a marked machine translation of its changes), and a
  provision-by-provision view beside the target's own act. The page links the target's law and names the act
  the draft would replace.
- **Misfits of meaning** (a procedure the target has no body for, a reference to
  another act of the model's by number). The `act` kind names another law by its
  name only.
