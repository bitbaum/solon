import { askPath, CONFIRM_IDS } from "@/lib/certificates/confirm";
import type { MetadataRoute } from "next";
import { sql } from "drizzle-orm";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { townHref, TOWNS } from "@/lib/config/places/towns";
import { db } from "@/lib/db/client";
import {
  eventPath,
  eventsOf,
  GOVERNMENTS,
  movePath,
  placePath,
  processPath,
} from "@/lib/government/governments";
import { helpPath, needsOf } from "@/lib/government/help";
import { officePath, ZURICH_OFFICES } from "@/lib/government/offices";
import { SITE } from "@/lib/law/site";
import { flowPlacePaths } from "@/lib/places/flows";
import { movesHref } from "@/lib/places/place-href";

export const dynamic = "force-dynamic";

const PER_SITEMAP = 5000;

/**
 * Room for 100,000 acts. The list is fixed, not counted: counting would need the database
 * while the site is built, where there is none. A file past the last act is an empty list.
 */
const SITEMAP_COUNT = 21;

/** Sitemap 0 lists the law's entry pages and every place; the others list the acts, 5,000 to a file. */
export async function generateSitemaps() {
  return Array.from({ length: SITEMAP_COUNT }, (_, id) => ({ id }));
}

export default async function sitemap(props: {
  id: Promise<string>;
}): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  if (id === 0) {
    return [
      { url: `${SITE}/law` },
      { url: `${SITE}/government` },
      ...TOWNS.map((town) => ({ url: `${SITE}${townHref(town)}` })),
      { url: `${SITE}/certificates` },
      ...CONFIRM_IDS.map((id) => ({ url: `${SITE}${askPath(id)}` })),
      ...GOVERNMENTS.flatMap((g) => [
        placePath(g),
        helpPath(g),
        ...needsOf(g).map(({ need }) => helpPath(g, need.id)),
        ...eventsOf(g).map((e) => eventPath(g, e.id)),
        ...(g.moves ?? []).map((m) => movePath(g, m.id)),
        // Each dealing once, under the level that decides it.
        ...g.processes.map((p) => processPath(p.id)),
      ]).map((path) => ({ url: `${SITE}${path}` })),
      ...ZURICH_OFFICES.map((o) => ({ url: `${SITE}${officePath(o.slug)}` })),
      // Every place moves are counted for. A database that is away leaves them out, not the file.
      ...(await flowPlacePaths(db).catch(() => [])).map((path) => ({
        url: `${SITE}${movesHref(path)}`,
      })),
      { url: `${SITE}/law/ask` },
      { url: `${SITE}/law/errors` },
      { url: `${SITE}/law/numbers` },
      { url: `${SITE}/law/coverage` },
      ...LAW_AUTHORITIES.map((a) => ({ url: `${SITE}/law/place/${a.key}` })),
    ];
  }
  const rows = await db.execute(sql`
    SELECT id FROM legal_acts WHERE in_force ORDER BY id
    LIMIT ${PER_SITEMAP} OFFSET ${(id - 1) * PER_SITEMAP}
  `);
  return (rows.rows as { id: string }[]).map((r) => ({ url: `${SITE}/law/${r.id}` }));
}
