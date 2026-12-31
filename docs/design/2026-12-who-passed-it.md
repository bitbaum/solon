# Who passed a law

Status: the reader is built; the table waits for the owner's approval.

A law's page should say when it was passed, with how many votes, and how each party voted. This is
the system that brings those records in, for any parliament.

## What a country supplies

One reader (`src/lib/law/votes/types.ts`, `VoteReader`):

- `list`: the parliament's records, each with its official address.
- `read`: the votes in one record. A vote whose names do not add up to its
  stated counts is refused and reported, so a changed layout is never a wrong number.
- `groups`, only where the records do not say it: which party a person was elected for, from an
  official list.

A country that publishes data (the United States House as XML, Switzerland through OpenParlData) needs a
short reader; one that publishes PDFs (Liechtenstein) needs one that reads lines. Nothing after the reader
names a country.

## What is shared

1. **Where it runs.** On a GitHub runner, never on a person's computer. The runner is thrown away after
   the run, and so is everything it fetched.
2. **The original.** Kept once in the snapshot store under its content's hash, like every source of Solon.
   It is the proof behind the numbers, and a better reader can be run again without asking the parliament
   for its files a second time. The site links to the parliament's own file, and does not serve ours.
3. **Only what is new.** A record already held is not fetched again; a yearly backlog is one run, and after
   that each run reads the days since the last.
4. **By party, never by person.** A record's ballots name people. They are in memory while the record is
   read, are added up by party (`byGroup`), and are not stored, logged or shown. A person whose party is
   not known is counted as "not known", so the sum always equals the official count.
5. **The law.** `match.ts` joins a vote to a law by the day in the law's title and the law's name. When
   either does not fit, there is no link, and the page says that no vote record was found.

## What would be stored

One table, `law_votes`: a row for each vote. The authority, the time, the matter, the question, whether
it was the final vote, the four counts, the counts by party, the official address, the source, and the act it
passed where that is known. Rows are superseded, never changed, as facts and flows are.

Size: Liechtenstein is a few thousand rows. The United States Congress takes some hundreds to a
thousand and more recorded votes a year; a country's whole record is tens of thousands of rows, which
one index by act and one by authority and day serve.

## Measured, 2026-12-31

A full read of Liechtenstein's 339 files on a GitHub runner (63.5 MB, March 2010 to October 2026): 4,414 votes
read and 23 refused because the names listed do not match the stated count. Fewer than 1 ballot in 100 has no
known party. Of 418 laws whose title carries a day in that time, 276 find their vote by fixed rules. Most of the
others either were compared under a title cut short, or were passed in a package whose record does not name them.

## What it does not say

Who gains and who loses is not in a vote record. It is shown only where an official document says so
(the government's report to parliament, a cost estimate), quoted and linked. The same holds for
influence: a declared interest or an entry in a public register is shown as what it is, never as a cause.
