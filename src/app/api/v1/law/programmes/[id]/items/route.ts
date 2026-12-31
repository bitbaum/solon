import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { SignedFields, actorFor, answerError, invalidBody } from "@/lib/law/amend/http";
import { PROGRAMME_LIMITS } from "@/lib/law/programme/hash";
import { addItem } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

const AddSchema = z.object({
  amendment: z.uuid(),
  note: z.string().max(PROGRAMME_LIMITS.note).optional(),
  ...SignedFields,
});

/**
 * Add one draft at its latest revision, or move a draft the programme already
 * holds to its latest revision. It is the next revision of the programme with
 * the rest of its list unchanged, so it is signed like one:
 * programmeMessage(act: "file") with the next revision’s number and hash, or the signed-in account.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = AddSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return invalidBody(parsed.error);
  const who = await actorFor(req, parsed.data);
  if (!who.ok) return who.response;
  try {
    const revised = await addItem(db, {
      programmeId: id,
      actor: who.actor,
      amendment: parsed.data.amendment,
      note: parsed.data.note,
    });
    return NextResponse.json(revised, { status: 201 });
  } catch (error) {
    return answerError(error);
  }
}
