# On a phone, an app

_Design, 2026-12-29. Built: `components/app/`, `app/[locale]/menu`, `lib/app/trail.ts`._

Below 48rem Solon is not the website made narrow. The same pages stand in an app's frame, so the iOS and Android
apps can later be a shell around them with nothing to redesign.

- **Five places at the thumb:** the reader's own town, their file, Ask, Change, More. Ask is a button, not a page: it
  goes to the question box of the page where there is one, or goes on with the talk, or opens the assistant.
- **One screen, one thing.** A town's question and its needs stand on the first screen. An answer takes the whole
  screen, as in any app for messages; Android's own Back closes it.
- **A way back on every page that is not a tab's own,** since an installed app has no browser button. It goes back
  along the pages opened, or up where the page was opened first.
- **Nothing over the text.** No chat bubble, feedback tab, menu button or website footer. Each is behind More
  (`/menu`), which lists the same sections as the footer (`SITE_SECTIONS`).
- **Installed, it opens at the reader's town.** `manifest.ts` and `appleWebApp` give it an icon and no browser frame.
- The bar, its hiding under the keyboard and its safe areas are sitekit's `SiteTabBar`.

Left for the store apps: messages when an answer is due, and the file without a connection.
