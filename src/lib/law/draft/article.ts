/**
 * The article a law draft is about, read from the law Solon holds (the domain
 * `cite`, never the HTTP API). Kept for ten minutes per act, article, language
 * and day, so a linked page stays cheap under load.
 */
import { eq } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { legalActs } from "@/lib/db/law-schema";
import { routesFor } from "@/lib/config/law/routes";
import { draftRef, lawTarget, parseLawTarget, TARGET_MAX } from "@/lib/domain/law-draft";
import { aliasesFor, JURISDICTIONS, type Jurisdiction } from "../cite/aliases";
import { cite, type CiteLang } from "../cite/cite";
import { anchorsOf, parseRef } from "../cite/ref";

export interface DraftArticle {
  jurisdiction: Jurisdiction;
  target: string;
  number: string;
  path: string;
  /** Null when Solon does not hold the act. */
  actId: string | null;
  /** The current text; "" when Solon does not hold it. */
  text: string;
  heading: string;
  held: boolean;
  validFrom: string | null;
  officialUrl: string;
  route: string[];
  base: { lang: string; versionId: string; sha256: string } | null;
}

/** Where each jurisdiction publishes its law, for an act Solon does not hold. */
const PUBLISHER: Record<Jurisdiction, string> = {
  CH: "https://www.fedlex.admin.ch/",
  LI: "https://www.gesetze.li/",
};

export const citeLang = (locale: string): CiteLang =>
  locale === "fr" || locale === "it" ? locale : "de";

const TTL_MS = 10 * 60_000;
const MEMO_MAX = 500;
const memo = new Map<string, { at: number; article: DraftArticle | null }>();

export interface ArticleQuery {
  act: string;
  art: string;
  jurisdiction: Jurisdiction;
  lang: CiteLang;
}

/** Null when the act and article named cannot be told: the page then asks. */
export async function loadDraftArticle(
  db: Database,
  q: ArticleQuery,
): Promise<DraftArticle | null> {
  const bare = /^\d{1,4}(\.\d{1,4})*$/.test(q.act.trim());
  const act = bare ? `${JURISDICTIONS[q.jurisdiction].system} ${q.act.trim()}` : q.act;
  const ref = draftRef(act, q.art);
  if (!ref) return null;
  const on = new Date().toISOString().slice(0, 10);
  const key = [q.jurisdiction, ref, q.lang, on].join("|");
  const kept = memo.get(key);
  if (kept && Date.now() - kept.at < TTL_MS) return kept.article;
  const article = await read(db, ref, q.jurisdiction, q.lang, on);
  if (memo.size >= MEMO_MAX) memo.delete(memo.keys().next().value!);
  memo.set(key, { at: Date.now(), article });
  return article;
}

/** The article a stored target names. */
export async function articleOfTarget(
  db: Database,
  target: string | null,
  lang: CiteLang,
): Promise<DraftArticle | null> {
  const t = parseLawTarget(target);
  if (!t) return null;
  const { system } = JURISDICTIONS[t.jurisdiction];
  return loadDraftArticle(db, {
    act: `${system} ${t.number}`,
    art: t.path,
    jurisdiction: t.jurisdiction,
    lang,
  });
}

async function read(
  db: Database,
  ref: string,
  jurisdiction: Jurisdiction,
  lang: CiteLang,
  on: string,
): Promise<DraftArticle | null> {
  const parsed = parseRef(ref);
  if (!parsed.ok) return null;
  const result = await cite(db, { ref, jurisdiction, on, lang });
  if (result.error) return null;
  // The act is held on this day and has no such article: ask again.
  if (result.coverage === "partial") return null;
  const named = parsed.ref.act;
  const number =
    result.act?.sr ??
    (named.kind === "number" ? named.value : aliasesFor(named.value, jurisdiction)[0]?.number);
  const path = result.article?.path ?? anchorsOf(parsed.ref.article, parsed.ref.marker)[0];
  if (!number || !path) return null;
  const target = lawTarget(jurisdiction, number, path);
  if (target.length > TARGET_MAX) return null;

  const actId = result.act?.id ?? null;
  let route: string[] = [];
  if (actId) {
    const [row] = await db
      .select({ authority: legalActs.authority, kind: legalActs.kind })
      .from(legalActs)
      .where(eq(legalActs.id, actId));
    if (row)
      route = routesFor(row.authority, row.kind as Parameters<typeof routesFor>[1]).map(
        (r) => r.key,
      );
  }
  const { article, version, contentHash } = result;
  return {
    jurisdiction,
    target,
    number,
    path,
    actId,
    text: article?.text ?? "",
    heading: article?.heading ?? "",
    held: Boolean(article),
    validFrom: version?.validFrom ?? null,
    officialUrl: result.officialUrl ?? PUBLISHER[jurisdiction],
    route,
    base:
      article && version && contentHash
        ? { lang: version.lang, versionId: version.id, sha256: contentHash }
        : null,
  };
}
