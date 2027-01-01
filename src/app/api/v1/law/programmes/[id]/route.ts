import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { loadProgramme } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

/**
 * One programme: every revision with its items (each a draft pinned to one
 * revision's content hash), and the support behind the latest. `support.all`
 * counts the people who said they support all of it and still support every
 * draft; `support.items` is each draft's own count, which also counts people
 * who support only that draft.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const programme = await loadProgramme(db, id);
  if (!programme) return NextResponse.json({ error: "no such programme" }, { status: 404 });
  return NextResponse.json({
    programme: {
      ...programme,
      support: { ...programme.support, items: Object.fromEntries(programme.support.items) },
    },
  });
}
