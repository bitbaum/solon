/** The errors found in the text of the law, for the pages and the API. Data: data/law/faults, written by scripts/law-faults.ts and kept by scripts/law-old-rules.ts. */
import { sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { anchorsFor } from "@/lib/law/ask/refs";
import ch from "../../../../data/law/faults/ch.json";
import li from "../../../../data/law/faults/li.json";
import old from "../../../../data/law/faults/old.json";
import { isQuestion, type LawFault } from "./types";

export type { LawFault, LawFaultKind } from "./types";

const FOUND = [...old, ...li, ...ch] as LawFault[];
/** What is wrong whoever reads it. */
export const LAW_FAULTS = FOUND.filter((f) => !isQuestion(f));
/** What is a matter of judgement, and shown as a question. */
export const LAW_QUESTIONS = FOUND.filter(isQuestion);

export const FAULTS_PER_PAGE = 40;

export const faultsOfAct = (authority: string, number: string | null): LawFault[] =>
  number ? FOUND.filter((f) => f.authority === authority && f.act === number) : [];

/** The errors that stand in one provision, by the publisher's anchor. */
export const faultsAt = (faults: readonly LawFault[], path: string): LawFault[] =>
  faults.filter((f) => anchorsFor(f.article).includes(path));

/** Authority → number of errors, the most first. */
export function faultCounts(): [string, number][] {
  const counts = new Map<string, number>();
  for (const f of LAW_FAULTS) counts.set(f.authority, (counts.get(f.authority) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export interface PlacedFault extends LawFault {
  /** The act on Solon, when Solon holds it. */
  actId: string | null;
  title: string | null;
  /** The anchor of the provision, when Solon holds it. */
  path: string | null;
}

/** The act and the provision each error stands in, as Solon holds them. */
export async function placeFaults(
  db: Database,
  faults: readonly LawFault[],
): Promise<PlacedFault[]> {
  if (faults.length === 0) return [];
  const list = (values: readonly string[]) =>
    sql.join(
      [...new Set(values)].map((v) => sql`${v}`),
      sql`, `,
    );
  const acts = (
    await db.execute(sql`
      SELECT DISTINCT ON (a.authority, num.value)
             a.id, a.authority, num.value AS number, n.text AS title
      FROM legal_acts a
      JOIN legal_act_identifiers num
        ON num.act_id = a.id AND num.scheme = 'systematic_number' AND num.superseded_at IS NULL
      LEFT JOIN legal_act_names n ON n.act_id = a.id AND n.kind = 'title' AND n.superseded_at IS NULL
      WHERE a.in_force AND a.authority IN (${list(faults.map((f) => f.authority))})
        AND num.value IN (${list(faults.map((f) => f.act))})
      ORDER BY a.authority, num.value, (n.locale = 'de') DESC NULLS LAST
    `)
  ).rows as { id: string; authority: string; number: string; title: string | null }[];
  const byAct = new Map(acts.map((a) => [`${a.authority} ${a.number}`, a]));
  const anchors = faults.flatMap((f) => anchorsFor(f.article));
  const held = new Set<string>();
  if (acts.length > 0 && anchors.length > 0) {
    const rows = await db.execute(sql`
      SELECT DISTINCT v.act_id AS act, p.path
      FROM legal_act_versions v JOIN legal_provisions p ON p.version_id = v.id
      WHERE v.in_force_to IS NULL AND v.act_id IN (${list(acts.map((a) => a.id))})
        AND p.path IN (${list(anchors)})
    `);
    for (const r of rows.rows as { act: string; path: string }[]) held.add(`${r.act} ${r.path}`);
  }
  return faults.map((f) => {
    const act = byAct.get(`${f.authority} ${f.act}`);
    return {
      ...f,
      actId: act?.id ?? null,
      title: act?.title ?? null,
      path: (act && anchorsFor(f.article).find((x) => held.has(`${act.id} ${x}`))) ?? null,
    };
  });
}
