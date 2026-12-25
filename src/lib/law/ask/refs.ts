/**
 * The provisions the model expects to govern a question, read straight from
 * the law. A model often knows where a rule is (a tenant's notice is Art.
 * 266c of the Code of Obligations, SR 220) when a word search does not find
 * it among thousands of acts. It only points: the text, its version and its
 * source are read here, from what Solon holds, and a reference to an article
 * Solon does not hold is dropped, never quoted from memory.
 */
import { sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import type { ProvisionHit } from "../search";

export interface ProvisionRef {
  authority: string;
  /** The act's official number (SR 220) or its abbreviation as its title gives it (BGB, ArbZG). */
  act: string;
  /** "266c", "19", "3a". */
  article: string;
}

/** The anchors an article can be stored under: art_266_c, art_266c, par_19, sec_19. */
export function anchorsFor(article: string): string[] {
  const a = article
    .toLowerCase()
    .replace(/^(art\.?|artikel|§|para?\.?|section|sec\.?)\s*/u, "")
    .replace(/\s+/g, "")
    .trim();
  const m = a.match(/^(\d+)([a-z]*)$/);
  if (!m) return [];
  const [, num, letters] = m;
  const forms = letters ? [`${num}_${letters}`, `${num}${letters}`] : [num!];
  // Swiss and Liechtenstein anchors (art_266_c), Austrian and others (par_19), the UK's (sec_19),
  // Germany's as the publisher writes them ("§ 19", "§ 19a").
  return [...forms.flatMap((f) => [`art_${f}`, `par_${f}`, `sec_${f}`]), `§ ${num}${letters}`];
}

/** Read every reference Solon holds, in force today; at most one provision each. */
export async function readRefs(
  db: Database,
  refs: readonly ProvisionRef[],
  today = new Date().toISOString().slice(0, 10),
  most = 4,
): Promise<ProvisionHit[]> {
  const out: ProvisionHit[] = [];
  for (const ref of refs.slice(0, most)) {
    const anchors = anchorsFor(ref.article);
    const act = ref.act.trim().slice(0, 40);
    if (anchors.length === 0 || !act) continue;
    const rows = await db.execute(sql`
      SELECT a.id AS "actId", a.authority, n.text AS title, num.value AS "systematicNumber",
             p.path, p.heading, p.text, v.lang, v.in_force_from::text AS "inForceFrom",
             v.date_basis AS "dateBasis", s.url AS "sourceUrl", s.content_sha256 AS "contentSha256"
      FROM legal_acts a
      JOIN legal_act_names n ON n.act_id = a.id AND n.kind = 'title' AND n.superseded_at IS NULL
      LEFT JOIN legal_act_identifiers num
        ON num.act_id = a.id AND num.scheme = 'systematic_number' AND num.superseded_at IS NULL
      JOIN legal_act_versions v ON v.act_id = a.id
        AND v.in_force_from <= ${today}::date
        AND (v.in_force_to IS NULL OR v.in_force_to >= ${today}::date)
      JOIN legal_provisions p ON p.version_id = v.id
        AND p.path IN (${sql.join(
          anchors.map((x) => sql`${x}`),
          sql`, `,
        )})
      JOIN sources s ON s.id = v.source_id
      WHERE a.in_force AND a.authority = ${ref.authority}
        AND (
          EXISTS (
            SELECT 1 FROM legal_act_identifiers i
            WHERE i.act_id = a.id AND i.superseded_at IS NULL
              AND i.scheme IN ('systematic_number', 'gii_abbr', 'li_lr', 'at_gesetzesnummer')
              AND lower(i.value) = lower(${act})
          )
          OR n.text ILIKE ${`%(${act})%`}
        )
      ORDER BY (num.value = ${act}) DESC NULLS LAST, (v.lang = 'de') DESC, v.in_force_from DESC
      LIMIT 1
    `);
    const row = rows.rows[0] as Omit<ProvisionHit, "excerpt" | "rank"> | undefined;
    if (row) out.push({ ...row, excerpt: "", rank: 1 });
  }
  return out;
}

/** The refs in a planner's reply, each a place Solon reads, an act and an article. */
export function refsOf(value: unknown, keys: ReadonlySet<string>): ProvisionRef[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) => {
    const r = v as { authority?: unknown; act?: unknown; article?: unknown };
    return typeof r.authority === "string" &&
      keys.has(r.authority) &&
      typeof r.act === "string" &&
      (typeof r.article === "string" || typeof r.article === "number")
      ? [{ authority: r.authority, act: r.act, article: String(r.article) }]
      : [];
  });
}

/**
 * The provisions an answer is written from, within what a free model takes in
 * one minute: each cut to `each` characters, as many as fit `budget`. The
 * Groq models Solon uses allow 8,000 tokens a minute each; twenty provisions
 * at full length did not fit, and the answer failed while writing.
 */
export function withinBudget<T extends { text: string }>(
  hits: readonly T[],
  budget = 12_000,
  each = 1_100,
): T[] {
  const out: T[] = [];
  let used = 0;
  for (const hit of hits) {
    const text = hit.text.length > each ? `${hit.text.slice(0, each)} …` : hit.text;
    if (used + text.length > budget && out.length > 0) break;
    out.push({ ...hit, text });
    used += text.length;
  }
  return out;
}
