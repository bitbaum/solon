import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_PACKS } from "@/lib/config/places/countries";
import { WORLD } from "@/lib/config/world";
import { redirectWorldSlug, worldSlugRedirects } from "@/lib/places/world-slug-redirects";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/**
 * Crawlers, by what they call themselves. The commune explorer takes any two columns, a sort
 * and a commune to mark, and pages link to it with all of them: over 200,000 addresses, each
 * drawing every commune. Crawlers walking them kept the server too busy to answer anyone
 * (2026-11-28). A crawler asking for one is sent to the explorer's plain address, which is the
 * same page for indexing; people keep every address.
 */
const CRAWLER =
  /bot\b|bot\/|crawl|spider|slurp|bytespider|gptbot|claudebot|claude-web|ccbot|amazonbot|perplexity|petalbot|semrush|ahrefs|mj12|dotbot|yandex|baiduspider|applebot|dataforseo|facebookexternalhit|meta-externalagent|google-extended|bingpreview|seznam|sogou|qwant/i;
const EXPLORE = /^(\/[a-z]{2})?\/places\/explore\/?$/;

/** Where a crawler's request for an explorer address goes instead, or null to serve it. */
export function crawlerRedirect(
  pathname: string,
  search: string,
  userAgent: string,
): string | null {
  if (!search || search === "?" || !EXPLORE.test(pathname)) return null;
  return CRAWLER.test(userAgent) ? pathname : null;
}
const SLUG_REDIRECTS = worldSlugRedirects(COUNTRY_PACKS, WORLD);

/**
 * Puts every page request in a language: `/de/hire` renders German, `/hire`
 * English. API routes, Next's own files and static assets are never touched —
 * a webhook or a decision document has no language. A world-list slug of a
 * country Solon holds places for (`/places/united-states/wyoming`) answers
 * 308 to the pack's path, so one place has one page.
 */
export default function proxy(request: NextRequest) {
  const plain = crawlerRedirect(
    request.nextUrl.pathname,
    request.nextUrl.search,
    request.headers.get("user-agent") ?? "",
  );
  if (plain) {
    const url = request.nextUrl.clone();
    url.pathname = plain;
    url.search = "";
    return NextResponse.redirect(url, 301);
  }
  const target = redirectWorldSlug(request.nextUrl.pathname, SLUG_REDIRECTS);
  if (target) {
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url, 308);
  }
  return intl(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
