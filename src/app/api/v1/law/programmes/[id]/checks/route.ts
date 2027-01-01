import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { runProgrammeChecks } from "@/lib/law/checks/run";
import { loadProgramme } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

/**
 * The checks of a programme's latest revision, derived now and stored
 * nowhere. Each has one of three outcomes: `passed`, `open` (with what to
 * look at and its source) or `not_checked` (with why). A check reads words
 * and figures; none says whether a draft is lawful or wise.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const programme = await loadProgramme(db, id);
  if (!programme) return NextResponse.json({ error: "no such programme" }, { status: 404 });
  const report = await runProgrammeChecks(db, programme.authority, programme.latest.items, "en");
  return NextResponse.json({
    programme: id,
    revision: programme.latest.revision,
    checks: report.results,
  });
}
