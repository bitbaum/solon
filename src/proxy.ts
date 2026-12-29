import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_PACKS } from "@/lib/config/places/countries";
import { WORLD } from "@/lib/config/world";
import { redirectWorldSlug, worldSlugRedirects } from "@/lib/places/world-slug-redirects";
import { routing } from "./i18n/routing";
import { CRAWLER_RETRY_AFTER_S, crawlerMayRender } from "@/lib/crawler-budget";
import {
  busyPage,
  cameThroughWebServer,
  currentBusy,
  onGuard,
  READER_RETRY_AFTER_S,
  shedFor,
  statusOf,
} from "@/lib/load-shed";
import { countRequest, requestCounts } from "@/lib/load-count";
import { isEntryPage } from "@/lib/entry-pages";
import { hasFilters, isExplorePath } from "@/lib/explore-gate";
import {
  HEAVY_RETRY_AFTER_S,
  addressOf,
  crawlerName,
  heavyKind,
  heavyMayServe,
} from "@/lib/heavy-limit";
import { PASS_COOKIE, issue, passScript, validPass } from "@/lib/reader-pass";

const intl = createMiddleware(routing);

/**
 * Crawlers, by what they call themselves. The commune explorer takes any two columns, a sort
 * and a commune to mark, and pages link to it with all of them: over 200,000 addresses, each
 * drawing every commune. Crawlers walking them kept the server too busy to answer anyone
 * (2026-11-28). A crawler asking for one is sent to the explorer's plain address, which is the
 * same page for indexing; people keep every address.
 *
 * Link previews are fetchers too, and they run no script: while the guard is up
 * (load-shed.ts) a request without a reader's pass gets the small "busy" page,
 * so a fetcher named nowhere here made every shared link a "Solon is busy" card
 * (2026-12-18: WhatsApp, which Signal also names itself, got it while the
 * process was 6 % busy). Named here, they share the crawlers' budget of pages a
 * second instead, as Slack, iMessage, X, LinkedIn and Telegram already did.
 */
const CRAWLER =
  /bot\b|bot\/|crawl|spider|slurp|bytespider|gptbot|claudebot|claude-web|ccbot|amazonbot|perplexity|petalbot|semrush|ahrefs|mj12|dotbot|yandex|baiduspider|applebot|dataforseo|facebookexternalhit|meta-externalagent|google-extended|bingpreview|seznam|sogou|qwant|whatsapp|skypeuripreview|mastodon\/|iframely|embedly/i;

/** Where a crawler's request for an explorer address goes instead, or null to serve it. */
export function crawlerRedirect(
  pathname: string,
  search: string,
  userAgent: string,
): string | null {
  if (!search || search === "?" || !isExplorePath(pathname)) return null;
  return CRAWLER.test(userAgent) ? pathname : null;
}
/** The open API and the image optimizer are limited here but never given a language. */
const pageRoute = (pathname: string) =>
  !pathname.startsWith("/api/") && pathname !== "/_next/image";
const SLUG_REDIRECTS = worldSlugRedirects(COUNTRY_PACKS, WORLD);

/**
 * Puts every page request in a language: `/de/hire` renders German, `/hire`
 * English. API routes, Next's own files and static assets are never touched —
 * a webhook or a decision document has no language. A world-list slug of a
 * country Solon holds places for (`/places/united-states/wyoming`) answers
 * 308 to the pack's path, so one place has one page.
 */
export default function proxy(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") ?? "";
  // Heavy routes have a bucket per address and per named crawler (heavy-limit.ts); the box's own
  // checks (loopback) have none. The open API and the image optimizer are matched only for this.
  const kind = heavyKind(request.nextUrl.pathname);
  if (kind) {
    const forwarded = request.headers.get("x-forwarded-for");
    const address = cameThroughWebServer(forwarded) ? addressOf(forwarded) : "";
    if (!heavyMayServe(kind, address, crawlerName(userAgent, CRAWLER))) {
      return new NextResponse("Too many requests; please slow down.", {
        status: 429,
        headers: { "Retry-After": String(HEAVY_RETRY_AFTER_S), "Cache-Control": "no-store" },
      });
    }
  }
  if (!pageRoute(request.nextUrl.pathname)) return NextResponse.next();
  // Crawlers share one budget of pages a second; people are never limited
  // (src/lib/crawler-budget.ts). robots.txt, sitemaps and assets are outside
  // this matcher, so a refused crawler can still read where to come back.
  const crawler = CRAWLER.test(userAgent);
  // And when the process itself is behind, it says so rather than queueing:
  // crawlers first, then readers, never the box's own checks (load-shed.ts).
  const pass = validPass(request.cookies.get(PASS_COOKIE)?.value);
  const proxied = cameThroughWebServer(request.headers.get("x-forwarded-for"));
  const load = currentBusy();
  // Under pressure the guard stays up for a while: a request without a pass
  // earns one even in a second when the process happens to be free.
  const lastMinute = requestCounts().lastMinute;
  const guard = onGuard({
    busy: load.busy,
    withoutPassLastMinute:
      lastMinute.prove + lastMinute.served - lastMinute.servedWithPass - lastMinute.servedCrawler,
  });
  // A filtered explorer address is drawn only with a pass, busy or not (explore-gate.ts). The
  // small page earns one and loads the same address again, filters and all. Named crawlers are
  // sent to the plain address further down.
  const { pathname, search } = request.nextUrl;
  const gated = proxied && !pass && !crawler && isExplorePath(pathname) && hasFilters(search);
  // A page built ahead of time costs nothing worth refusing a person for (entry-pages.ts).
  const shed = gated
    ? "prove"
    : !crawler && isEntryPage(pathname)
      ? "serve"
      : shedFor({ ...load, crawler, proxied, pass, guard });
  const refusedCrawler = shed === "crawler-later" || (crawler && !crawlerMayRender());
  // Counted for the health check (load-count.ts); the box's own checks are not traffic.
  if (proxied)
    countRequest(refusedCrawler ? "crawler-later" : shed === "serve" ? "served" : shed, {
      pass,
      crawler,
    });
  if (refusedCrawler) {
    return new NextResponse("Too many requests from crawlers; please retry later.", {
      status: 429,
      headers: { "Retry-After": String(CRAWLER_RETRY_AFTER_S), "Cache-Control": "no-store" },
    });
  }
  if (shed === "reader-later" || shed === "prove") {
    // Without a pass the page carries the script that earns one (reader-pass.ts).
    const script = shed === "prove" ? passScript(issue()) : "";
    const status = statusOf(shed, request.headers.get("accept"));
    // Without script or cookies the filtered page is out of reach; the plain one is not.
    const plainHref = gated ? pathname : "";
    return new NextResponse(busyPage(pathname, script, undefined, plainHref), {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        // The small page must never be kept or listed as the page it stands in for.
        "X-Robots-Tag": "noindex",
        ...(status === 503 ? { "Retry-After": String(READER_RETRY_AFTER_S) } : {}),
      },
    });
  }
  const plain = crawlerRedirect(request.nextUrl.pathname, request.nextUrl.search, userAgent);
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
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)", "/api/v1/:path*", "/_next/image"],
};
