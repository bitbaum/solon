/**
 * Per-address and per-crawler limits on the routes that cost the most.
 *
 * 2026-12-03: 22,000 requests in under three hours, 69 % from bots; one crawler address asked
 * for 7,000 law pages. The crawler budget (crawler-budget.ts) is one bucket for all crawlers
 * together, so a single one could take all of it, and nothing limited an address that calls
 * itself a browser. Here each address has its own token bucket on heavy routes (law pages, the
 * explorer, the statistics, the open API, the image optimizer), and each named crawler has
 * one too. A refused request gets 429 with Retry-After. The maps are bounded: a scan from a
 * million addresses forgets the least recently seen, it does not grow.
 */
import { tokenBucket, type Budget } from "./crawler-budget";

const num = (raw: string | undefined, fallback: number): number => {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export type HeavyKind = "page" | "api" | "image";

/** Tokens a second and burst, per address, by kind of route (SOLON_HEAVY_*). */
export const PER_ADDRESS: Record<HeavyKind, { perSecond: number; burst: number }> = {
  page: { perSecond: num(process.env.SOLON_HEAVY_PAGE_RPS, 2), burst: 40 },
  api: { perSecond: num(process.env.SOLON_HEAVY_API_RPS, 1), burst: 20 },
  image: { perSecond: num(process.env.SOLON_HEAVY_IMAGE_RPS, 5), burst: 60 },
};
/** Per named crawler, all its addresses together. */
export const PER_CRAWLER = { perSecond: num(process.env.SOLON_HEAVY_CRAWLER_RPS, 1), burst: 20 };
export const HEAVY_RETRY_AFTER_S = 30;
export const MAX_KEYS = 5_000;

/** Which kind of heavy route a path is, or null for a light one. Pure. */
export function heavyKind(pathname: string): HeavyKind | null {
  if (pathname === "/_next/image") return "image";
  if (pathname.startsWith("/api/v1/")) return "api";
  if (/^(\/[a-z]{2})?\/(law|places|statistics)(\/|$)/.test(pathname)) return "page";
  return null;
}

/** Token buckets by key, the least recently used dropped past `max`. */
export function bucketMap(perSecond: number, burst: number, max = MAX_KEYS) {
  const buckets = new Map<string, Budget>();
  return {
    take(key: string, nowMs: number): boolean {
      let bucket = buckets.get(key);
      if (bucket) buckets.delete(key);
      else bucket = tokenBucket(perSecond, burst);
      buckets.set(key, bucket); // most recently used goes last
      while (buckets.size > max) buckets.delete(buckets.keys().next().value!);
      return bucket.take(nowMs);
    },
    size: () => buckets.size,
  };
}

/** The address Caddy saw: the first of X-Forwarded-For. */
export function addressOf(forwardedFor: string | null | undefined): string {
  return (forwardedFor ?? "").split(",")[0]!.trim().toLowerCase();
}

/** A crawler's name, from its user agent: the token it calls itself by, or null. */
export function crawlerName(userAgent: string, pattern: RegExp): string | null {
  const m = pattern.exec(userAgent);
  return m ? m[0].toLowerCase().replace(/[^a-z0-9]/g, "") || "crawler" : null;
}

const state = globalThis as unknown as {
  solonHeavy?: {
    address: Record<HeavyKind, ReturnType<typeof bucketMap>>;
    crawler: ReturnType<typeof bucketMap>;
  };
};
const own = () =>
  (state.solonHeavy ??= {
    address: {
      page: bucketMap(PER_ADDRESS.page.perSecond, PER_ADDRESS.page.burst),
      api: bucketMap(PER_ADDRESS.api.perSecond, PER_ADDRESS.api.burst),
      image: bucketMap(PER_ADDRESS.image.perSecond, PER_ADDRESS.image.burst),
    },
    crawler: bucketMap(PER_CRAWLER.perSecond, PER_CRAWLER.burst, 200),
  });

/**
 * Whether a request on a heavy route may go on. `address` is empty for the box's own checks
 * (never limited); `crawler` is the named crawler, if any.
 */
export function heavyMayServe(
  kind: HeavyKind,
  address: string,
  crawler: string | null,
  nowMs: number = Date.now(),
): boolean {
  if (!address) return true;
  const heavy = own();
  const byAddress = heavy.address[kind].take(address, nowMs);
  const byCrawler = crawler ? heavy.crawler.take(crawler, nowMs) : true;
  return byAddress && byCrawler;
}
