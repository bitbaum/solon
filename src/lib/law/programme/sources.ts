/**
 * Where a draft for a programme can start from: the acts held with their
 * text, of the place itself (to change one) or of every other place (to adapt
 * one). An act without held text cannot be drafted against, so it is not
 * offered.
 */
import { sql } from "drizzle-orm";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import type { Database } from "@/lib/db/client";

export interface StartingAct {
  id: string;
  authority: string;
  kind: string;
  title: string | null;
  systematicNumber: string | null;
}

export const STARTING_ACTS_SHOWN = 30;

/**
 * Acts with held text whose title carries these words. `of` an authority:
 * that place's own acts. `notOf`: every other place's, without the
 * collections of model texts (they have their own way in).
 */
export async function startingActs(
  db: Database,
  filter: { of?: string; notOf?: string; title?: string },
): Promise<StartingAct[]> {
  const title = filter.title?.trim().slice(0, 100) || null;
  const pattern = title ? `%${title.replace(/[\\%_]/g, "\\$&")}%` : null;
  const models = LAW_AUTHORITIES.filter((a) => a.models).map((a) => a.key);
  const excluded = [...models, ...(filter.notOf ? [filter.notOf] : [])];
  const rows = await db.execute(sql`
    SELECT a.id, a.authority, a.kind, n.text AS title, num.value AS "systematicNumber"
    FROM legal_acts a
    LEFT JOIN legal_act_names n
      ON n.act_id = a.id AND n.kind = 'title' AND n.superseded_at IS NULL
    LEFT JOIN legal_act_identifiers num
      ON num.act_id = a.id AND num.scheme = 'systematic_number' AND num.superseded_at IS NULL
    WHERE a.in_force
      AND (${filter.of ?? null}::text IS NULL OR a.authority = ${filter.of ?? null})
      AND a.authority <> ALL(${sql`ARRAY[${sql.join(
        (excluded.length ? excluded : [""]).map((key) => sql`${key}`),
        sql`, `,
      )}]::text[]`})
      AND (${pattern}::text IS NULL OR n.text ILIKE ${pattern})
      AND EXISTS (
        SELECT 1 FROM legal_act_versions v WHERE v.act_id = a.id AND v.in_force_to IS NULL
      )
    ORDER BY n.text NULLS LAST, a.id
    LIMIT ${STARTING_ACTS_SHOWN + 1}
  `);
  return rows.rows as unknown as StartingAct[];
}
