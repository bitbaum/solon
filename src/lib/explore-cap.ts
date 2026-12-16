/**
 * No more than a few explorer pages are drawn at once, by anyone (explore-gate.ts says why).
 * A reader's pass does not lift it: a headless browser that runs the page's script earns one.
 *
 * It sits on Node's HTTP server, in front of Next, because only there is it known when a
 * response is over, and only there can one be refused with a status and no work done: the
 * proxy returns before the page is drawn, and a page cannot send 503. Installed by
 * instrumentation.ts. The box's own checks (loopback) are neither counted nor refused.
 */
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { hasFilters, isExplorePath } from "./explore-gate";
import { busyPage, cameThroughWebServer, READER_RETRY_AFTER_S } from "./load-shed";
import { PASS_COOKIE, validPass } from "./reader-pass";

const num = (raw: string | undefined, fallback: number): number => {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

/** Explorer requests in hand at once (SOLON_EXPLORE_CONCURRENCY). */
export const EXPLORE_CONCURRENCY = num(process.env.SOLON_EXPLORE_CONCURRENCY, 3);
/** A reader who leaves does not stop the drawing, so their place is held this much longer. */
export const ABANDONED_HOLD_MS = 3000;

/** A fixed number of places. `take` answers with the way to give one back, or null when full. */
export function slots(max: number) {
  let used = 0;
  return {
    take(): (() => void) | null {
      if (used >= max) return null;
      used += 1;
      let held = true;
      return () => {
        if (held) used -= 1;
        held = false;
      };
    },
    used: () => used,
  };
}

const passOf = (cookies: string | undefined): string | undefined =>
  cookies
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${PASS_COOKIE}=`))
    ?.slice(PASS_COOKIE.length + 1);

/** Whether this request is one the explorer would be drawn for. */
export function needsSlot(req: Pick<IncomingMessage, "url" | "headers">): boolean {
  const forwarded = req.headers["x-forwarded-for"];
  if (!cameThroughWebServer(Array.isArray(forwarded) ? forwarded[0] : forwarded)) return false;
  const url = req.url ?? "";
  const mark = url.indexOf("?");
  if (!isExplorePath(mark < 0 ? url : url.slice(0, mark))) return false;
  // Filtered and without a pass, the proxy answers with the small page: nothing to hold.
  return mark < 0 || !hasFilters(url.slice(mark)) || validPass(passOf(req.headers.cookie));
}

/**
 * Takes a place for a request that needs one and gives it back when the response closes,
 * however it closes. Full: answers 503 itself and returns true, and nothing else runs.
 */
export function refusedOverCap(
  req: IncomingMessage,
  res: ServerResponse,
  places: ReturnType<typeof slots>,
): boolean {
  if (!needsSlot(req)) return false;
  const release = places.take();
  if (!release) {
    res.writeHead(503, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": String(READER_RETRY_AFTER_S),
      "X-Robots-Tag": "noindex",
    });
    res.end(busyPage((req.url ?? "").split("?")[0]!));
    return true;
  }
  res.once("close", () => {
    if (res.writableFinished) release();
    else setTimeout(release, ABANDONED_HOLD_MS).unref?.();
  });
  return false;
}

const state = globalThis as unknown as { solonExploreCap?: boolean };

/** Puts the cap in front of every HTTP server in this process, once. */
export function installExploreCap(max: number = EXPLORE_CONCURRENCY): void {
  if (state.solonExploreCap) return;
  state.solonExploreCap = true;
  const places = slots(max);
  const emit = http.Server.prototype.emit;
  http.Server.prototype.emit = function (this: http.Server, event: string, ...args: unknown[]) {
    if (event === "request") {
      const [req, res] = args as [IncomingMessage, ServerResponse];
      if (refusedOverCap(req, res, places)) return true;
    }
    return emit.call(this, event, ...args);
  } as typeof emit;
}
