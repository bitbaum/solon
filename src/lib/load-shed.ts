/**
 * When the one process falls behind, it says so instead of making everybody wait.
 *
 * Solon is one Node process. On 2026-11-30 05:17 UTC it had been at 147 % CPU
 * since its start sixteen minutes earlier, with seven connections open, no
 * database query over five seconds, and no page answered, health included; the
 * reconciler's restart changed nothing. A budget of pages a second
 * (crawler-budget.ts) does not see that: it admits one page a second however
 * long each takes, and an act of a thousand articles takes many seconds.
 *
 * So the process measures itself: the share of the last seconds its event
 * loop spent working. Mostly working, crawlers are told to come back later.
 * Never free, a new reader's page is answered at once with "busy, try again
 * in a few seconds" (and the browser does, by itself) rather than queued behind
 * work that will not finish in time. Requests that do not come through the web
 * server (the box's own health check after a deploy: `cameThroughWebServer`) are never refused, so a
 * release is judged on whether it works, not on who is visiting.
 */
import { performance } from "node:perf_hooks";

/** One reading of the event loop's clock: how long it has worked and how long it has waited, in ms. */
export interface Reading {
  at: number;
  active: number;
  idle: number;
}

/** The share of the time between two readings that the process spent working: 0 idle, 1 never free. Pure. */
export function busyShare(older: Reading, newer: Reading): number {
  const active = newer.active - older.active;
  const idle = newer.idle - older.idle;
  const total = active + idle;
  if (!(total > 0)) return 0;
  return Math.min(1, Math.max(0, active / total));
}

/** Crawlers are judged on the last three seconds: they lose nothing by coming back. */
export const BUSY_WINDOW_MS = 3000;
/**
 * Readers are judged on the last eight: one cold, heavy page keeps the process
 * working for a few seconds, and that is no reason to turn the next reader away.
 */
export const READER_WINDOW_MS = 8000;

/** Keeps readings for the longest window and answers with the share over the one asked for. */
export function busyMeter(keepMs = READER_WINDOW_MS) {
  let readings: Reading[] = [];
  return {
    record(reading: Reading) {
      readings.push(reading);
      // The oldest kept is the last one at least `keepMs` old, so any shorter window is covered.
      while (readings.length > 1 && reading.at - readings[1]!.at >= keepMs) readings.shift();
    },
    /** The share between `now` and the newest reading at least `windowMs` old; 0 until one exists. */
    share(now: Reading, windowMs = BUSY_WINDOW_MS): number {
      let from: Reading | null = null;
      for (const r of readings) {
        if (now.at - r.at >= windowMs) from = r;
        else break;
      }
      return from ? busyShare(from, now) : 0;
    },
  };
}

function shareFrom(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Working this share of the time, crawlers wait (SOLON_CRAWLER_BUSY). Low on
 * purpose: a crawler loses nothing by coming back in half a minute.
 */
export const CRAWLER_BUSY = shareFrom(process.env.SOLON_CRAWLER_BUSY, 0.6);
/**
 * Working this share of the time, a new reader is told to try again
 * (SOLON_READER_BUSY). Measured on a production build: 240 heavy pages forty
 * at a time held this at 1 for half a minute; a late timer never exceeded a
 * fraction of a second meanwhile, which is why lateness is not the measure.
 */
export const READER_BUSY = shareFrom(process.env.SOLON_READER_BUSY, 0.95);
/** Seconds a refused reader's browser waits before it asks again. */
export const READER_RETRY_AFTER_S = 5;

/**
 * Whether a request came through the web server, from the address it carries
 * in X-Forwarded-For. The web server (Caddy) writes the visitor's address
 * there. Next writes one too when there is none: the socket's own, which for
 * the box's health check (curl on the same machine) is loopback. So the header
 * being there says nothing, and what it holds says everything: solon#650's
 * deploy was rolled back on 2026-11-30 because the box's check, taken for a
 * visitor, got the busy page (RESULT http=503).
 */
export function cameThroughWebServer(forwardedFor: string | null | undefined): boolean {
  const first = (forwardedFor ?? "").split(",")[0]!.trim().toLowerCase();
  if (!first) return false;
  const address = first.replace(/^\[|\]$/g, "").replace(/^::ffff:/, "");
  return !(address === "::1" || address === "localhost" || /^127\./.test(address));
}

/**
 * "prove": the process is busy and this request carries no reader's pass
 * (reader-pass.ts); it gets the small page whose script earns one.
 */
export type Shed = "serve" | "crawler-later" | "reader-later" | "prove";

/** What to do with a page request, from the share of its time the process is working. Pure. */
export function shedFor(input: {
  /** Over the last BUSY_WINDOW_MS. */
  busy: number;
  /** Over the last READER_WINDOW_MS. */
  busyLong: number;
  crawler: boolean;
  /** Came through the web server (`cameThroughWebServer`); the box's own checks did not. */
  proxied: boolean;
  /** Carries a valid reader's pass: a browser that ran the small page once. */
  pass: boolean;
  /** On guard (see `guardUntil`): requests without a pass earn one whatever the load is this second. */
  guard?: boolean;
}): Shed {
  if (!input.proxied) return "serve";
  if (input.crawler) return input.busy >= CRAWLER_BUSY ? "crawler-later" : "serve";
  // Busy or on guard, and no pass: a downloader that names itself a browser is
  // turned away where a named crawler is; a browser earns the pass in one reload.
  if (!input.pass && (input.guard || input.busy >= CRAWLER_BUSY)) return "prove";
  // Both: saturated for the whole long window, and still saturated now.
  return input.busyLong >= READER_BUSY && input.busy >= READER_BUSY ? "reader-later" : "serve";
}

/**
 * Once under pressure, the guard stays up this long after the pressure was last seen.
 *
 * Measured live on 2026-11-30 with the pass asked for only while busy: 1,900 to
 * 2,400 requests a minute without a pass and none with one (the scraper runs no
 * script), yet the process stayed 70 % busy. Each time the load dipped under
 * the mark, the next requests without a pass were served, about 50 heavy pages
 * a minute, and that was the load. A threshold alone hands the scraper
 * whatever capacity is free.
 */
export const GUARD_MS = 10 * 60_000;
/** This many requests a minute without a pass is pressure by itself (SOLON_GUARD_PER_MINUTE): two a second. */
export const GUARD_PER_MINUTE = shareFrom(process.env.SOLON_GUARD_PER_MINUTE, 120);

/** Until when the guard is up, given until when it was and what is seen now. Pure. */
export function guardUntil(
  previous: number,
  nowMs: number,
  seen: { busy: number; withoutPassLastMinute: number },
): number {
  const pressure = seen.busy >= CRAWLER_BUSY || seen.withoutPassLastMinute >= GUARD_PER_MINUTE;
  return pressure ? nowMs + GUARD_MS : previous;
}

const TICK_MS = 250;
const state = globalThis as unknown as {
  solonBusy?: ReturnType<typeof busyMeter>;
  solonGuardUntil?: number;
};

/** Whether the guard is up now, after taking in what is seen now. */
export function onGuard(seen: { busy: number; withoutPassLastMinute: number }): boolean {
  const now = Date.now();
  state.solonGuardUntil = guardUntil(state.solonGuardUntil ?? 0, now, seen);
  return now < state.solonGuardUntil;
}

/** Whether the guard is up, without changing it (the health check). */
export function guardIsUp(): boolean {
  return Date.now() < (state.solonGuardUntil ?? 0);
}

const reading = (): Reading => {
  const elu = performance.eventLoopUtilization();
  return { at: performance.now(), active: elu.active, idle: elu.idle };
};

/** This process's meter, with its timer started once. */
function meter() {
  if (state.solonBusy) return state.solonBusy;
  const own = busyMeter();
  state.solonBusy = own;
  own.record(reading());
  const timer = setInterval(() => own.record(reading()), TICK_MS);
  timer.unref?.();
  return own;
}

/** The share of its time this process spent working, over the short and the long window. */
export function currentBusy(): { busy: number; busyLong: number } {
  const own = meter();
  const now = reading();
  return { busy: own.share(now, BUSY_WINDOW_MS), busyLong: own.share(now, READER_WINDOW_MS) };
}

/**
 * The status the small page is sent with: 503 with Retry-After, never 200 (2026-12-02: a
 * "busy" page served as 200 is cached, indexed and counted as the page by anything that does
 * not run the script). The one exception is a request that does not ask for HTML at all
 * (no text/html in Accept, as curl, deploy and uptime scripts send): it is told 200, because the process
 * is up and answering. solon#651's deploy was marked failed while its release was live
 * ("did not return 2xx/3xx after deploy (last: 503)", 2026-11-30). /api/health is outside the
 * proxy's matcher and is always 200. Browsers still run the page's script and refresh by
 * themselves on a 503.
 */
export function statusOf(shed: "prove" | "reader-later", accept?: string | null): 200 | 503 {
  if (shed === "prove" && accept != null && !/text\/html/i.test(accept)) return 200;
  return 503;
}

const BUSY_WORDS: Record<string, { title: string; text: string; plain: string }> = {
  en: {
    title: "Solon is busy",
    text: "Many pages are being asked for at once. This page loads by itself in a few seconds.",
    plain: "Open the explorer without filters",
  },
  de: {
    title: "Solon ist gerade ausgelastet",
    text: "Es werden viele Seiten gleichzeitig abgerufen. Diese Seite lädt in wenigen Sekunden von selbst.",
    plain: "Ohne Filter öffnen",
  },
  fr: {
    title: "Solon est très sollicité",
    text: "Beaucoup de pages sont demandées en même temps. Cette page se charge d'elle-même dans quelques secondes.",
    plain: "Ouvrir sans les filtres",
  },
  it: {
    title: "Solon è molto richiesto",
    text: "Molte pagine vengono richieste contemporaneamente. Questa pagina si carica da sola tra pochi secondi.",
    plain: "Apri senza filtri",
  },
  ru: {
    title: "Solon сейчас перегружен",
    text: "Одновременно запрашивается много страниц. Эта страница загрузится сама через несколько секунд.",
    plain: "Открыть без фильтров",
  },
};

/** The language of a page address ("/de/law" is German; no prefix is English). */
export function localeOfPath(pathname: string): string {
  const first = pathname.split("/")[1] ?? "";
  return first in BUSY_WORDS ? first : "en";
}

/**
 * The page a reader gets while the process is behind: short, in their
 * language, and it asks again by itself. Nothing to fetch, no stylesheet: it
 * must cost the busy process nothing more.
 */
export function busyPage(
  pathname: string,
  /** The script that earns a reader's pass (reader-pass.ts `passScript`), for a request without one. */
  script = "",
  retryAfterS = READER_RETRY_AFTER_S,
  /** A way on for a reader the script cannot let through: the same page without its filters. */
  plainHref = "",
): string {
  const locale = localeOfPath(pathname);
  const words = BUSY_WORDS[locale]!;
  const run = script ? `<script>${script}</script>` : "";
  const plain = plainHref ? `<p><a href="${plainHref}">${words.plain}</a></p>` : "";
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="${retryAfterS}"><meta name="robots" content="noindex"><title>${words.title}</title></head><body><main><h1>${words.title}</h1><p>${words.text}</p>${plain}</main>${run}</body></html>`;
}
