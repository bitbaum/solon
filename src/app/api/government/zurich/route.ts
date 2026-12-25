import { z } from "zod";
import { locales } from "@/i18n/routing";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { findInZurich } from "@/lib/government/zurich";

const Body = z.object({
  need: z.string().trim().min(2).max(200),
  locale: z.enum(locales).default("en"),
});

/**
 * Finds the office or service for what a person needs. Sent in the body, never
 * in the address: "social assistance" beside an internet address is nobody's
 * business, and addresses end up in logs. No model is asked and nothing is kept.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req, 2_000);
  const parsed = read.ok ? Body.safeParse(read.body) : null;
  if (!parsed?.success)
    return Response.json({ error: "Say in a few words what you need." }, { status: 400 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "government");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before searching again." },
      { status: 429, headers: toHeaders(limit) },
    );
  return Response.json(findInZurich(parsed.data.need, parsed.data.locale), {
    headers: { "Cache-Control": "no-store" },
  });
}
