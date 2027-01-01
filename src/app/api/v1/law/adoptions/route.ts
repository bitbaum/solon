import { NextResponse } from "next/server";
import { z } from "zod";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { db } from "@/lib/db/client";
import { fileAdoption, listAdoptions } from "@/lib/law/adopt/store";
import { SignedFields, actorFor, answerError, invalidBody } from "@/lib/law/amend/http";

export const dynamic = "force-dynamic";

/**
 * Drafts made from a model (design: docs/design/2026-12-law-as-model.md): an
 * act of one place, as amended, proposed for another. `?model=` an act id
 * lists the drafts that use it as their model; `?for=` an authority key lists
 * the drafts proposed for it. Newest first, each with its latest revision and
 * the support behind it.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const modelActId = params.get("model") ?? undefined;
  const forAuthority = params.get("for") ?? undefined;
  if (forAuthority && !LAW_AUTHORITIES.some((a) => a.key === forAuthority)) {
    return NextResponse.json({ error: "for is not a known authority key" }, { status: 400 });
  }
  const limit = Number(params.get("limit") ?? 50);
  return NextResponse.json({
    adoptions: await listAdoptions(db, {
      modelActId,
      forAuthority,
      limit: Number.isFinite(limit) ? limit : 50,
    }),
  });
}

const FileSchema = z.object({
  /** Chosen by the client, so a signer can name the draft in what they sign. */
  id: z.uuid(),
  /** The model: an act id. */
  act: z.string().min(1).max(100),
  lang: z.string().min(2).max(20),
  /** The authority the draft is proposed for. */
  for: z.string().min(1).max(100),
  /** The act of that authority the draft would take the place of, when one is named. */
  replaces: z.string().min(1).max(100).optional(),
  title: z.string().min(1).max(200),
  rationale: z.string().max(20_000).default(""),
  /** The adaptations; none yet is the model's text as it stands. */
  changes: z.unknown().default([]),
  /** A revision id: file this as a variant of it. */
  forkOf: z.string().min(1).max(100).optional(),
  ...SignedFields,
});

/**
 * File a draft (revision 1), or a variant of another's revision. Signed with
 * `address` + `signature` over amendmentMessage(act: "file"), or by the
 * signed-in account on a request from Solon's own pages. The content hash
 * that is signed covers `adoptedFor: { authority, replaces }`, so it names
 * the place.
 */
export async function POST(req: Request) {
  const parsed = FileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return invalidBody(parsed.error);
  const who = await actorFor(req, parsed.data);
  if (!who.ok) return who.response;
  try {
    const filed = await fileAdoption(db, {
      id: parsed.data.id,
      actor: who.actor,
      actId: parsed.data.act,
      lang: parsed.data.lang,
      forAuthority: parsed.data.for,
      replacesActId: parsed.data.replaces,
      title: parsed.data.title,
      rationale: parsed.data.rationale,
      changes: parsed.data.changes,
      forkOf: parsed.data.forkOf,
    });
    return NextResponse.json(filed, { status: 201 });
  } catch (error) {
    return answerError(error);
  }
}
