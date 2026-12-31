import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { loadAdoption } from "@/lib/law/adopt/store";

export const dynamic = "force-dynamic";

/**
 * One draft made from a model: everything an amendment answers with (every
 * revision with its hash and support, whether the model has changed under it,
 * the redline), the place it is proposed for with that place's official
 * routes, and the names its text still carries that the place does not have.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const adoption = await loadAdoption(db, id);
  if (!adoption) return NextResponse.json({ error: "no such draft" }, { status: 404 });
  // The vocabularies the names were read with are the page's working data, not part of the answer.
  return NextResponse.json({ adoption: { ...adoption, vocabulary: undefined } });
}
