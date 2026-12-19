/**
 * A law change, as a link carries it and as a draft stores it. Pure, so the
 * page, the form, the API and the tests share one reading.
 *
 * The link (BiasLens articles use it):
 *   /{locale}/propose/law?act=&art=&j=&title=&summary=&why=&after=&ev=&ev=&src=biaslens&src_url=
 */
import { contentHashOf } from "./canonical";
import { BODY_MAX, TITLE_MAX, type Query } from "./proposal-draft";
import { safeHttpsUrl } from "@/lib/law/draft/evidence";
import { parseRef } from "@/lib/law/cite/ref";
import { abbreviationOf, JURISDICTIONS, type Jurisdiction } from "@/lib/law/cite/aliases";

export const SUMMARY_MAX = 1000;
/** `why` and `after` in a link; the form accepts BODY_MAX. */
export const LINK_TEXT_MAX = 4000;
export const EVIDENCE_MAX = 10;
export const REASON_MAX = 1000;
/** The public name of an author who has not asked to be named. */
export const ANONYMOUS_AUTHOR = "A citizen";
/** The identity of the one retired member every approved law draft is filed under. */
export const LAW_AUTHOR_ACTOR_ID = "solon:law-draft-authors";

export interface LawDraftPrefill {
  act: string;
  art: string;
  /** Null when the link names a jurisdiction Solon does not hold. */
  jurisdiction: Jurisdiction | null;
  title: string;
  summary: string;
  why: string;
  after: string;
  evidence: string[];
  /** How many links in the query were not https links and were left out. */
  refused: number;
  source: "biaslens" | "direct";
  sourceUrl: string | null;
}

const one = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined): string[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];
const lines = (s: string) => s.replace(/\r\n?/g, "\n").trim();

/** The https links of a list, deduped and capped, and how many were refused. Pure. */
export function readEvidence(raw: readonly string[]): { evidence: string[]; refused: number } {
  const out = new Set<string>();
  let refused = 0;
  for (const item of raw) {
    if (!item.trim()) continue;
    const url = safeHttpsUrl(item);
    if (!url) refused += 1;
    else if (out.size < EVIDENCE_MAX) out.add(url);
  }
  return { evidence: [...out], refused };
}

export function lawDraftFromQuery(q: Query): LawDraftPrefill {
  const j = one(q.j).trim().toUpperCase() || "CH";
  const source = one(q.src) === "biaslens" ? "biaslens" : "direct";
  return {
    act: one(q.act).trim().slice(0, 120),
    art: one(q.art).trim().slice(0, 80),
    jurisdiction: j === "CH" || j === "LI" ? j : null,
    title: one(q.title).trim().slice(0, TITLE_MAX),
    summary: lines(one(q.summary)).slice(0, SUMMARY_MAX),
    why: lines(one(q.why)).slice(0, LINK_TEXT_MAX),
    after: lines(one(q.after)).slice(0, LINK_TEXT_MAX),
    ...readEvidence(many(q.ev)),
    source,
    sourceUrl: safeHttpsUrl(one(q.src_url)),
  };
}

/** `art_19_b`, `art_19b`, `19b`, `Art. 19b`, `par_1` → "Art. 19b" / "§ 1". Null when unreadable. */
function articleWords(art: string): string | null {
  const anchor = art.trim().match(/^(art|par)_(\d{1,4})_?([a-z]*)$/i);
  if (anchor)
    return `${anchor[1]!.toLowerCase() === "par" ? "§" : "Art."} ${anchor[2]}${anchor[3]}`;
  const bare = art.trim().match(/^(\d{1,4}(?:[a-z]{1,2}|bis|ter|quater|quinquies)?)$/i);
  if (bare) return `Art. ${bare[1]}`;
  return /^(art\.?|§)\s*\d/i.test(art.trim()) ? art.trim() : null;
}

/**
 * One citation `cite()` can read, from the link's `act` and `art`. `art` wins
 * over an article named in `act`; a paragraph is dropped (a draft is about the
 * whole article). Null when no article is named or the two cannot be read. Pure.
 */
export function draftRef(act: string, art: string): string | null {
  const name = act.trim();
  if (!name) return null;
  const numbered = /^\d{1,4}(\.\d{1,4})*$/.test(name) ? `SR ${name}` : name;
  // "StGB 260bis": the article written without "Art.". "SR 220" is an act, not an article.
  const bareTail = numbered.match(
    /^(.*?\S)\s+(\d{1,4}(?:[a-z]{1,2}|bis|ter|quater|quinquies)?)$/i,
  );
  const actOnly =
    bareTail && !/^(SR|RS|LR)$/i.test(bareTail[1]!) && !/§|\bart/i.test(numbered)
      ? `Art. ${bareTail[2]} ${bareTail[1]}`
      : numbered;
  // The act without any article it carries, to put `art` next to it.
  const stripped = actOnly
    .replace(/\b(?:abs|al|cpv)\.?\s*\d+\w*/gi, " ")
    .replace(/(?:\bart(?:ikel|icle|icolo)?\.?|§)\s*\d+[a-z]*/gi, " ");
  let article = art.trim() ? articleWords(art) : null;
  if (art.trim() && !article) return null;
  let actName = stripped.replace(/\s+/g, " ").trim();
  if (article) {
    // "BetmG 19b": the trailing number is the article `art` replaces.
    actName = /^(SR|RS|LR)\s/i.test(actName)
      ? actName.replace(/^((?:SR|RS|LR)\s*[\d.]+).*$/i, "$1")
      : actName.replace(/\s+\d+[a-z]*$/i, "");
    const parsed = parseRef(`${article} ${actName}`);
    return parsed.ok ? `${article} ${actName}` : null;
  }
  const parsed = parseRef(actOnly);
  if (!parsed.ok) return null;
  const { ref } = parsed;
  article = `${ref.marker === "par" ? "§" : "Art."} ${ref.article}`;
  return ref.act.kind === "number"
    ? `${ref.act.system} ${ref.act.value} ${article}`
    : `${article} ${ref.act.value}`;
}

export function lawTarget(j: Jurisdiction, number: string, path: string): string {
  return `law:${j}:${number}#${path}`;
}

export const TARGET_MAX = 200;

/** Read a target back. Pure. */
export function parseLawTarget(
  target: string | null | undefined,
): { jurisdiction: Jurisdiction; number: string; path: string } | null {
  const m = target?.match(/^law:(CH|LI):([^#]+)#([A-Za-z0-9_.-]{1,80})$/);
  return m ? { jurisdiction: m[1] as Jurisdiction, number: m[2]!, path: m[3]! } : null;
}

export interface LawContent {
  before: string;
  after: string;
  evidence: string[];
  route: string[];
  source: { kind: "biaslens" | "direct"; url: string | null };
  summary: string;
  base: { lang: string; versionId: string; sha256: string } | null;
  /** `name` is the public one: the person's own only when `showName`. */
  author: { name: string; showName: boolean };
}

/** "art_19_b" → "Art. 19b", "par_1" → "§ 1". Pure. */
export function articleLabel(path: string): string {
  const m = path.match(/^(art|par)_(\d+)_?([A-Za-z]*)$/);
  return m ? `${m[1] === "par" ? "§" : "Art."} ${m[2]}${m[3]}` : path;
}

/** "BetmG Art. 19b", or "SR 812.121 Art. 19b" for an act without an abbreviation. Pure. */
export function lawRefLabel(target: string | null): string {
  const t = parseLawTarget(target);
  if (!t) return "";
  const { authority, system } = JURISDICTIONS[t.jurisdiction];
  const name = abbreviationOf(authority, t.number) ?? `${system} ${t.number}`;
  return `${name} ${articleLabel(t.path)}`;
}

/** The hash voters sign over: sha256 of the canonical JSON of the content. */
export const lawContentHash = (content: LawContent): string => contentHashOf(content);

/**
 * The stored author. The name is kept out of the content unless its owner asked
 * to show it, because the content is published with the decision. An address is
 * never a name.
 */
export function authorOf(ownerName: string, showName: boolean): LawContent["author"] {
  const show = showName && ownerName !== ANONYMOUS_AUTHOR;
  return { name: show ? ownerName : ANONYMOUS_AUTHOR, showName: show };
}

export function ownerNameOf(name: string | null | undefined): string {
  const text = (name ?? "").trim().slice(0, 120);
  return !text || text.includes("@") ? ANONYMOUS_AUTHOR : text;
}

/** The public author of a law proposal's content; "A citizen" when in doubt. Pure. */
export function publicAuthor(content: unknown): string {
  const author = (content as Partial<LawContent> | null)?.author;
  return author?.showName === true && typeof author.name === "string" && author.name
    ? author.name
    : ANONYMOUS_AUTHOR;
}

/**
 * The name a public page gives for who suggested something. A law change that
 * came from a draft names its author only as the author asked; every other
 * proposal names the member.
 */
export function proposerName(p: {
  target: string | null;
  proposedContent: unknown;
  proposer: { displayName: string };
}): string {
  return isDraftedLaw(p) ? publicAuthor(p.proposedContent) : p.proposer.displayName;
}

/** A law proposal whose content came from a draft. Pure. */
export function isDraftedLaw(p: { target: string | null; proposedContent: unknown }): boolean {
  return (
    parseLawTarget(p.target) !== null &&
    Boolean((p.proposedContent as Partial<LawContent> | null)?.author)
  );
}

/** A stored or posted content read defensively, for rendering. Pure. */
export function readLawContent(raw: unknown): LawContent {
  const c = (raw ?? {}) as Partial<LawContent>;
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  const list = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  return {
    before: text(c.before),
    after: text(c.after),
    evidence: readEvidence(list(c.evidence)).evidence,
    route: list(c.route),
    source: {
      kind: c.source?.kind === "biaslens" ? "biaslens" : "direct",
      url: c.source?.url ? safeHttpsUrl(c.source.url) : null,
    },
    summary: text(c.summary),
    base: c.base ?? null,
    author: { name: publicAuthor(raw), showName: c.author?.showName === true },
  };
}

/** A draft is read by its owner and the founder, and by nobody else. Pure. */
export function canSeeDraft(
  ownerActorId: string,
  viewerActorId: string | null | undefined,
  founderActorId: string | null,
): boolean {
  if (!viewerActorId) return false;
  return viewerActorId === ownerActorId || viewerActorId === founderActorId;
}

export type DraftProblem = "title" | "why" | "change" | "tooLong";

/** What still stops a draft from being saved. The form and the API ask the same. Pure. */
export function draftProblems(d: {
  title: string;
  why: string;
  before: string;
  after: string;
}): DraftProblem[] {
  const problems: DraftProblem[] = [];
  if (!d.title.trim()) problems.push("title");
  if (!d.why.trim()) problems.push("why");
  if (!d.after.trim() || lines(d.after) === lines(d.before)) problems.push("change");
  if (d.title.length > TITLE_MAX || d.why.length > BODY_MAX || d.after.length > BODY_MAX)
    problems.push("tooLong");
  return problems;
}
