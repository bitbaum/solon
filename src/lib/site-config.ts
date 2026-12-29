/**
 * The site map: which pages exist, how they are grouped, and under which key
 * each is named. The words live in messages/<locale>.json — `Site.sections`,
 * `Site.links` (a page's name) and `Site.desc` (its one-line description) — so
 * this file holds structure, the messages hold language, and neither repeats
 * the other. The header's mega menu, the mobile menu and the footer all render
 * from here.
 */
import type en from "../../messages/en.json";
import type { PhotoId } from "./content/photos";
import type { Locale } from "@/i18n/routing";
import { brand } from "@/lib/brand/brand";

/** Keys must exist in messages (checked by typecheck). */
export type LinkKey = keyof typeof en.Site.links;
export type SectionKey = keyof typeof en.Site.sections;

export interface NavLink {
  key: LinkKey;
  href: string;
}

export interface MenuSection {
  key: SectionKey;
  /** The section's own overview page. */
  href: string;
  children: NavLink[];
  /** A featured page shown with its photograph in the mega menu. */
  feature?: { link: LinkKey; href: string; photo: PhotoId };
}

/**
 * The use cases: in the footer and the mobile menu, and on the home page as
 * tiles. Law took their header slot (2026-11-06, docs/design/2026-11-global-law-and-exit.md).
 */
const USE_CASE_SECTION: { key: SectionKey; children: NavLink[] } = {
  key: "useCases",
  children: [
    { key: "forCompanies", href: "/for/companies" },
    { key: "forTowns", href: "/for/towns" },
    { key: "forAssociations", href: "/for/associations" },
    { key: "forCommunities", href: "/for/communities" },
    { key: "forNetworkStates", href: "/for/network-states" },
  ],
};

/**
 * The header's four panels, in reading order: the few pages most people come
 * for, each with one line on what it holds. They are a curated subset of the
 * site map, never a second list: every page here is also in SITE_SECTIONS,
 * which holds all of them and which the footer, the mobile menu and the Find
 * palette render. A page does not need a header slot to be found.
 */
export const MENU: MenuSection[] = [
  {
    key: "law",
    href: "/law",
    children: [
      { key: "law", href: "/law" },
      { key: "changeRule", href: "/change" },
      { key: "lawAsk", href: "/law/ask" },
      { key: "lawAmendments", href: "/law/amendments" },
      { key: "lawErrors", href: "/law/errors" },
      { key: "lawNumbers", href: "/law/numbers" },
      { key: "lawCoverage", href: "/law/coverage" },
    ],
  },
  {
    key: "places",
    href: "/places",
    children: [
      { key: "places", href: "/places" },
      { key: "government", href: "/government" },
      { key: "myPlaces", href: "/my-places" },
      { key: "yourProfiles", href: "/profiles" },
      { key: "placesCompare", href: "/compare" },
      { key: "placesProposed", href: "/places/proposed" },
      { key: "structures", href: "/structures" },
      { key: "placesCoverage", href: "/places/coverage" },
    ],
  },
  {
    key: "data",
    href: "/statistics",
    children: [
      { key: "statistics", href: "/statistics" },
      { key: "budgets", href: "/budgets" },
      { key: "statisticsMethods", href: "/statistics/methods" },
      { key: "statisticsGaps", href: "/statistics/gaps" },
      { key: "statisticsResearch", href: "/statistics/research" },
      { key: "statisticsEvents", href: "/statistics/events" },
    ],
  },
  {
    key: "governance",
    href: "/governance",
    children: [
      { key: "governance", href: "/governance" },
      { key: "decide", href: "/decide" },
      { key: "decisions", href: "/proposals" },
      { key: "propose", href: "/propose" },
      { key: "certificates", href: "/certificates" },
      { key: "groups", href: "/orgs" },
      { key: "newOrg", href: "/orgs/new" },
      { key: "dashboard", href: "/dashboard" },
    ],
    feature: { link: "ideas", href: "/governance/ideas", photo: "landsgemeindePainting" },
  },
];

/**
 * Every page on the site, grouped. The footer, the mobile menu and the Find
 * palette render this; the header's panels (MENU) show a few of them.
 */
export const SITE_SECTIONS: { key: SectionKey; children: NavLink[] }[] = [
  {
    key: "law",
    children: [
      { key: "law", href: "/law" },
      { key: "changeRule", href: "/change" },
      { key: "lawAmendments", href: "/law/amendments" },
      { key: "lawAsk", href: "/law/ask" },
      { key: "lawErrors", href: "/law/errors" },
      { key: "lawNumbers", href: "/law/numbers" },
      { key: "lawCoverage", href: "/law/coverage" },
    ],
  },
  {
    key: "places",
    children: [
      { key: "places", href: "/places" },
      { key: "government", href: "/government" },
      { key: "myPlaces", href: "/my-places" },
      { key: "yourProfiles", href: "/profiles" },
      { key: "placesCompare", href: "/compare" },
      { key: "placesProposed", href: "/places/proposed" },
      { key: "placesCoverage", href: "/places/coverage" },
      { key: "structures", href: "/structures" },
    ],
  },
  {
    key: "data",
    children: [
      { key: "statistics", href: "/statistics" },
      { key: "statisticsWhy", href: "/statistics/why" },
      { key: "budgets", href: "/budgets" },
      { key: "statisticsEvents", href: "/statistics/events" },
      { key: "statisticsMethods", href: "/statistics/methods" },
      { key: "statisticsGaps", href: "/statistics/gaps" },
      { key: "statisticsResearch", href: "/statistics/research" },
    ],
  },
  {
    key: "governance",
    children: [
      { key: "governance", href: "/governance" },
      { key: "decide", href: "/decide" },
      { key: "ideas", href: "/governance/ideas" },
      { key: "newEra", href: "/governance/new-era" },
      { key: "methods", href: "/governance/methods" },
      { key: "thresholds", href: "/governance/thresholds" },
      { key: "whoDecides", href: "/governance/who-decides" },
      { key: "profiles", href: "/governance/profiles" },
      { key: "voting", href: "/governance/voting" },
    ],
  },
  {
    key: "decisions",
    children: [
      { key: "decisions", href: "/proposals" },
      { key: "dashboard", href: "/dashboard" },
      { key: "askSolon", href: "/ask" },
      { key: "propose", href: "/propose" },
      { key: "join", href: "/join" },
      { key: "certificates", href: "/certificates" },
      { key: "groups", href: "/orgs" },
      { key: "newOrg", href: "/orgs/new" },
      { key: "record", href: "/governance/audit" },
      { key: "treasury", href: "/treasury/bitcoin" },
      { key: "liveState", href: "/ecosystem" },
    ],
  },
  USE_CASE_SECTION,
  {
    key: "platform",
    children: [
      { key: "platform", href: "/platform" },
      { key: "security", href: "/security" },
      { key: "features", href: "/features" },
      { key: "api", href: "/integration" },
      { key: "whitepaper", href: "/whitepaper" },
      { key: "faq", href: "/faq" },
      { key: "about", href: "/about" },
    ],
  },
  {
    key: "more",
    children: [
      { key: "whatYouCanDo", href: "/what-you-can-do" },
      { key: "useCases", href: "/for" },
      { key: "hire", href: "/hire" },
      { key: "pricing", href: "/pricing" },
      { key: "blog", href: "/blog" },
      { key: "roadmap", href: "/roadmap" },
      { key: "changelog", href: "/changelog" },
      { key: "credits", href: "/credits" },
    ],
  },
];

/** Every page, flattened and de-duplicated — the set of routes that exist. */
export const SITE_LINKS: NavLink[] = [
  ...new Map(SITE_SECTIONS.flatMap((s) => s.children).map((l) => [l.href, l])).values(),
];

/** The header's top level: one entry per panel. */
export const PRIMARY_NAV = MENU.map(({ key, href }) => ({ key, href }));

export interface NavGroup {
  key: SectionKey;
  /** A header panel on a wide screen (one of MENU); the others are in the narrow menu only. */
  panel: boolean;
  href?: string;
  children: NavLink[];
  feature?: MenuSection["feature"];
}

/**
 * What the header renders (sitekit's masthead, one list for both widths):
 * every section of SITE_SECTIONS in its order, each page once. A MENU section
 * is a panel and leads with MENU's pages, followed by the rest of its
 * namesake's; a page MENU already placed elsewhere is not repeated. On a wide
 * screen only the panels show (the other groups are `wide: false`,
 * navigation.tsx); at 1024px and below the menu lists them all, so a phone
 * still reaches every page from it.
 */
export const NAV_GROUPS: NavGroup[] = (() => {
  const inMenu = new Set(MENU.flatMap((s) => s.children.map((l) => l.href)));
  const seen = new Set<string>();
  const once = (links: NavLink[]) =>
    links.filter((l) => !seen.has(l.href) && Boolean(seen.add(l.href)));
  return SITE_SECTIONS.map((section) => {
    const menu = MENU.find((m) => m.key === section.key);
    const rest = section.children.filter((l) => !inMenu.has(l.href));
    return menu
      ? {
          key: menu.key,
          panel: true,
          href: menu.href,
          feature: menu.feature,
          children: once([...menu.children, ...rest]),
        }
      : { key: section.key, panel: false, children: once(rest) };
  }).filter((group) => group.children.length > 0);
})();

export const HIRE_HREF = "/hire";

/** Solon's own OrangeCat project, at its pay section: support runs through OrangeCat. */
export const SUPPORT_HREF =
  "https://www.orangecat.ch/projects/d380535d-58c9-4a8c-9c57-c073f5111be8#pay";

/**
 * Where this site actually serves. Next resolves the generated og:image against
 * `metadataBase`; without it the tag is emitted as http://localhost:3000/... —
 * present, plausible, and unfetchable by every social scraper. Texts that leave
 * the site (a drafted proposal) link back with it too.
 */
export const SITE_URL = brand.url;

/**
 * The pages still written in English only, by route; every other page speaks all
 * the site's languages. A reader in another language sees a notice on these.
 * `src/i18n/__tests__/english-pages.test.ts` reads the pages' own code and fails
 * when one with English typed into it is missing here, or one here has none left:
 * the list can only be shortened by translating.
 */
export const ENGLISH_ROUTES = [
  "/about",
  "/blog",
  "/blog/[slug]",
  "/dashboard",
  "/dashboard/treasury",
  "/dashboard/voting",
  "/ecosystem",
  "/faq",
  "/features",
  "/governance",
  "/governance/audit",
  "/governance/methods",
  "/governance/profiles",
  "/governance/thresholds",
  "/governance/voting",
  "/governance/who-decides",
  "/integration",
  "/join",
  "/manage/blog",
  "/manage/blog/new",
  "/manage/people",
  "/orgs",
  "/orgs/new",
  "/orgs/[slug]",
  "/orgs/[slug]/members/[id]",
  "/places/births",
  "/places/divorce-papers",
  "/proposals",
  "/proposals/[proposalId]",
  "/propose",
  "/treasury/bitcoin",
  "/what-you-can-do",
] as const;

/** Documents kept in English, the language they are written in: the notice says so. */
export const ENGLISH_DOCUMENTS = ["/changelog", "/roadmap", "/whitepaper"] as const;

const matches = (route: string, pathname: string): boolean => {
  const want = route.split("/");
  const parts = pathname.split("/");
  return (
    want.length === parts.length &&
    want.every((part, i) => part.startsWith("[") || part === parts[i])
  );
};

/** Whether a page is written in the reader's language. */
export const isTranslatedRoute = (pathname: string): boolean => {
  const every: readonly string[] = [...ENGLISH_ROUTES, ...ENGLISH_DOCUMENTS];
  // "/orgs/new" is itself, not an organization called "new".
  return !every.some((route) => matches(route, pathname));
};

/**
 * The everyday pages: where members join, suggest, vote and read the history.
 * They speak plain words; stored values (OPEN, SIMPLE_MAJORITY, HUMANS_ONLY)
 * only appear under "Technical details". The explainers, /security, /api,
 * /ecosystem and /treasury/bitcoin are the deep side and may be as technical
 * as they need to be. tests/e2e/render.spec.ts holds these pages to it.
 */
export const EVERYDAY_ROUTES = [
  "/dashboard",
  "/dashboard/treasury",
  "/dashboard/voting",
  "/proposals",
  "/propose",
  "/join",
  "/orgs/new",
  "/governance/audit",
] as const;

/**
 * Pages that open on a photograph that stays dark in both themes (`<FullBleed
 * under alwaysDark>`: a night photograph with no daylight counterpart). Over
 * it the transparent header wears the dark theme whatever the reader chose.
 * Every other page opens on a photograph that follows the theme, and its header
 * does too. Known from the path, so the server renders it right and nothing
 * flashes. A `[slug]` segment matches any one segment.
 * src/lib/__tests__/header-over-photo.test.ts fails when a page passes both
 * props and is missing here, or is listed and does not.
 */
/** The pages behind the phone's tabs, beside the reader's own town and the button to ask. */
export const APP_TABS = { file: "/government/mine", change: "/change", more: "/menu" } as const;

export const HEADER_OVER_PHOTO_ROUTES = ["/governance/new-era"] as const;

export function isHeaderOverPhoto(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  return HEADER_OVER_PHOTO_ROUTES.some((route) => {
    const want = route.split("/").filter(Boolean);
    return (
      want.length === parts.length &&
      want.every((seg, i) => (seg.startsWith("[") ? true : seg === parts[i]))
    );
  });
}

/**
 * Where a message to the people behind Solon arrives. An @orangecat.ch apex
 * address — the only domain on the box that receives mail.
 */
export const CONTACT_EMAIL = String(brand.contactEmail);
