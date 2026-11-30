/**
 * What this process was asked for and what it did about it, counted, so the
 * health check can say it. On 2026-11-30 the site was saturated for hours and
 * the only way to learn why was the web server's error log, read through a job
 * on another machine; how many requests arrived, and how many carried a
 * reader's pass, could not be read anywhere. Counted in memory, in ten-second
 * slots, for the last five minutes; nothing about any one request is kept.
 */

/** What became of a page request (load-shed.ts `Shed`, plus the crawler budget's refusal). */
export type Outcome = "served" | "prove" | "reader-later" | "crawler-later";

export interface Counts {
  served: number;
  /** Of those served: with a reader's pass, and from a named crawler. */
  servedWithPass: number;
  servedCrawler: number;
  prove: number;
  readerLater: number;
  crawlerLater: number;
}

const empty = (): Counts => ({
  served: 0,
  servedWithPass: 0,
  servedCrawler: 0,
  prove: 0,
  readerLater: 0,
  crawlerLater: 0,
});

export const SLOT_MS = 10_000;
export const KEEP_MS = 5 * 60_000;

/** Counts in slots of time. Pure but for the clock it is handed. */
export function counter(slotMs = SLOT_MS, keepMs = KEEP_MS) {
  const slots = new Map<number, Counts>();
  return {
    record(nowMs: number, outcome: Outcome, who: { pass: boolean; crawler: boolean }) {
      const slot = Math.floor(nowMs / slotMs);
      let counts = slots.get(slot);
      if (!counts) {
        counts = empty();
        slots.set(slot, counts);
        for (const key of slots.keys()) if ((slot - key) * slotMs > keepMs) slots.delete(key);
      }
      if (outcome === "served") {
        counts.served++;
        if (who.pass) counts.servedWithPass++;
        if (who.crawler) counts.servedCrawler++;
      } else if (outcome === "prove") counts.prove++;
      else if (outcome === "reader-later") counts.readerLater++;
      else counts.crawlerLater++;
    },
    /** The sum over the last `windowMs`, whole slots only (the current, unfinished slot is left out). */
    over(nowMs: number, windowMs: number): Counts {
      const current = Math.floor(nowMs / slotMs);
      const sum = empty();
      for (const [slot, counts] of slots) {
        if (slot >= current || (current - slot) * slotMs > windowMs) continue;
        for (const key of Object.keys(sum) as (keyof Counts)[]) sum[key] += counts[key];
      }
      return sum;
    },
  };
}

const state = globalThis as unknown as { solonLoadCount?: ReturnType<typeof counter> };
const own = () => (state.solonLoadCount ??= counter());

/** Count one page request's outcome. */
export function countRequest(outcome: Outcome, who: { pass: boolean; crawler: boolean }): void {
  own().record(Date.now(), outcome, who);
}

/** The last minute and the last five, for the health check. */
export function requestCounts(nowMs: number = Date.now()): {
  lastMinute: Counts;
  lastFiveMinutes: Counts;
} {
  return { lastMinute: own().over(nowMs, 60_000), lastFiveMinutes: own().over(nowMs, KEEP_MS) };
}
