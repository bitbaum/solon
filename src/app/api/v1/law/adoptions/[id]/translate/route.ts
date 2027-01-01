import { complete, freeChain, usableChain } from "@bitbaum/ai-kit";
import { z } from "zod";
import { locales } from "@/i18n/routing";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { db } from "@/lib/db/client";
import { loadAdoption } from "@/lib/law/adopt/store";
import { PASSAGES_PER_REQUEST, proposedPassages } from "@/lib/law/adopt/translation";
import {
  cachedTranslations,
  isCrawler,
  textHash,
  translateMissing,
  translationPause as pause,
} from "@/lib/law/translate";

const Body = z.object({ to: z.enum(locales) });

/**
 * Translates the words a draft proposes into the reader's language, when a
 * reader asks. The same path as an act's page (/api/law/translate): the words
 * are read here and never sent by the client, only free models answer, the
 * same limit and the same pause hold, and what is held is not asked again.
 * A long draft is translated a part at a time, one part per request.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req);
  if (!read.ok) return Response.json({ error: "Send a shorter request." }, { status: read.status });
  const parsed = Body.safeParse(read.body);
  if (!parsed.success) return Response.json({ error: "Name a language." }, { status: 400 });
  if (isCrawler(req.headers.get("user-agent"))) return new Response(null, { status: 204 });
  const chain = usableChain(freeChain("SOLON"), process.env);
  if (!chain.length || pause.active())
    return Response.json({ error: "Translation is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "translate");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before asking again." },
      { status: 429, headers: toHeaders(limit) },
    );

  const { id } = await ctx.params;
  const { to } = parsed.data;
  const adoption = await loadAdoption(db, id);
  if (!adoption) return Response.json({ error: "no such draft" }, { status: 404 });
  const from = adoption.revisions.at(-1)!.lang;
  const passages = proposedPassages(adoption.amended);
  const held = await cachedTranslations(db, passages, to);
  const result = await translateMissing(
    db,
    passages.filter((p) => !held.has(textHash(p))).slice(0, PASSAGES_PER_REQUEST),
    from,
    to,
    (messages) =>
      complete({
        messages,
        chain,
        env: process.env,
        feature: "law-translate",
        maxTokens: 6000,
        timeoutMs: 90_000,
      }).then((r) => ({ text: r.text, id: r.id })),
    { onUnanswered: pause.start },
  );
  return Response.json(result, { status: result.failed > 0 && result.kept === 0 ? 502 : 200 });
}
