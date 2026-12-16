import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isSameOrigin } from "@/lib/auth/actor";
import { isFounder } from "@/lib/domain/founder";
import { approveLawDraft, rejectLawDraft } from "@/lib/domain/law-drafts";

/** The founder's decision on a draft. To everyone else there is nothing here. */
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve") }),
  z.object({ action: z.literal("reject"), reason: z.string().max(4000) }),
]);

export async function POST(req: Request, ctx: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await ctx.params;
  const actorId = (await auth())?.actorId;
  if (!actorId || !isSameOrigin(req) || !isFounder(actorId))
    return NextResponse.json({ code: "not_found" }, { status: 404 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ code: "failed" }, { status: 400 });
  const result =
    parsed.data.action === "approve"
      ? await approveLawDraft(draftId, actorId)
      : await rejectLawDraft(draftId, actorId, parsed.data.reason);
  if (result.ok) return NextResponse.json(result);
  return NextResponse.json({ code: result.code }, { status: 409 });
}
