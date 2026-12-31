import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { loadAdoption } from "@/lib/law/adopt/store";
import { SignedFields, actorFor, answerError, invalidBody } from "@/lib/law/amend/http";
import { reviseAmendment } from "@/lib/law/amend/store";

export const dynamic = "force-dynamic";

const ReviseSchema = z.object({
  lang: z.string().min(2).max(20),
  title: z.string().min(1).max(200),
  rationale: z.string().max(20_000).default(""),
  /** Every adaptation the draft now makes to the model, not only the new ones. */
  changes: z.unknown(),
  ...SignedFields,
});

/**
 * The author files the draft's next revision, written against the model's
 * text in force now. The place it is proposed for cannot change. Support
 * given to earlier revisions stays with them; anyone else makes a variant
 * (POST /api/v1/law/adoptions with `forkOf`).
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = ReviseSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return invalidBody(parsed.error);
  const who = await actorFor(req, parsed.data);
  if (!who.ok) return who.response;
  if (!(await loadAdoption(db, id))) {
    return NextResponse.json({ error: "no such draft" }, { status: 404 });
  }
  try {
    const revised = await reviseAmendment(db, {
      amendmentId: id,
      actor: who.actor,
      lang: parsed.data.lang,
      title: parsed.data.title,
      rationale: parsed.data.rationale,
      changes: parsed.data.changes,
    });
    return NextResponse.json(revised, { status: 201 });
  } catch (error) {
    return answerError(error);
  }
}
