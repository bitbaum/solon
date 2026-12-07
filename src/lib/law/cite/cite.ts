/**
 * `GET /api/v1/law/cite`: a citation in, the provision it names out, with the
 * version and date it is read at, where it was published and a hash an outside
 * app can store to notice when the words change. Built for Causius, which cites
 * laws in its matters (world-law-model.md §6).
 *
 * Coverage, in plain words:
 *  - held      the act, a version in force on the day asked, and the article;
 *  - partial   the citation names more than one act (candidates), or Solon
 *              holds the act on that day but no article by that number;
 *  - not_held  Solon does not hold the act, or holds no version of it in force
 *              on the day asked. Never the newer text instead.
 *
 * The response builder is pure (`buildCite`); the loaders read the database.
 */
import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { SITE } from "../site";
import {
  abbreviationOf,
  aliasesFor,
  JURISDICTIONS,
  jurisdictionOf,
  type Jurisdiction,
} from "./aliases";
import { deadlinesFor } from "./deadlines";
import { anchorsOf, parseRef, type ParsedRef } from "./ref";

export type Coverage = "held" | "partial" | "not_held";
export const CITE_LANGS = ["de", "fr", "it"] as const;
export type CiteLang = (typeof CITE_LANGS)[number];
export const CITE_BATCH_MAX = 20;

export interface CiteAct {
  id: string;
  sr: string | null;
  title: string | null;
  abbreviation: string | null;
}

export interface CiteDeadline {
  id: string;
  paragraph: string | null;
  period: string;
  trigger: string;
  quote: string;
  /** The quote is German; `quoteFound` says whether it is in the text returned (null when that is not German). */
  quoteLang: "de";
  quoteFound: boolean | null;
  basis: "curated";
  computation: {
    unit: string;
    startRule: string;
    weekendRule: string;
    courtHolidays: boolean;
    computationRef: string;
  };
  notes?: string;
}

export interface CiteCandidate {
  jurisdiction: Jurisdiction;
  authority: string;
  act: CiteAct;
  /** The same citation, made unambiguous. */
  cite: string;
}

export interface CiteResult {
  coverage: Coverage;
  jurisdiction: Jurisdiction | null;
  authority: string | null;
  /** The citation as read, written one way ("Art. 31 OR"). */
  ref: string;
  act: CiteAct | null;
  article: { path: string; heading: string; text: string; paragraph: string | null } | null;
  version: {
    id: string;
    lang: string;
    requestedLang: CiteLang;
    langFallback: boolean;
    validFrom: string;
    validTo: string | null;
    /** `publisher` when the publisher states the date, `retrieved` when it is the day Solon read the page. */
    dateBasis: string;
  } | null;
  /** The act's page at its publisher (Fedlex ELI for federal law), at the article. */
  officialUrl: string | null;
  /** The page the held copy was read from. */
  sourceUrl: string | null;
  solonUrl: string | null;
  /** sha256 of the publisher's page as Solon read it. */
  pageContentSha256: string | null;
  /** "sha256:" + sha256 of the article text, NFC, \n line ends, trimmed. */
  contentHash: string | null;
  deadlines: CiteDeadline[];
  candidates?: CiteCandidate[];
  /** What is not held, in plain words; absent when held. */
  reason?: string;
  /** The span of the versions Solon holds, when the day asked falls outside it. */
  held?: { validFrom: string; validTo: string | null } | null;
  /** Set only on a batch item that could not be read. */
  error?: string;
}

export interface CiteInput {
  ref?: string;
  act?: string;
  path?: string;
  jurisdiction?: Jurisdiction;
  /** ISO date. */
  on: string;
  lang: CiteLang;
}

/** "sha256:" + hex sha256 of the text, NFC-normalized, CRLF → LF, trimmed. Pure. */
export function contentHashOf(text: string): string {
  const canonical = text.normalize("NFC").replace(/\r\n/g, "\n").trim();
  return `sha256:${createHash("sha256").update(canonical, "utf8").digest("hex")}`;
}

/** Validate the query of a cite; an error message or the input. Pure. */
export function readCiteQuery(q: {
  ref?: string | null;
  act?: string | null;
  path?: string | null;
  jurisdiction?: string | null;
  on?: string | null;
  lang?: string | null;
  today?: string;
}): { ok: true; input: CiteInput } | { ok: false; error: string } {
  const jurisdiction = q.jurisdiction?.trim().toUpperCase() || undefined;
  if (jurisdiction && jurisdiction !== "CH" && jurisdiction !== "LI")
    return { ok: false, error: "jurisdiction is CH or LI" };
  const on = q.on?.trim() || q.today || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(on) || Number.isNaN(Date.parse(on)))
    return { ok: false, error: "on is an ISO date, YYYY-MM-DD" };
  const lang = (q.lang?.trim().toLowerCase() || "de") as CiteLang;
  if (!CITE_LANGS.includes(lang)) return { ok: false, error: "lang is de, fr or it" };
  const ref = q.ref?.trim();
  const act = q.act?.trim();
  const path = q.path?.trim();
  if (ref && (act || path)) return { ok: false, error: "give ref, or act and path, not both" };
  if (!ref) {
    if (!act || !path) return { ok: false, error: "give ref (OR 31), or act and path" };
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(act))
      return { ok: false, error: "act is an act id from /api/v1/law/acts" };
    if (!/^[A-Za-z0-9_.-]{1,80}$/.test(path))
      return { ok: false, error: "path is an anchor like art_31" };
  }
  return {
    ok: true,
    input: { ref, act, path, jurisdiction: jurisdiction as Jurisdiction | undefined, on, lang },
  };
}

/** An act as the register holds it. */
export interface ActRow {
  id: string;
  authority: string;
  inForce: boolean;
  title: string | null;
  number: string | null;
  officialUrl: string | null;
}

/** A version in force on the day asked, with the article when it has it. */
export interface VersionRow {
  versionId: string;
  lang: string;
  validFrom: string;
  validTo: string | null;
  dateBasis: string;
  sourceUrl: string | null;
  pageContentSha256: string | null;
  path: string | null;
  heading: string | null;
  text: string | null;
}

/**
 * The best row: one with the article over one without, then the language asked,
 * then German, then the anchor the citation marked first, then the newest. Pure.
 */
export function pickVersion(
  rows: readonly VersionRow[],
  lang: string,
  anchors: readonly string[],
): VersionRow | null {
  const rank = (r: VersionRow) => [
    r.path ? 0 : 1,
    r.lang === lang ? 0 : 1,
    r.lang === "de" ? 0 : 1,
    r.path ? anchors.indexOf(r.path) : 0,
  ];
  const sorted = [...rows].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)];
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
    return b.validFrom.localeCompare(a.validFrom);
  });
  return sorted[0] ?? null;
}

/** The publisher's page in the version's language, at the article. Pure. */
export function officialUrlOf(
  url: string | null,
  lang: string,
  path: string | null,
): string | null {
  if (!url) return null;
  const fedlex = /^https:\/\/www\.fedlex\.admin\.ch\/eli\/.+\/(de|fr|it|rm|en)$/;
  if (!fedlex.test(url)) return url;
  const localized = url.replace(/\/(de|fr|it|rm|en)$/, `/${lang}`);
  return path ? `${localized}#${path}` : localized;
}

const empty = (ref: string, jurisdiction: Jurisdiction | null, authority: string | null) => ({
  coverage: "not_held" as Coverage,
  jurisdiction,
  authority,
  ref,
  act: null,
  article: null,
  version: null,
  officialUrl: null,
  sourceUrl: null,
  solonUrl: null,
  pageContentSha256: null,
  contentHash: null,
  deadlines: [] as CiteDeadline[],
});

const citeAct = (row: ActRow, abbreviation?: string | null): CiteAct => ({
  id: row.id,
  sr: row.number,
  title: row.title,
  abbreviation: abbreviation ?? abbreviationOf(row.authority, row.number),
});

/** A not-held answer for a citation that could not be read. Pure. */
export function unreadable(ref: string, error: string): CiteResult {
  return { ...empty(ref, null, null), reason: error, error };
}

/** Ambiguous: the acts the citation could name. Pure. */
export function buildCandidates(parsed: ParsedRef, acts: readonly ActRow[]): CiteResult {
  const candidates = acts.map((row): CiteCandidate => {
    const jurisdiction = jurisdictionOf(row.authority)!;
    return {
      jurisdiction,
      authority: row.authority,
      act: citeAct(row),
      cite: `/api/v1/law/cite?ref=${encodeURIComponent(parsed.normalized)}&jurisdiction=${jurisdiction}`,
    };
  });
  return {
    ...empty(parsed.normalized, null, null),
    coverage: "partial",
    candidates,
    reason: `"${parsed.normalized}" names an act in ${candidates
      .map((c) => c.jurisdiction)
      .join(" and ")}; give jurisdiction= to choose`,
  };
}

/**
 * The answer for one act, from the version row picked for the day (or none). Pure.
 * `held` is the span of the versions Solon holds, read only when no version is in force on the day.
 */
export function buildCite(input: {
  ref: string;
  act: ActRow;
  abbreviation?: string | null;
  paragraph: string | null;
  on: string;
  lang: CiteLang;
  row: VersionRow | null;
  held?: { validFrom: string; validTo: string | null } | null;
}): CiteResult {
  const { act, row } = input;
  const jurisdiction = jurisdictionOf(act.authority);
  const base = {
    ...empty(input.ref, jurisdiction, act.authority),
    act: citeAct(act, input.abbreviation),
  };
  if (!row) {
    const span = input.held ?? null;
    return {
      ...base,
      officialUrl: officialUrlOf(act.officialUrl, "de", null),
      solonUrl: `${SITE}/law/${act.id}`,
      reason: span
        ? `Solon holds this act's text in force from ${span.validFrom}${
            span.validTo ? ` to ${span.validTo}` : ""
          }, not on ${input.on}`
        : "Solon lists this act but does not hold its text",
      held: span,
    };
  }
  const version = {
    id: row.versionId,
    lang: row.lang,
    requestedLang: input.lang,
    langFallback: row.lang !== input.lang,
    validFrom: row.validFrom,
    validTo: row.validTo,
    dateBasis: row.dateBasis,
  };
  const common = {
    ...base,
    version,
    sourceUrl: row.sourceUrl,
    pageContentSha256: row.pageContentSha256,
  };
  if (!row.path || row.text === null) {
    return {
      ...common,
      coverage: "partial",
      officialUrl: officialUrlOf(act.officialUrl, row.lang, null),
      solonUrl: `${SITE}/law/${act.id}`,
      reason: `Solon holds this act on ${input.on} but not ${input.ref}`,
    };
  }
  const deadlines = deadlinesFor(act.authority, act.number, row.path, input.paragraph).map(
    (d): CiteDeadline => ({
      id: d.id,
      paragraph: d.paragraph,
      period: d.period,
      trigger: d.trigger,
      quote: d.quote,
      quoteLang: "de",
      quoteFound: row.lang === "de" ? row.text!.includes(d.quote) : null,
      basis: d.basis,
      computation: { ...d.computation },
      ...(d.notes ? { notes: d.notes } : {}),
    }),
  );
  return {
    ...common,
    coverage: "held",
    article: {
      path: row.path,
      heading: row.heading ?? "",
      text: row.text,
      paragraph: input.paragraph,
    },
    officialUrl: officialUrlOf(act.officialUrl, row.lang, row.path),
    solonUrl: `${SITE}/law/${act.id}?at=${encodeURIComponent(row.path)}`,
    contentHash: contentHashOf(row.text),
    deadlines,
  };
}

// ── Loaders ──

const ACT_COLUMNS = sql`
  a.id, a.authority, a.in_force AS "inForce",
  (SELECT n.text FROM legal_act_names n
    WHERE n.act_id = a.id AND n.kind = 'title' AND n.superseded_at IS NULL
    ORDER BY (n.locale = 'de') DESC LIMIT 1) AS title,
  (SELECT i.value FROM legal_act_identifiers i
    WHERE i.act_id = a.id AND i.scheme IN ('systematic_number', 'li_lr') AND i.superseded_at IS NULL
    ORDER BY (i.scheme = 'systematic_number') DESC LIMIT 1) AS number,
  (SELECT i.value FROM legal_act_identifiers i
    WHERE i.act_id = a.id AND i.scheme = 'official_url' AND i.superseded_at IS NULL LIMIT 1) AS "officialUrl"`;

/** Acts of an authority by systematic number; those in force first. */
async function actsByNumber(db: Database, authority: string, number: string): Promise<ActRow[]> {
  const rows = await db.execute(sql`
    SELECT ${ACT_COLUMNS}
    FROM legal_acts a
    WHERE a.authority = ${authority}
      AND EXISTS (SELECT 1 FROM legal_act_identifiers i
        WHERE i.act_id = a.id AND i.superseded_at IS NULL
          AND i.scheme IN ('systematic_number', 'li_lr') AND i.value = ${number})
    ORDER BY a.in_force DESC
    LIMIT 3
  `);
  return rows.rows as unknown as ActRow[];
}

/** Acts in force whose title carries the abbreviation, "(EO)" or "; EO)": for abbreviations not in the table. */
async function actsByTitleAbbreviation(
  db: Database,
  authorities: readonly string[],
  abbreviation: string,
): Promise<ActRow[]> {
  const a = abbreviation.replace(/[%_\\]/g, "");
  if (a.length < 2) return [];
  const rows = await db.execute(sql`
    SELECT ${ACT_COLUMNS}
    FROM legal_acts a
    WHERE a.in_force AND a.authority IN (${sql.join(
      authorities.map((x) => sql`${x}`),
      sql`, `,
    )})
      AND EXISTS (SELECT 1 FROM legal_act_names n
        WHERE n.act_id = a.id AND n.kind = 'title' AND n.superseded_at IS NULL
          AND (n.text LIKE ${`%(${a})%`} OR n.text LIKE ${`%; ${a})%`}))
    LIMIT 5
  `);
  return rows.rows as unknown as ActRow[];
}

async function actById(db: Database, id: string): Promise<ActRow | null> {
  const rows = await db.execute(sql`SELECT ${ACT_COLUMNS} FROM legal_acts a WHERE a.id = ${id}`);
  return (rows.rows[0] as unknown as ActRow | undefined) ?? null;
}

/** Every version in force on `on`, each joined to the article under any of `anchors`. */
async function versionRows(
  db: Database,
  actId: string,
  anchors: readonly string[],
  on: string,
): Promise<VersionRow[]> {
  const rows = await db.execute(sql`
    SELECT v.id AS "versionId", v.lang, v.in_force_from::text AS "validFrom",
           v.in_force_to::text AS "validTo", v.date_basis AS "dateBasis",
           s.url AS "sourceUrl", s.content_sha256 AS "pageContentSha256",
           p.path, p.heading, p.text
    FROM legal_act_versions v
    JOIN sources s ON s.id = v.source_id
    LEFT JOIN legal_provisions p ON p.version_id = v.id AND p.path IN (${sql.join(
      anchors.map((x) => sql`${x}`),
      sql`, `,
    )})
    WHERE v.act_id = ${actId}
      AND v.in_force_from <= ${on}::date
      AND (v.in_force_to IS NULL OR v.in_force_to >= ${on}::date)
  `);
  return rows.rows as unknown as VersionRow[];
}

/** The span of every version Solon holds of an act; null when it holds none. */
async function heldSpan(
  db: Database,
  actId: string,
): Promise<{ validFrom: string; validTo: string | null } | null> {
  const rows = await db.execute(sql`
    SELECT min(in_force_from)::text AS "validFrom",
           CASE WHEN bool_or(in_force_to IS NULL) THEN NULL ELSE max(in_force_to)::text END AS "validTo"
    FROM legal_act_versions WHERE act_id = ${actId}
  `);
  const row = rows.rows[0] as { validFrom: string | null; validTo: string | null } | undefined;
  return row?.validFrom ? { validFrom: row.validFrom, validTo: row.validTo } : null;
}

async function citeAt(
  db: Database,
  act: ActRow,
  q: {
    ref: string;
    abbreviation?: string | null;
    anchors: string[];
    paragraph: string | null;
    on: string;
    lang: CiteLang;
  },
): Promise<CiteResult> {
  if (q.anchors.length === 0) return unreadable(q.ref, `cannot read the article of ${q.ref}`);
  const rows = await versionRows(db, act.id, q.anchors, q.on);
  const row = pickVersion(rows, q.lang, q.anchors);
  const held = row ? null : await heldSpan(db, act.id);
  return buildCite({ ...q, act, row, held });
}

/** Read one citation. Never throws for a citation it cannot read: answers not_held with the reason. */
export async function cite(db: Database, input: CiteInput): Promise<CiteResult> {
  if (!input.ref) {
    const act = await actById(db, input.act!);
    if (!act) return unreadable(input.path!, "no act with that id");
    const abbreviation = abbreviationOf(act.authority, act.number);
    const system = act.authority === "li" ? "LR" : "SR";
    const name = abbreviation ?? (act.number ? `${system} ${act.number}` : act.id);
    const ref = `${name} ${input.path}`;
    return citeAt(db, act, {
      ref,
      anchors: [input.path!],
      paragraph: null,
      on: input.on,
      lang: input.lang,
    });
  }
  const parsed = parseRef(input.ref);
  if (!parsed.ok) return unreadable(input.ref, parsed.error);
  const ref = parsed.ref;
  const anchors = anchorsOf(ref.article, ref.marker);
  const q = {
    ref: ref.normalized,
    anchors,
    paragraph: ref.paragraph,
    on: input.on,
    lang: input.lang,
  };

  if (ref.act.kind === "number") {
    const jurisdiction: Jurisdiction = ref.act.system === "LR" ? "LI" : "CH";
    if (input.jurisdiction && input.jurisdiction !== jurisdiction)
      return unreadable(ref.normalized, `${ref.act.system} numbers are ${jurisdiction} law`);
    const { authority } = JURISDICTIONS[jurisdiction];
    const [act] = await actsByNumber(db, authority, ref.act.value);
    if (!act)
      return {
        ...empty(ref.normalized, jurisdiction, authority),
        reason: `Solon does not hold ${ref.act.system} ${ref.act.value}`,
      };
    return citeAt(db, act, q);
  }

  const aliases = aliasesFor(ref.act.value, input.jurisdiction);
  let acts: { act: ActRow; abbreviation: string | null }[] = [];
  for (const alias of aliases) {
    const [act] = await actsByNumber(db, alias.authority, alias.number);
    if (act) acts.push({ act, abbreviation: alias.abbreviations[0]! });
  }
  if (aliases.length === 0) {
    const authorities = input.jurisdiction
      ? [JURISDICTIONS[input.jurisdiction].authority]
      : ["ch", "li"];
    acts = (await actsByTitleAbbreviation(db, authorities, ref.act.value)).map((act) => ({
      act,
      abbreviation: ref.act.value,
    }));
  }
  if (acts.length === 0) {
    const jurisdiction = input.jurisdiction ?? aliases[0]?.jurisdiction ?? null;
    return {
      ...empty(
        ref.normalized,
        jurisdiction,
        jurisdiction ? JURISDICTIONS[jurisdiction].authority : null,
      ),
      reason: `Solon does not hold an act abbreviated ${ref.act.value}${
        jurisdiction ? ` in ${jurisdiction}` : ""
      }`,
    };
  }
  if (acts.length > 1)
    return buildCandidates(
      ref,
      acts.map((a) => a.act),
    );
  return citeAt(db, acts[0]!.act, { ...q, abbreviation: acts[0]!.abbreviation });
}
