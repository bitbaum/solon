/**
 * A reader's pass: what tells a browser from a program that only downloads pages.
 *
 * Read from the web server's log on 2026-11-30 (forge-ops box-status): in forty
 * minutes 4,608 requests to this site were aborted unanswered. They came from
 * hundreds of addresses, each naming itself an ordinary browser ("Windows NT
 * 10.0 … Chrome"), and walked the law: every act, in every language, the
 * "propose a change" link of each article and the sign-in page behind it. That
 * is one scraper behind many addresses. It names no crawler, so the crawler
 * rules (proxy.ts) never applied to it, and no limit per address can: each
 * address asks a few times.
 *
 * What it does not do is run the page. So while the process is busy
 * (load-shed.ts), a request with no pass gets a page of a few hundred bytes
 * whose script works the pass out, keeps it as a cookie and loads the page
 * again. A browser is through after one reload it never sees; a downloader
 * gets the small page each time, which costs this process next to nothing.
 * While the process has time to spare nobody is asked for anything.
 *
 * The pass is `<nonce>.<answer>.<seal>`: the nonce is random, the seal is this
 * server's HMAC over nonce and day, and the answer is a small sum over the
 * nonce that the page's script computes. Reading the page is not enough to
 * have it; the script has to run (or be rewritten by hand, which is a bar a
 * general scraper does not clear). It is not a secret and not a login: it
 * protects the process, not the content.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const PASS_COOKIE = "solon_pass";
/** A pass is good for the day it was made and the next. */
const PASS_MAX_AGE_S = 2 * 86_400;

type Env = Record<string, string | undefined>;

const DAY_MS = 86_400_000;
const dayOf = (nowMs: number) => Math.floor(nowMs / DAY_MS);

// The secret every signed thing here uses; a process without one makes its own,
// and its passes end with it (a reader is simply asked once more).
// Kept on globalThis: the proxy and the server hook (explore-cap.ts) are bundled apart.
const own = globalThis as unknown as { solonPassSecret?: string };
const fallback = (own.solonPassSecret ??= randomBytes(32).toString("hex"));
const secretOf = (env: Env) => env.AUTH_SECRET || fallback;

const seal = (nonce: string, day: number, secret: string) =>
  createHmac("sha256", secret)
    .update(`solon-reader:${nonce}:${day}`)
    .digest("base64url")
    .slice(0, 22);

/** The sum the page's script computes over the nonce: the part that needs the script to run. */
export function answerOf(nonce: string): number {
  let sum = 7;
  for (let i = 0; i < nonce.length; i++)
    sum = (sum * 31 + nonce.charCodeAt(i) * (i + 3)) % 1_000_003;
  return sum;
}

/** What the page is given to work with: a fresh nonce and its seal for today. */
export function issue(
  nowMs: number = Date.now(),
  env: Env = process.env,
): { nonce: string; seal: string } {
  const nonce = randomBytes(9).toString("base64url");
  return { nonce, seal: seal(nonce, dayOf(nowMs), secretOf(env)) };
}

/** Whether a cookie value is a pass this server sealed today or yesterday, with the right answer. */
export function validPass(
  value: string | undefined,
  nowMs: number = Date.now(),
  env: Env = process.env,
): boolean {
  if (!value || value.length > 80) return false;
  const [nonce, answer, given, ...rest] = value.split(".");
  if (!nonce || !answer || !given || rest.length) return false;
  if (!/^[A-Za-z0-9_-]{8,20}$/.test(nonce) || !/^\d{1,7}$/.test(answer)) return false;
  if (Number(answer) !== answerOf(nonce)) return false;
  const today = dayOf(nowMs);
  return [today, today - 1].some((day) => {
    const expected = Buffer.from(seal(nonce, day, secretOf(env)));
    const got = Buffer.from(given);
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

/**
 * The script of the small page: the same sum as `answerOf`, the cookie, and the
 * page again. `replace`, so Back does not return to the small page. Where the
 * browser keeps no cookies the page is not loaded again by the script (that
 * would never end); the small page's own slow reload stays.
 */
export function passScript(issued: { nonce: string; seal: string }): string {
  return `(function(){var n=${JSON.stringify(issued.nonce)},s=7,i;for(i=0;i<n.length;i++)s=(s*31+n.charCodeAt(i)*(i+3))%1000003;document.cookie=${JSON.stringify(PASS_COOKIE)}+"="+n+"."+s+"."+${JSON.stringify(issued.seal)}+";path=/;max-age=${PASS_MAX_AGE_S};samesite=lax"+(location.protocol==="https:"?";secure":"");if(document.cookie.indexOf(${JSON.stringify(`${PASS_COOKIE}=`)})>=0)location.replace(location.href)})()`;
}
