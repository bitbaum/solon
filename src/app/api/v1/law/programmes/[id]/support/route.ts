import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { SignedFields, actorFor, answerError, invalidBody } from "@/lib/law/amend/http";
import { PROGRAMME_LIMITS } from "@/lib/law/programme/hash";
import { supportProgramme } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

const SupportSchema = z.object({
  revision: z.number().int().min(1),
  kind: z.enum(["support", "withdraw"]).default("support"),
  /**
   * For a key: the signature over each draft's own amendmentMessage, by
   * amendment id, so every support row can be recounted as a single one can.
   */
  itemSignatures: z
    .record(z.uuid(), z.string().min(1).max(200))
    .refine((map) => Object.keys(map).length <= PROGRAMME_LIMITS.items)
    .optional(),
  ...SignedFields,
});

/**
 * Stand behind every draft of one programme revision in one act, or stop.
 * A support is written on each draft not already supported, and one event
 * says the person supports all of it. Signed over programmeMessage(act: kind)
 * with the revision's content hash, which covers every draft's own hash, plus
 * `itemSignatures`; or by the signed-in account. Answers with the number of
 * people who support all of it as it now stands.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = SupportSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return invalidBody(parsed.error);
  const who = await actorFor(req, parsed.data);
  if (!who.ok) return who.response;
  try {
    const support = await supportProgramme(db, {
      actor: who.actor,
      programmeId: id,
      revision: parsed.data.revision,
      kind: parsed.data.kind,
      itemSignatures: parsed.data.itemSignatures,
    });
    return NextResponse.json({ support });
  } catch (error) {
    return answerError(error);
  }
}
