/**
 * Which requests for the commune explorer are the expensive ones.
 *
 * 2026-12-10: 42,000 requests in under an hour for filtered explorer addresses, from 23,700
 * addresses, about one each, under ordinary browser names. No per-address limit and no crawler
 * rule sees that, and the renders that got through kept the process from answering its health
 * check. So a filtered address is rendered only for a reader who carries a pass (proxy.ts),
 * and no more than a few explorer pages are drawn at once, pass or not (explore-cap.ts).
 * Both decide with the two functions here, so they cannot disagree.
 */
const EXPLORE = /^(\/[a-z]{2})?\/places\/explore\/?$/;

/** Whether a path is the explorer, in any language. A percent-encoded letter is still the letter. */
export function isExplorePath(pathname: string): boolean {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // A broken escape names no page; judge it as written.
  }
  return EXPLORE.test(path);
}

/** Whether a query string chooses anything. `_rsc` is Next's own, on every in-app navigation. */
export function hasFilters(search: string): boolean {
  return search
    .replace(/^\?/, "")
    .split("&")
    .some((part) => part !== "" && part.split("=")[0] !== "_rsc");
}
