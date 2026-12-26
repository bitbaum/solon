/**
 * The page a reader asks about, as the assistant may know it. Pure and shared
 * by the browser (what to send) and the server (what to accept).
 */
import { locales } from "@/i18n/routing";

/** What the browser sends of a page's text, at most. */
export const PAGE_TEXT_CHARS = 9_000;
const CHUNK_CHARS = 900;

const PRIVATE =
  /^\/(account|auth|dashboard|join|manage|orgs|propose|sign-in|sign-up)(\/|$)|\/(amend|letter)$/;

/**
 * Whether a page's text may go to the assistant's model. A signed-in person's
 * own pages and half-written drafts never do; the assistant still answers
 * there, from what the site publishes.
 */
export const mayRead = (path: string): boolean => !PRIVATE.test(path);

/** A path without its language: "/de/statistics" is "/statistics". */
export function withoutLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  return (locales as readonly string[]).includes(first ?? "")
    ? `/${rest.join("/")}`.replace(/\/$/, "") || "/"
    : pathname;
}

/** Something the assistant has in hand before it looks further. */
export interface KnownSource {
  text: string;
  href?: string;
}

export type PageKind = "data" | "page" | "dealing" | "site";

/** Which questions to offer: about figures, about the page, about a dealing with an authority, or about the site where the page is private. */
export const pageKind = (path: string): PageKind =>
  !mayRead(path) || path === "/"
    ? "site"
    : /^\/(statistics|budgets|compare)(\/|$)/.test(path)
      ? "data"
      : /^\/government\/zurich\/(do|life)\//.test(path)
        ? "dealing"
        : "page";

/** A page's visible text, cut at line ends into pieces short enough to cite. */
export function textPieces(text: string): string[] {
  const lines = text
    .slice(0, PAGE_TEXT_CHARS)
    .split(/\n+/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const pieces: string[] = [];
  for (const line of lines) {
    const last = pieces.at(-1);
    if (last !== undefined && last.length + line.length < CHUNK_CHARS)
      pieces[pieces.length - 1] = `${last} | ${line}`;
    else pieces.push(line.slice(0, CHUNK_CHARS * 2));
  }
  return pieces;
}
