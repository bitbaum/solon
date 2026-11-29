/**
 * How many pages crawlers may have rendered, all of them together. Solon is one
 * Node process; a page takes about 100 ms to render. On 2026-11-28 the site
 * stopped answering three times (from 09:15, 18:05 and 18:55 UTC) while the
 * process was alive: even the favicon took 4 s, so every request was waiting
 * behind others. The sitemap lists over 50,000 acts and the places add
 * thousands more, so crawlers alone can ask for more pages a second than the
 * process can draw. People are never limited; crawlers above the budget get
 * 429 with Retry-After, which the large search engines answer by slowing down.
 */

/** A token bucket: `perSecond` refilled continuously, at most `burst` saved up. */
export interface Budget {
  /** True when one more page may be served now; takes a token if so. */
  take(nowMs: number): boolean;
}

export function tokenBucket(perSecond: number, burst: number): Budget {
  let tokens = burst;
  let last: number | null = null;
  return {
    take(nowMs) {
      if (last !== null) tokens = Math.min(burst, tokens + ((nowMs - last) / 1000) * perSecond);
      last = nowMs;
      if (tokens < 1) return false;
      tokens -= 1;
      return true;
    },
  };
}

function numberFrom(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Pages a second for every crawler together (SOLON_CRAWLER_RPS), and the burst it may save. */
// One a second, not three: measured on the box on 2026-11-29, 317 pages six at
// a time took 121 s, about 2.6 pages a second for everyone. Three a second for
// crawlers was the whole server; one leaves most of it to readers.
export const CRAWLER_PAGES_PER_SECOND = numberFrom(process.env.SOLON_CRAWLER_RPS, 1);
export const CRAWLER_BURST = numberFrom(process.env.SOLON_CRAWLER_BURST, 10);
/** Seconds a refused crawler is asked to wait. */
export const CRAWLER_RETRY_AFTER_S = 30;

const shared = tokenBucket(CRAWLER_PAGES_PER_SECOND, CRAWLER_BURST);

/** Whether a crawler's page request is within the shared budget now. */
export function crawlerMayRender(nowMs: number = Date.now(), budget: Budget = shared): boolean {
  return budget.take(nowMs);
}
