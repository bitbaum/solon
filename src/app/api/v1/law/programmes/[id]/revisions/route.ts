import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { SignedFields, actorFor, answerError, invalidBody } from "@/lib/law/amend/http";
import { PROGRAMME_LIMITS } from "@/lib/law/programme/hash";
import { ItemSchema } from "@/lib/law/programme/http";
import { reviseProgramme } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

const ReviseSchema = z.object({
  title: z.string().min(1).max(PROGRAMME_LIMITS.title).optional(),
  aim: z.string().min(1).max(PROGRAMME_LIMITS.aim).optional(),
  /** The whole ordered list; left out, the list stays as it is. */
  items: z.array(ItemSchema).max(PROGRAMME_LIMITS.items).optional(),
  ...SignedFields,
});

/**
 * The author files the next revision: new words, or another list of drafts.
 * Earlier revisions stay, with the support they had. Signed over
 * programmeMessage(act: "file") with the new revision’s number and hash, or
 * by the signed-in account.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = ReviseSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return invalidBody(parsed.error);
  const who = await actorFor(req, parsed.data);
  if (!who.ok) return who.response;
  try {
    const revised = await reviseProgramme(db, {
      programmeId: id,
      actor: who.actor,
      title: parsed.data.title,
      aim: parsed.data.aim,
      items: parsed.data.items,
    });
    return NextResponse.json(revised, { status: 201 });
  } catch (error) {
    return answerError(error);
  }
}
