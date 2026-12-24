# Belonging: a free and voluntary member of any community

Status: built 2026-12-24, except §4. The owner's words, that day: Solon "enables an individual to be a
free and voluntary participant in any community"; governance, statistics and deciding are parts of
that. This note says what follows from it.

## 1. One idea, two kinds of community

A person belongs to places, mostly without having chosen (a town, a canton, a state), and to groups
they chose (an association, a company, a network). For each they ask the same five questions:

| Question | A place | A group |
|---|---|---|
| What binds me here? | the layers of law over it, nearest first | who decides, and the rules in force |
| What is being decided? | proposed changes, and what changed lately | open votes |
| How do I change it? | the official ways open to an ordinary person | suggest, vote |
| How is it doing? | its figures | its record |
| How do I leave? | see how other places compare, and move | one button |

So `/account` is one page, "Your communities", and no longer three links to three pages.

## 2. What was wrong

Until this change a group founded on Solon could never have a second member: a vote to admit someone
passed and did nothing. Nobody could leave. A vote could be cast but not counted from any page. The
pages for suggesting and voting were for the first group only.

## 3. Joining is chosen twice, leaving once

1. A member makes an **invitation**: a sealed link, good once, for 14 days. It gives the right to ask,
   never a seat, and nothing is stored until it is used.
2. The person **asks**. That files a MEMBERSHIP proposal with an `admit` effect in the inviter's name,
   and the vote starts at once, under the group's own rules.
3. The members **decide**. A yes offers the seat.
4. The person **takes the seat**, or never does. Nobody is seated by others.
5. Anyone **leaves** at any time: no vote, no reason, nothing that can refuse it, the last member
   included. The mandate ends with the seat; the record and votes already cast stay. Coming back
   takes a new invitation and a new vote.

A founding seat is only for a group no person ever joined. A group everybody left is handed to nobody.

One person still holds one seat (`person-seat.ts`). The public record carries a keyed hash of account
and group instead of the account. Code: `src/lib/domain/belonging.ts`.

## 4. Next, each needing a table

- **Asking without an invitation**, for groups that want to be open: a request is not a proposal until a
  member takes it up, so it needs a place of its own.
- **A conversation under each proposal**, spoken under the name a person already uses there.
- **Rules of joining as the group's own choice**: by vote, by invitation alone, or open to all.
