import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { cite, CITE_BATCH_MAX, readCiteQuery, unreadable } from "@/lib/law/cite/cite";

export const dynamic = "force-dynamic";

const item = z.union([
  z.string().max(200),
  z.object({
    ref: z.string().max(200),
    jurisdiction: z.string().max(4).optional(),
    on: z.string().max(10).optional(),
    lang: z.string().max(5).optional(),
  }),
]);
const body = z.object({ refs: z.array(item).min(1) });

/**
 * Many citations at once: `{ "refs": ["OR 31", { "ref": "ZPO 311", "jurisdiction": "CH",
 * "on": "2026-12-01", "lang": "fr" }] }`, at most 20. The results come back in the
 * order asked, each the shape `GET /api/v1/law/cite` answers; a citation that
 * cannot be read is `not_held` with an `error`, and the others are still read.
 */
export async function POST(request: Request) {
  let parsed: z.infer<typeof body>;
  try {
    const result = body.safeParse(await request.json());
    if (!result.success) throw new Error();
    parsed = result.data;
  } catch {
    return NextResponse.json(
      { error: 'the body is {"refs": [string | {ref, jurisdiction?, on?, lang?}]}' },
      { status: 400 },
    );
  }
  if (parsed.refs.length > CITE_BATCH_MAX) {
    return NextResponse.json(
      { error: `at most ${CITE_BATCH_MAX} refs in one batch` },
      { status: 400 },
    );
  }
  const results = [];
  // One after another: a batch is at most twenty small reads, and the pool is shared.
  for (const entry of parsed.refs) {
    const q = typeof entry === "string" ? { ref: entry } : entry;
    const query = readCiteQuery(q);
    results.push(query.ok ? await cite(db, query.input) : unreadable(q.ref, query.error));
  }
  return NextResponse.json({ results }, { headers: { "Cache-Control": "no-store" } });
}
