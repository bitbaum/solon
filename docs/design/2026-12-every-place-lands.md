# Every place lands on "What do you need?"

_Design, 2026-12-28. Built: every place's page, `/zurich`, `/vaduz`, `/yalta`, `/tskhinval`, the front page.
Builds on `2026-12-zurich-government.md`, `2026-11-contested-law.md` and `2026-12-certificates.md`._

## The three kinds of page

1. **The front page is for all of Solon.** Where do you live, and three doors: get something done, change a rule, do
   it yourselves. "What do you need?" is not asked there, because without a place it has no answer.
2. **A place's page is a landing.** Its photograph, its name, the question, a box, buttons; the record (law, figures,
   parts) follows. It is the same component for every place (`place-hero.tsx`, `ask`), so a new place needs nothing.
   What is written out for it (`governments.ts`) decides whether a button opens a page or asks the assistant. Hunger,
   danger and a bed for tonight are offered only where a page answers them.
3. **A short address** (`towns.ts`) is the landing under a word a person can say aloud.

## A town two authorities claim

One page, not two. People live in one town whoever claims it, and two pages would ask them to take a side before they
get help. The page stands under no country and at a neutral address; each side's own page of the place, with its
names, law and figures, is linked from it.

- **The same questions to both** (`serving.ts`): where, papers, cost, days. That is competition between
  jurisdictions in its plainest form: who serves a person better is there to see, and Solon does not say it.
- **Order** is by name in the reader's language. No rank, no colour, no flag. Words that take a side fail a test.
- **What asking can cost comes first.** Each side's own law can punish some dealings with the other. That is said
  above the offers, from the law or a court's case, and the assistant repeats it with every answer.
- **Only what was read.** Each fact links to its page; an unread cell says so. Penalties are named by article and
  not by years until the text was read twice.
- **Nothing is kept.** A claimed town is not remembered on the device, and who lives there is not listed.
- **The assistant** answers the listed matters from the register without a model, always from every side.

## Next

- An authority writes its own offer, marked as its words, under the same rules for each side.
- People report how a matter went. This is what would let them decide, and also what could be used against them, so
  it waits for a way that keeps nothing about who reported.
- The other claimed places of the world list. Each is an entry in `serving.ts` and a line in `towns.ts`.
