import { describe, expect, it } from "vitest";
import {
  BUSY_WINDOW_MS,
  READER_WINDOW_MS,
  CRAWLER_BUSY,
  GUARD_MS,
  GUARD_PER_MINUTE,
  READER_BUSY,
  busyMeter,
  busyPage,
  busyShare,
  cameThroughWebServer,
  guardUntil,
  localeOfPath,
  shedFor,
  statusOf,
} from "../load-shed";

const at = (ms: number, active: number): { at: number; active: number; idle: number } => ({
  at: ms,
  active,
  idle: ms - active,
});

describe("the share of its time the process is working", () => {
  it("is active time over all time between two readings", () => {
    expect(busyShare(at(0, 0), at(1000, 250))).toBe(0.25);
    expect(busyShare(at(0, 0), at(1000, 1000))).toBe(1);
    expect(busyShare(at(0, 0), at(1000, 0))).toBe(0);
    // No time passed, or a clock that went backwards: nothing is claimed.
    expect(busyShare(at(500, 100), at(500, 100))).toBe(0);
  });

  it("says nothing until a whole window has passed (a process that just started)", () => {
    const m = busyMeter();
    m.record(at(0, 0));
    expect(m.share(at(BUSY_WINDOW_MS - 1, BUSY_WINDOW_MS - 1))).toBe(0);
    expect(m.share(at(BUSY_WINDOW_MS, BUSY_WINDOW_MS))).toBe(1);
    // The long window needs longer.
    expect(m.share(at(BUSY_WINDOW_MS, BUSY_WINDOW_MS), READER_WINDOW_MS)).toBe(0);
    expect(m.share(at(READER_WINDOW_MS, READER_WINDOW_MS), READER_WINDOW_MS)).toBe(1);
  });

  it("answers for two windows from one set of readings", () => {
    const m = busyMeter();
    // Idle for six seconds, then flat out for four.
    let active = 0;
    for (let t = 0; t <= 10_000; t += 250) {
      if (t > 6000) active += 250;
      m.record(at(t, active));
    }
    const now = at(10_000, active);
    expect(m.share(now, BUSY_WINDOW_MS)).toBe(1);
    expect(m.share(now, READER_WINDOW_MS)).toBeCloseTo(0.5, 1);
  });

  it("looks at the last window only: an old burst is forgotten, a present one is seen", () => {
    const m = busyMeter();
    // Ten seconds idle, read every 250 ms; then three seconds flat out.
    let active = 0;
    for (let t = 0; t <= 10_000; t += 250) m.record(at(t, active));
    expect(m.share(at(10_000, active))).toBe(0);
    for (let t = 10_250; t <= 13_000; t += 250) {
      active += 250;
      m.record(at(t, active));
    }
    expect(m.share(at(13_000, active))).toBeGreaterThan(0.9);
    // One heavy page of 400 ms in an otherwise idle window is not "busy".
    const calm = busyMeter();
    for (let t = 0; t <= 6000; t += 250) calm.record(at(t, t >= 3000 ? 400 : 0));
    expect(calm.share(at(6000, 400))).toBeLessThan(0.2);
  });
});

describe("who waits when it is busy", () => {
  const through = { proxied: true, pass: true };
  it("serves everybody while there is time to spare", () => {
    expect(shedFor({ busy: 0.2, busyLong: 0.2, crawler: true, ...through })).toBe("serve");
    expect(shedFor({ busy: 0.2, busyLong: 0.2, crawler: false, ...through })).toBe("serve");
  });

  it("asks crawlers to come back as soon as the last seconds were mostly work", () => {
    expect(shedFor({ busy: CRAWLER_BUSY, busyLong: 0, crawler: true, ...through })).toBe(
      "crawler-later",
    );
    expect(shedFor({ busy: CRAWLER_BUSY, busyLong: 0, crawler: false, ...through })).toBe("serve");
  });

  it("does not turn a reader away for one heavy page: busy now, but not for long", () => {
    expect(shedFor({ busy: 1, busyLong: 0.5, crawler: false, ...through })).toBe("serve");
    // Nor for a long stretch that has just ended.
    expect(shedFor({ busy: 0.3, busyLong: 0.97, crawler: false, ...through })).toBe("serve");
  });

  it("tells a new reader to try again when it has not been free for the whole long window", () => {
    expect(shedFor({ busy: 1, busyLong: READER_BUSY, crawler: false, ...through })).toBe(
      "reader-later",
    );
  });

  it("asks a request without a pass to earn one as soon as it is busy, and nobody while it is not", () => {
    const none = { proxied: true, pass: false, crawler: false };
    expect(shedFor({ busy: 0.2, busyLong: 0.2, ...none })).toBe("serve");
    expect(shedFor({ busy: CRAWLER_BUSY, busyLong: 0, ...none })).toBe("prove");
    expect(shedFor({ busy: 1, busyLong: 1, ...none })).toBe("prove");
    // The same moment, with a pass: served.
    expect(shedFor({ busy: CRAWLER_BUSY, busyLong: 0, ...none, pass: true })).toBe("serve");
  });

  it("never refuses the box's own check, however busy (a deploy's health check)", () => {
    expect(shedFor({ busy: 1, busyLong: 1, crawler: false, proxied: false, pass: false })).toBe(
      "serve",
    );
    expect(shedFor({ busy: 1, busyLong: 1, crawler: true, proxied: false, pass: false })).toBe(
      "serve",
    );
  });
});

describe("which requests are the box's own", () => {
  it("a visitor's address means the web server passed it on", () => {
    expect(cameThroughWebServer("203.0.113.9")).toBe(true);
    expect(cameThroughWebServer("2001:db8::1")).toBe(true);
    expect(cameThroughWebServer("203.0.113.9, 127.0.0.1")).toBe(true);
  });

  it("loopback is the box asking itself, in every spelling Next writes", () => {
    for (const own of ["127.0.0.1", "::1", "::ffff:127.0.0.1", "[::1]", "127.0.0.53", "localhost"])
      expect(cameThroughWebServer(own)).toBe(false);
  });

  it("no address at all is not a visitor either", () => {
    expect(cameThroughWebServer(null)).toBe(false);
    expect(cameThroughWebServer("")).toBe(false);
    expect(cameThroughWebServer(undefined)).toBe(false);
  });
});

describe("staying on guard", () => {
  const calm = { busy: 0.1, withoutPassLastMinute: 3 };
  it("goes up when the process is busy, or when requests without a pass come two a second", () => {
    expect(guardUntil(0, 1000, { ...calm, busy: CRAWLER_BUSY })).toBe(1000 + GUARD_MS);
    expect(guardUntil(0, 1000, { ...calm, withoutPassLastMinute: GUARD_PER_MINUTE })).toBe(
      1000 + GUARD_MS,
    );
    expect(guardUntil(0, 1000, calm)).toBe(0);
  });

  it("stays up through a quiet second and comes down ten minutes after the pressure ends", () => {
    const until = guardUntil(0, 1000, { ...calm, busy: 0.9 });
    // A second later the process is free: the guard is still up.
    expect(guardUntil(until, 2000, calm)).toBe(until);
    expect(2000 < until).toBe(true);
    // Pressure seen again pushes it out.
    expect(guardUntil(until, 60_000, { ...calm, busy: 0.9 })).toBe(60_000 + GUARD_MS);
  });

  it("on guard, a request without a pass earns one even while the process is free", () => {
    const none = { proxied: true, pass: false, crawler: false, busy: 0.05, busyLong: 0.05 };
    expect(shedFor({ ...none, guard: true })).toBe("prove");
    expect(shedFor({ ...none, guard: false })).toBe("serve");
    // A reader with a pass and a named crawler are not touched by the guard.
    expect(shedFor({ ...none, pass: true, guard: true })).toBe("serve");
    expect(shedFor({ ...none, crawler: true, guard: true })).toBe("serve");
    // Nor the box's own check.
    expect(shedFor({ ...none, proxied: false, guard: true })).toBe("serve");
  });
});

describe("the page a reader gets meanwhile", () => {
  it("is in the page's language and asks again by itself", () => {
    expect(localeOfPath("/de/law/place/bfs5192")).toBe("de");
    expect(localeOfPath("/law")).toBe("en");
    expect(localeOfPath("/delaware")).toBe("en");
    const de = busyPage("/de/law");
    expect(de).toContain('<html lang="de">');
    expect(de).toContain("ausgelastet");
    expect(de).toContain('http-equiv="refresh" content="5"');
    expect(busyPage("/ru/places")).toContain("перегружен");
  });

  it("is a 503 for a browser, and a 200 only for a script that does not ask for HTML", () => {
    expect(statusOf("prove", "text/html,application/xhtml+xml")).toBe(503);
    expect(statusOf("prove")).toBe(503);
    expect(statusOf("reader-later", "text/html")).toBe(503);
    expect(statusOf("prove", "*/*")).toBe(200);
  });

  it("fetches nothing more from the busy process", () => {
    const page = busyPage("/");
    expect(page).not.toMatch(/<script|<link|src=|href=/);
    expect(page).toContain("noindex");
    // With a pass to earn, the script is in the page itself: still nothing to fetch.
    const proving = busyPage("/", "void 0");
    expect(proving).toContain("<script>void 0</script>");
    expect(proving).not.toMatch(/<link|src=|href=/);
  });
});
