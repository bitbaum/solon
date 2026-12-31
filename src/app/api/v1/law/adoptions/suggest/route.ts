import { NextResponse } from "next/server";
import { z } from "zod";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { firstToAnswer } from "@/lib/chat/first-to-answer";
import { chainFor } from "@/lib/chat/model-choice";
import { checkAssistantRequest, clientIp } from "@/lib/chat/rate-limit";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { db } from "@/lib/db/client";
import { misfitsOf } from "@/lib/law/adopt/store";
import { SUGGEST_MAX_CHARS, readSuggestion, suggestMessages } from "@/lib/law/adopt/suggest";
import { loadAmendment, provisionsInForce } from "@/lib/law/amend/store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const CALL_MS = 25_000;

const Schema = z.object({
  /** The draft the provision belongs to. */
  adoption: z.uuid(),
  /** The provision's anchor in the model act. */
  path: z.string().min(1).max(200),
});

/**
 * A suggested wording for one provision of a draft that still names what is
 * the model's own. The server reads the provision itself (the model's text in
 * force), asks a free model, and answers with the suggestion and the names it
 * still carries. Nothing is stored: the person takes it, changes it or leaves
 * it, and only what they then file is recorded.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req)) {
    return NextResponse.json({ code: "origin" }, { status: 403 });
  }
  const read = await readJsonBounded(req, 2_000);
  const parsed = Schema.safeParse(read.ok ? read.body : null);
  if (!parsed.success) return NextResponse.json({ code: "body" }, { status: 400 });
  const { chain, env, extraHeaders } = chainFor({});
  if (chain.length === 0) return NextResponse.json({ code: "unavailable" }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "adapt");
  if (!limit.allowed) return NextResponse.json({ code: "rate" }, { status: 429 });

  const draft = await loadAmendment(db, parsed.data.adoption);
  if (!draft?.adoptedFor) return NextResponse.json({ code: "draft" }, { status: 404 });
  const lang = draft.revisions.at(-1)!.lang;
  const provision = (await provisionsInForce(db, draft.actId, lang)).find(
    (p) => p.path === parsed.data.path,
  );
  if (!provision) return NextResponse.json({ code: "provision" }, { status: 404 });
  if (provision.text.length > SUGGEST_MAX_CHARS) {
    return NextResponse.json({ code: "long" }, { status: 422 });
  }
  const one = [{ id: provision.path, heading: provision.heading, text: provision.text }];
  const report = await misfitsOf(one, lang, draft.authority, draft.adoptedFor.authority);
  const names = report.checked ? (report.misfits[0]?.names ?? []) : [];
  if (names.length === 0) return NextResponse.json({ code: "nothing" }, { status: 422 });

  const label = (key: string) => LAW_AUTHORITIES.find((a) => a.key === key)?.label ?? key;
  try {
    const { text } = await firstToAnswer({
      messages: suggestMessages({
        heading: provision.heading,
        text: provision.text,
        lang,
        names,
        model: label(draft.authority),
        target: label(draft.adoptedFor.authority),
      }),
      chain,
      env,
      extraHeaders,
      maxTokens: 2_500,
      temperature: 0.1,
      feature: "law-adopt",
      timeoutMs: CALL_MS,
      reasoning: "light",
      signal: req.signal,
    });
    const suggestion = readSuggestion(text, provision.text);
    if (!suggestion) return NextResponse.json({ code: "none" }, { status: 502 });
    const after = await misfitsOf(
      [{ ...one[0]!, text: suggestion }],
      lang,
      draft.authority,
      draft.adoptedFor.authority,
    );
    return NextResponse.json({
      suggestion,
      stillNames: after.checked ? (after.misfits[0]?.names.map((n) => n.name) ?? []) : [],
    });
  } catch {
    return NextResponse.json({ code: "unavailable" }, { status: 503 });
  }
}
