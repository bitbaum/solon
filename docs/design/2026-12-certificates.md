# Certificates anybody may give

2026-12-28. Part of the parallel systems (`2026-12-parallel-governance.md`, functions per product).

## Why

A certificate says that somebody checked what a person can do. Where the law wants the state's own
paper, nothing here replaces it, and the page says so. Where it does not, the state is one checker
among many, and people should be able to compare: what was asked, who paid, how many were taken
back, who accepts it. A stricter and a less strict one may stand side by side.

It can fail in a known way: rated or tested parties pay, and the checker is tempted to be kind.
So who paid stands on every certificate, what was asked can never be changed afterwards, and the
number given and stopped is public.

## For anybody

The measure is somebody who finds reading, forms or computers hard.

- Say it or write it; the answer is one button to the right screen, with what was said filled in.
  When no model answers, the words themselves decide (`wish.ts`).
- One question to a screen, one line of help, at most one decision, answers to press where possible.
- Everything can be read aloud. Every box takes speech.
- What is known already is not asked. Before anything is saved, one look at all of it.
- What cannot be undone asks once more, in words.
- Checking a certificate and looking at who gives them need no account.

## What is kept (four tables)

- `certifiers`: one per account: name, how to reach them, and the domain of a confirmed work address.
- `certificate_kinds`: what is checked, what a person must show, the price, and what the certifier
  says the law wants. No column says it was changed, because it cannot be.
- `certificates`: code, name, day, who paid, day it was stopped.
- `certificate_acceptors`: the domains that say they accept it, never who said it.

A certificate is read by its code only: eight letters and digits that cannot be confused, drawn at
random. No list of holders is public or indexed; lookups are limited for each address. Whoever gave
one can stop it for good and delete the name on it.

When an account is deleted, nobody acts for the certifier any more, how to reach them goes and
nothing new is given. Certificates already given stay, because other people rely on them.

## Who is who

Nobody is vouched for. A certifier with a confirmed address at a firm shows that domain; anybody
else shows "nobody has checked who this is". Names that sound like an authority are refused, which
catches the plain cases only; the people who run the site can take a certifier off it.

## Do you need the state for this?

`src/lib/config/services/state-needed.ts` answers it on the pages where an article of law does: no,
only partly, or yes. Each was read in the act itself.

## Not built

Results beyond given and stopped, a list of known certifiers outside, and the step from "this works
without the state" to proposing the change of the law that still asks for it.

## Confirming for each other (2026-12-28)

The first parallel way that works from the wish to the paper: whoever needs it sends a ready message,
whoever knows it answers who they are and for whom (`confirm.ts`), and the certificate goes back as a
link. No new tables: a confirmation is a certificate whose words are written already.

- A landlord who confirms one address offers nothing to strangers, so these are on no list.
- The name and the address are typed by whoever confirms, never carried in the link that asks.
- Who paid is "nobody", and whether the law wants another paper is "unsure": a neighbour cannot know.
- Whoever it is shown to decides whether it is enough, and the page says so before anything is sent.
