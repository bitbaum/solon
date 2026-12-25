# Zürich's government in one place

*2026-12-25. Pilot for "the best way to deal with the government": one city, all of it, working.*

## What a person can do

At `/government/zurich` they say or type what they need, in English or German, and get the official
form, how it is done, and the office. Every office has a page: contact, the channel it states for
formal submissions, what it does online, and a letter to it that is written in the browser.

## Where the facts come from

| What | Source | How |
| --- | --- | --- |
| Canton, districts, communes, courts, churches, and the electronic channel of each | the canton's `Behördenverzeichnis` | its own data feed |
| The city's offices, contacts | each office's page on stadt-zuerich.ch | its contact block |
| The city's online services, sign-in level, formats | the city's public register of procedures | its own data feed |
| Tenancy board, tenancy court, labour court | the district court's page | by hand (`court-offices.ts`) |

`pnpm run zurich:government` writes `src/lib/config/services/zurich/*.json`; the monthly data refresh
runs it and opens a pull request. A read that brings back far fewer entries writes nothing.

## Decisions

- **Not a government site, and it says so.** The submission itself happens on the official form.
- **No people.** The canton's directory names 1,770 of them; an office's page needs the office.
- **Nothing a person types is kept.** The search goes in the request's body and asks no model; the
  letter never leaves the device.
- **Email is not a formal submission.** Each page says so, because a deadline can be lost by it.
- **Everyday law without a model** (`law/ask/everyday.ts`): rent, notice, work and debt questions go
  to verified articles by their words, and in Zürich to the office that hears them first.

## Next

- The canton's own online services beyond the directory (tax, vehicles, migration) as services.
- Opening hours. French and Italian.
- The next city: the reader (`parse.ts`) is Zürich's; the pages and the search are not.
