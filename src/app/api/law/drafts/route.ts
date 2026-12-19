import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isSameOrigin } from "@/lib/auth/actor";
import { createLawDraft } from "@/lib/domain/law-drafts";
import { EVIDENCE_MAX, SUMMARY_MAX } from "@/lib/domain/law-draft";
import { BODY_MAX, TITLE_MAX } from "@/lib/domain/proposal-draft";
import { URL_MAX } from "@/lib/law/draft/evidence";

/** Save a private law draft for the signed-in account. Membership is not needed. */
const Body = z.object({
  act: z.string().max(120),
  art: z.string().max(80),
  jurisdiction: z.enum(["CH", "LI"]),
  lang: z.enum(["de", "fr", "it"]),
  title: z.string().max(TITLE_MAX),
  summary: z.string().max(SUMMARY_MAX),
  why: z.string().max(BODY_MAX),
  after: z.string().max(BODY_MAX),
  evidence: z.array(z.string().max(URL_MAX * 4)).max(EVIDENCE_MAX),
  showName: z.boolean(),
  source: z.enum(["biaslens", "direct"]),
  sourceUrl: z.string().max(URL_MAX).nullable(),
});

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ code: "signin" }, { status: 403 });
  const session = await auth();
  if (!session?.actorId) return NextResponse.json({ code: "signin" }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ code: "failed" }, { status: 400 });
  const result = await createLawDraft(parsed.data, {
    actorId: session.actorId,
    name: session.user.name,
  });
  if (result.ok) return NextResponse.json({ id: result.id }, { status: 201 });
  return NextResponse.json(
    { code: result.code },
    { status: result.code.startsWith("limit") ? 429 : 422 },
  );
}
