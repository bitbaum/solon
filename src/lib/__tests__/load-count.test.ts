import { describe, expect, it } from "vitest";
import { counter } from "../load-count";

const reader = { pass: false, crawler: false };

describe("what the process was asked for, counted", () => {
  it("sums whole slots of the window and leaves the unfinished one out", () => {
    const c = counter();
    c.record(5_000, "served", reader); // slot 0
    c.record(15_000, "served", { pass: true, crawler: false }); // slot 1
    c.record(16_000, "prove", reader);
    c.record(25_000, "reader-later", reader); // slot 2, still running at 29 s
    const sum = c.over(29_000, 60_000);
    expect(sum).toMatchObject({ served: 2, servedWithPass: 1, prove: 1, readerLater: 0 });
  });

  it("tells a pass and a named crawler apart among the served", () => {
    const c = counter();
    c.record(1_000, "served", { pass: true, crawler: false });
    c.record(2_000, "served", { pass: false, crawler: true });
    c.record(3_000, "served", reader);
    c.record(4_000, "crawler-later", { pass: false, crawler: true });
    expect(c.over(10_000, 60_000)).toEqual({
      served: 3,
      servedWithPass: 1,
      servedCrawler: 1,
      prove: 0,
      readerLater: 0,
      crawlerLater: 1,
    });
  });

  it("forgets what is older than the window, and drops old slots", () => {
    const c = counter();
    c.record(1_000, "served", reader);
    c.record(400_000, "prove", reader);
    expect(c.over(410_000, 60_000)).toMatchObject({ served: 0, prove: 1 });
    expect(c.over(410_000, 5 * 60_000)).toMatchObject({ served: 0, prove: 1 });
    expect(c.over(1_000_000, 60_000)).toMatchObject({ served: 0, prove: 0 });
  });
});
