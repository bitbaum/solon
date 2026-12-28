# Zürich's government in one place

*2026-12-25. Pilot for "the best way to deal with the government": one city, all of it, working.*

## What a person can do

Start from life, not from departments: `/government/zurich` asks "what is happening?" and leads
through ten life events (`/life/[id]`) to the dealings each one brings, in the order they are due.
Every dealing (`/do/[id]`) is one card: is it for you, what to have ready, the steps, cost, time, what
happens next, what to do after a no, the office, the rule and how to change it. "Your file" (`/mine`)
keeps the reader's address and what they wait for.

At `/government/zurich` they also say or type what they need, in English or German, and get the official
form, how it is done, and the office. Every office has a page: contact, the channel it states for
formal submissions, what it does online, and a letter to it that is written in the browser.

## Where the facts come from

| What | Source | How |
| --- | --- | --- |
| Canton, districts, communes, courts, churches, and the electronic channel of each | the canton's `Behördenverzeichnis` | its own data feed |
| The city's offices, contacts | each office's page on stadt-zuerich.ch | its contact block |
| The city's online services, sign-in level, formats | the city's public register of procedures | its own data feed |
| The dealings, life events, what an office is for, hours | the offices' own pages, and the articles named | by hand (`processes/`, `profiles.ts`), read on 2026-12-25 |
| Tenancy board, justices of the peace, tenancy court, labour court | the district court's page | by hand (`court-offices.ts`) |

`pnpm run zurich:government` writes `src/lib/config/services/zurich/*.json`; the monthly data refresh
runs it and opens a pull request. A read that brings back far fewer entries writes nothing.

## Decisions

- **The same card for everything.** A person who has read one can read them all, and a missing line is
  visible. What no official page or law says is left out, never guessed.
- **The refusal is part of the card** (`processes/remedies.ts`): seven kinds of decision, one text each,
  because the way to challenge one depends on its kind, not on the office.
- **The reader's file never leaves the device** (`lib/device-store.ts`). No account, no table, nothing
  to leak. The price: it is on one device only, and the page says so. A calendar entry does the reminding.
- **Thirty days before asking** is this site's suggestion where an office names no time, and says so.
- **Not a government site, and it says so.** The submission itself happens on the official form.
- **No people.** The canton's directory names 1,770 of them; an office's page needs the office.
- **Nothing a person types is kept here.** The question goes to a free AI model, and the page says so;
  the conversation stays in the browser. A letter written by hand never leaves the device.
- **Email is not a formal submission.** Each page says so, because a deadline can be lost by it.
- **Everyday law without a model** (`law/ask/everyday.ts`): rent, notice, work and debt questions go
  to verified articles by their words, and in Zürich to the office that hears them first.

## Next

- The canton's own online services beyond the directory (tax, vehicles, migration) as services.
- French and Italian. How long offices really take.
- The next city: the reader (`parse.ts`) is Zürich's; the pages and the search are not.

## Who may, and papers that write themselves (2026-12-25)

- **Permits** (`processes/permits.ts`): a process that depends on the reader's residence permit carries
  one rule for every permit, each resting on an article or the canton's page. A test fails if one is
  missing. The choice is never stored or sent.
- **Forms** (`government/forms.ts`): every form filled from a sentence is a `FormTarget` of the shared
  form assistant (`@bitbaum/ai-kit`), with chatkit's `Composer` for typing and speaking. The server owns
  the field list. Names and addresses are not fields, so no model is sent them.
- **Papers** (`government/association.ts`): plain data in, a `Paper` out, made into a PDF in the browser.

## The assistant instead of a search (2026-12-26)

Matching words failed whole sentences: a person who wrote that they want to drive, and which permit they
hold, was shown how to found a company. What a sentence means is a model's to say; what is true is not.

- **The model picks, the pages answer** (`lib/assistant/government.ts`). Its tool lists all the dealings by
  name; it chooses, and the steps, costs and permit rules come from the pages' data as numbered sources.
  The answer is shown only when every number and citation in it holds. No vector index is needed for fifty
  dealings that fit in one request; the law is another matter (roadmap: the law found by meaning).
- **What must not depend on a model does not**: the numbers to call after violence, and what a permit allows
  (`permit-guide.ts`), are in hand before any model is asked.
- **A picture is read into words first** (`lib/assistant/pictures.ts`), by a free model that sees, and the
  words are sources like any other. If it cannot be read the reader is told, and nothing else is answered.
- **One conversation, two places.** The box on `/government/zurich` answers on the page; on the next page the
  same conversation is in the corner (chatkit's `ChatCorner`), never in both at once.

## Levels: who decides (2026-12-26)

A dealing belongs to the level that decides it: the city, the canton, or the country
(`src/lib/config/services/governments.ts`). A place shows its own dealings and those of every level above it, and
each says whose it is. So a dog in Zürich is the city's, a driving test the canton's, the vignette the country's.

- **One matter, once.** `covers` names the general dealings a place tells for itself: Zürich has its own tax
  return page, so the general one does not appear there. Everywhere else the general one is shown, and leads to the
  reader's own canton.
- **A new canton or city is what differs there**, nothing else. Before it is written, its people already have
  everything that is the same in the whole country.
- **Liechtenstein is a country of its own**: nothing of Switzerland's is shown there, except where Swiss offices
  act for it, as at customs.
- `/government` asks "Where do you live?". The assistant answers for the place of the page, or for the one the
  question names.

## A life event as the reader's own plan (2026-12-28)

A list of what moving house involves still left the work to the reader: which of it is mine, by when, and what do I
write. An event with a `plan` (`src/lib/config/services/life-event.ts`) asks a few questions and works that out.

- **The engine knows no place and no event** (`src/lib/government/plan.ts`, pure, run in the browser). A step says for
  whom it is (`if`) and when (`due`, in days or months from the reader's day). Dates, order, what is overdue, what is
  next, the calendar and the gaps in a letter follow from that.
- **Another commune is only its own steps.** The questions, the letters and the steps no office is part of are shared
  (`config/services/moving.ts`); Zürich's are in `zurich/moving.ts`, Vaduz's in `liechtenstein/vaduz.ts`.
- **Only an answer rules a step out.** Whoever has said nothing sees every step, so nothing is hidden by a guess.
- **Said once.** The questions are themselves the fields of the form a model fills from a sentence; it can choose
  only among their options. Name and address are not among them. All answers stay in the reader's file on the device.
- **It speaks up first**: the next step of each plan is at the top of the place's page and of the reader's file.
- **Nothing is submitted.** The reader checks and sends. Offices' forms are opened on the offices' own sites, with
  the reader's details ready to copy.

## Needs first, whoever helps (2026-12-28)

Owner: a person who needs something done does not know whether it is the city, the canton or the Confederation, and
should not have to; and private organisations fill what governments leave open, or do it better.

- **What most people come for** is a measured order, not ours: the National E-Government Study 2025 (p. 22 f.) asks
  the population what it has done online with an authority. Tax return 76 %, more time for it 56 %, rail day pass
  52 %, debt-register extract 50 %, criminal record 47 %, vehicle inspection 46 %, proof of residence 39 %, parking
  card 34 %, moving 28 %. It counts what is done online by people who use the internet for it, so it says little
  about poverty, illness or violence: those are the needs of the second list. Liechtenstein publishes no such
  figures.
- **A need** names the dealings that answer it and shows them beside the organisations. An organisation belongs to
  the level it works in and is inherited downwards, like a dealing.
- **Kept out:** organisations that only supply others (Schweizer Tafel brings food to more than 500 institutions and
  hands out none itself), and any whose page says neither where nor how to reach them.
- **Not a recommendation and no contract:** nobody pays to be listed, and the page says it belongs to none of them.

## Down the list (2026-12-28)

Owner: make a list of what people need from every level of government, in order, and go down it, on parts any other
place can use; helpers may be firms too.

- **The list** is `src/lib/config/services/demand.ts`: 32 matters from the same study, each with how many per cent
  have done it online and how many would like to. A high wish is a need nobody meets yet. `pnpm run government:list
  [place ...]` prints how far each place is, read off its dealings and plans, and what to build next. Nothing about
  progress is written down by hand. The study asks about online services, so poverty, illness and violence are in
  the needs of `help.ts` instead.
- **Two more plans** on the engine of the move: `tax-time` and `landlord-letter`. The questions and letters are shared
  (`tax-time.ts`, `landlord.ts`); a place adds whom to write to, by when, and what its law asks. Zürich counts 30
  days for the landlord's letter, Liechtenstein four weeks.
- **Firms** may be listed as helpers (`business`) where their own page gives a price. Left out: pages that name only
  a lowest price and pass the visitor's details on to somebody else.
- **Not read off a page:** whether a tenant in Liechtenstein can ask for a lower rent by a reference rate. The plan
  for Vaduz does not offer it.

## What do you need? (2026-12-28)

The front page is this page's question. Whoever helps comes second: an office, a firm, an association
or the person alone. Firms are listed for nothing and say what they charge; what we make ourselves
says so, and whoever helps for nothing stands before whoever charges.

**Effort is counted, never estimated** (`src/lib/config/services/effort.ts`): trips to an office,
papers and photos to find, signatures, beside the fee and the days the office itself names. Minutes
are not given, because nobody has measured them. Each demand is questioned the same way:

1. What is it for? The best reason there is for it, not the worst.
2. Is it needed for that? Yes, partly or no, by the law where a law answers it.
3. What else would do, by an office, a firm or the person?

"Could be" is our view and the page says so. Two findings the law itself gives: the federal system
already holds what the old passport says (AwG Art. 11), and communes must already pass a person's
data on when they move (RHG Art. 10), yet the person appears in person and reports twice.

`pnpm run government:list` adds the counts up; the number to bring down is the sum.
