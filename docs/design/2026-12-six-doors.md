# Six doors, and what nobody does yet

_Design, 2026-12-29. Built: `config/services/doors.ts`, `lib/wants/`, `app/[locale]/[town]/for/[door]`, table `wants`._

Nine buttons showed a few things and hid the rest: somebody who wants to build, or runs a business, found nothing.
A town's page now has six doors, and behind each a short list, the most frequent first.

- **The same list in every town.** Only who answers differs, so a person learns Solon once and towns can be compared.
- **Who does it here** is worked out from the plans, dealings and organisations the town already has, never typed in.
  Each government lists which of its own answer each want (`config/services/want-ways.ts`).
- **"We have not found anyone who does this here"** is said where that is so. It does not claim that nobody does.
- **A need is anonymous.** One row holds the town, the want, and a keyed hash of a random word on the person's device,
  so that a device counts once and can take it back. Nothing typed is kept, so there is nothing to moderate.
- **An offer is public**, under a public profile the person chose, which is also how they are reached.
- **Where asking can cost a person**, the door says so first and leads to the town's page that names the risks.

Next: show a town's most wanted to those who could provide it (`needs-met` in the roadmap).
