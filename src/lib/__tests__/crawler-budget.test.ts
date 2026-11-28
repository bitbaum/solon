import { describe, expect, it } from "vitest";
import { crawlerMayRender, tokenBucket } from "../crawler-budget";

describe("the crawler budget", () => {
  it("lets a burst through, then refuses until it refills", () => {
    const b = tokenBucket(3, 5);
    const at = 1_000_000;
    const first = Array.from({ length: 8 }, () => b.take(at));
    expect(first.filter(Boolean)).toHaveLength(5);
    expect(b.take(at)).toBe(false);
    // One second later three pages more, no more.
    const later = Array.from({ length: 5 }, () => b.take(at + 1000));
    expect(later.filter(Boolean)).toHaveLength(3);
  });

  it("holds a steady rate over a long crawl", () => {
    const b = tokenBucket(3, 20);
    let served = 0;
    // 50 requests a second for 60 seconds.
    for (let ms = 0; ms < 60_000; ms += 20) if (b.take(ms)) served++;
    expect(served).toBeGreaterThanOrEqual(3 * 60);
    expect(served).toBeLessThanOrEqual(3 * 60 + 20 + 1);
  });

  it("never saves more than the burst while idle", () => {
    const b = tokenBucket(3, 4);
    b.take(0);
    const served = Array.from({ length: 10 }, () => b.take(3_600_000)).filter(Boolean).length;
    expect(served).toBe(4);
  });

  it("uses the budget it is given", () => {
    const b = tokenBucket(1, 1);
    expect(crawlerMayRender(0, b)).toBe(true);
    expect(crawlerMayRender(0, b)).toBe(false);
  });
});
