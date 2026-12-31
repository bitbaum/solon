import { NextResponse } from "next/server";
import { z } from "zod";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { db } from "@/lib/db/client";
import { SignedFields, actorFor, answerError, invalidBody } from "@/lib/law/amend/http";
import { PROGRAMME_LIMITS } from "@/lib/law/programme/hash";
import { ItemSchema } from "@/lib/law/programme/http";
import { fileProgramme, listProgrammes } from "@/lib/law/programme/store";

export const dynamic = "force-dynamic";

/**
 * Reform programmes (design: docs/design/2026-12-reform-programme.md): one
 * aim for one place, holding several drafts. `?authority=` lists the
 * programmes for it. Newest first, each at its latest revision with the
 * number of people who support all of it. Never ranked.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const authority = params.get("authority") ?? undefined;
  if (authority && !LAW_AUTHORITIES.some((a) => a.key === authority)) {
    return NextResponse.json({ error: "authority is not a known authority key" }, { status: 400 });
  }
  const limit = Number(params.get("limit") ?? 50);
  return NextResponse.json({
    programmes: await listProgrammes(db, {
      authority,
      limit: Number.isFinite(limit) ? limit : 50,
    }),
  });
}

const FileSchema = z.object({
  /** Chosen by the client, so a signer can name the programme in what they sign. */
  id: z.uuid(),
  authority: z.string().min(1).max(100),
  title: z.string().min(1).max(PROGRAMME_LIMITS.title),
  aim: z.string().min(1).max(PROGRAMME_LIMITS.aim),
  items: z.array(ItemSchema).max(PROGRAMME_LIMITS.items).default([]),
  /** A programme revision id: file this as a variant of it. */
  forkOf: z.uuid().optional(),
  ...SignedFields,
});

/**
 * File a programme (revision 1), or a variant of another's revision. Signed
 * with `address` + `signature` over programmeMessage(act: "file"), or by the
 * signed-in account on a request from this site's own pages. The content hash
 * that is signed covers the authority, the words and every item's own hash.
 */
export async function POST(req: Request) {
  const parsed = FileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return invalidBody(parsed.error);
  const who = await actorFor(req, parsed.data);
  if (!who.ok) return who.response;
  try {
    const filed = await fileProgramme(db, {
      id: parsed.data.id,
      actor: who.actor,
      authority: parsed.data.authority,
      title: parsed.data.title,
      aim: parsed.data.aim,
      items: parsed.data.items,
      forkOf: parsed.data.forkOf,
    });
    return NextResponse.json(filed, { status: 201 });
  } catch (error) {
    return answerError(error);
  }
}
