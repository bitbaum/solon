/**
 * What the assistant knows of the page a reader is on, before it looks further.
 * A statistics page is read again from the database, so its figures are the database's
 * and not whatever a request claims. Any other page is its own visible text.
 */
import { SITE } from "@/lib/law/site";
import type { BriefFact } from "@/lib/statistics/brief";
import { factText } from "@/lib/statistics/explain";
import { metricFromSlug } from "@/lib/statistics/present";
import { placesFromQuery } from "@/lib/statistics/metric-page";
import { factsFor, type StatisticsSubject } from "@/lib/statistics/subject-facts";
import type { Locale } from "@/i18n/routing";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { governmentPage } from "./government";
import { movesPage } from "./moves";
import { mayRead, textPieces, type KnownSource } from "./page";

/** What the page's facts may take of a free model's prompt. */
const FACTS_CHARS = 14_000;
/** The facts that say most about a page of 200 places come first; each place's own come last. */
const ORDER: BriefFact["kind"][] = ["definition", "caution", "rank", "statement", "event"];
const rankOf = (f: BriefFact) => {
  const i = ORDER.indexOf(f.kind);
  return i < 0 ? ORDER.length : i;
};

/** The statistics page an address names, or null. */
export function subjectOf(path: string, search: string): StatisticsSubject | null {
  const m = /^\/statistics\/([^/]+)(?:\/([^/]+))?$/.exec(path);
  if (!m) return null;
  let first: string, second: string | undefined;
  try {
    first = decodeURIComponent(m[1]!);
    second = m[2] === undefined ? undefined : decodeURIComponent(m[2]);
  } catch {
    return null;
  }
  const q = new URLSearchParams(search);
  const one = (k: string) => q.get(k)?.slice(0, 80) || undefined;
  if (second !== undefined) {
    if (first === "dimension")
      return { kind: "dimension", dimension: second, x: one("x"), y: one("y") };
    if (first === "methods") return { kind: "method", method: second };
    if (first === "gaps") return { kind: "gaps", topic: second };
    return null;
  }
  const places = placesFromQuery({ p: q.getAll("p"), places: q.getAll("places") });
  return {
    kind: "metric",
    metric: metricFromSlug(first),
    places,
    from: one("from")?.slice(0, 4),
    to: one("to")?.slice(0, 4),
  };
}

/** The facts as sources, the telling ones first, within the budget. */
export function factSources(facts: readonly BriefFact[], path: string): KnownSource[] {
  const out: KnownSource[] = [];
  let used = 0;
  for (const f of [...facts].sort((a, b) => rankOf(a) - rankOf(b))) {
    const text = factText(f);
    if (used + text.length > FACTS_CHARS) continue;
    used += text.length;
    out.push({ text, href: f.href ?? path });
  }
  return out;
}

export async function pageSources(
  page: { path: string; search: string; text?: string },
  locale: Locale = "en",
  asked = "",
): Promise<KnownSource[]> {
  const government = governmentPage(page.path, locale, asked);
  if (government) return government;
  const moves = await movesPage(db, placesConfig, page.path);
  if (moves) return moves;
  const subject = subjectOf(page.path, page.search);
  const facts = subject ? await factsFor(subject) : null;
  if (facts) return factSources(facts, page.path);
  if (!page.text || !mayRead(page.path)) return [];
  return textPieces(page.text).map((text) => ({
    text: `On the page: ${text}`,
    href: page.path,
  }));
}

/** An address on this site without its host, so the chat opens it in the reader's language. */
export const siteHref = (href: string): string =>
  href.startsWith(`${SITE}/`) ? href.slice(SITE.length) : href;
