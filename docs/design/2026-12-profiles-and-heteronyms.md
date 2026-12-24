# Profiles, and one person with several names

Status: built 2026-12-24. The owner's words: profiles are how Solon becomes social; a profile is
special because a person says under whose jurisdictions they live; and one person may have several,
as Pessoa had heteronyms.

## 1. What it is for

Someone who wants a rule changed may want to say it as themselves, as a parent, as a member of a
trade, or under a name that keeps them safe. A heteronym is not a mask over one account: it is a
voice of its own, with its own name, words and places. So a **profile** is the unit, not the person.

## 2. What must hold

1. **Nobody can tell that two profiles are one person's.** Not from a page, the public log, the API,
   an address, an order, a time, or a copy of the database.
2. **A person counts once.** More names never make more support.
3. **Nothing is named until its person says so.** The way that needs no press stays the unnamed one.
4. **The permanent record learns no names.** It is append-only; a name must be removable.
5. **Nothing private is stored to be hidden.** What is not to be shown is not kept.

## 3. How

| Question | Answer | Where |
|---|---|---|
| Whose profile is it? | `owner_tag`: a keyed hash of the account and one of 8 numbered slots. Two profiles of one person share no value. The server finds a person's by computing the 8 tags. The unique index is also the limit, under concurrent requests too. | `src/lib/people/owner.ts` |
| Who counts? | The name in the record of proposals, `anon:…`, one per person and proposal (`pseudonym.ts`). Profiles never enter the count. | `src/lib/law/amend/` |
| Whose name is on this proposal? | `profile_voices`: (proposal, `anon:…`) → profile. The key allows one profile per person per proposal, whether they filed it, support it or both. | `src/lib/db/people-schema.ts` |
| May they change it to another of theirs? | No. Whoever saw both would know. The first name used stays the only one, also after it is taken off or its profile deleted. | `showName` |
| Where do they live? | `profile_places`, a row only when it is to be shown. The places marked with "I live here" stay in the browser; each is sent by a tick. | `profile-form.tsx` |
| What is left after deleting? | An empty row with a keyed hash of the address, so nobody takes it and is mistaken for them. | `deleteProfile` |
| And when the account is deleted? | Its profiles are deleted by the account system's hook, which names the account by its own id. That is why the tag is made from it, and not from the actor id. | `src/lib/auth/index.ts` |

No table holds a time: two profiles made in one sitting would be paired by it. Names under a proposal
are ordered by name, because the order they came in, beside the log's times, says which entry is whose.

## 4. What it does not protect against

- **The server.** It signs people in and holds the key, so it can compute whose a profile is. The
  page says so. A stronger promise needs keys only the person holds (blind-signed credentials); that
  is a later step, together with attested electorates (`2026-11-from-comparison-to-change.md` §6).
- **The person.** The same style, the same places, or two names at one moment. The page says so.
- **The key changing.** As for pseudonyms, `SOLON_PSEUDONYM_SECRET` must never change: profiles would
  be nobody's.
- **Being taken for a count or a check.** Lists of names carry no number and say that nobody has
  checked them.

Where two sides claim a place, its page lists no profiles: a list of residents there could be used
against them. Profiles are not offered to search engines.

## 5. Next

A conversation under each proposal, where one speaks under the name already used on it; following a
profile; declared and vouched electorates.
