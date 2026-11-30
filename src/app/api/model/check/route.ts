import { checkOwnKey } from "@bitbaum/ai-kit/choice";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Does this key work, and which models can it use? Asked by the model sheet
 * the moment a key is pasted. The vendor itself is asked (ai-kit), no tokens
 * are spent, and the key is neither kept nor logged here: it stays in the
 * reader's browser and travels with their own questions.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "modelCheck");
  if (!limit.allowed)
    return Response.json(
      { ok: false, reachable: true, message: "Please wait a few minutes.", models: [] },
      { status: 429, headers: toHeaders(limit) },
    );
  const read = await readJsonBounded(req, 2_000);
  const result = await checkOwnKey(read.ok ? read.body : null);
  return Response.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
