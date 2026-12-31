/**
 * The sentences a browser needs. NextIntlClientProvider with no `messages`
 * sends the whole catalogue (about 160 KB of every page's HTML, in every
 * language); the server renders the rest without shipping it. These are the
 * namespaces that components calling `useTranslations` name, and a test
 * (__tests__/client-messages.test.ts) fails when a component names one that is
 * not listed, so a missing sentence is caught in CI and not in a reader's
 * browser.
 */
export const CLIENT_NAMESPACES = [
  "Amend",
  "Adopt",
  "Reform.back",
  "Reform.compose",
  "Reform.edit",
  "Reform.kind",
  "Reform.newLaw",
  "Reform.start",
  "Reform.suggest",
  "Reform.support",
  "Reform.variant",
  "AskSolon",
  "Assistant",
  "Atlas",
  "Capabilities",
  "Certificates",
  "Confirm",
  "Chat",
  "Credits",
  "Find",
  "Front",
  "Footer",
  "Hire",
  "Home.problems",
  "Ideas",
  "Law.ask",
  "Law.globe",
  "MethodLab",
  "Moves.view",
  "Nav",
  "Government",
  "MyPlaces",
  "NewEra",
  "NotFound",
  "Notice",
  "Photos",
  "Places.actions",
  "Places.compare",
  "Places.map",
  "Places.profile.kicker",
  "Places.share",
  "Platform",
  "Pricing",
  "Profiles",
  "Security",
  "Site",
  "Start",
  "Status",
  "Wants",
  "UseCases",
  "Wish",
] as const;

type Tree = Record<string, unknown>;

const isTree = (v: unknown): v is Tree => !!v && typeof v === "object" && !Array.isArray(v);

/** The messages under each dotted path, in the shape they have in the catalogue. */
export function pickMessages(messages: Tree, paths: readonly string[]): Tree {
  const out: Tree = {};
  for (const path of paths) {
    const keys = path.split(".");
    let from: unknown = messages;
    for (const k of keys) from = isTree(from) ? from[k] : undefined;
    if (from === undefined) continue;
    let to = out;
    keys.forEach((k, i) => {
      if (i === keys.length - 1) to[k] = from;
      else to = (to[k] = isTree(to[k]) ? (to[k] as Tree) : {}) as Tree;
    });
  }
  return out;
}

/** True when a namespace a component names is inside one the browser is given. */
export const isShipped = (namespace: string): boolean =>
  CLIENT_NAMESPACES.some((n) => namespace === n || namespace.startsWith(`${n}.`));
