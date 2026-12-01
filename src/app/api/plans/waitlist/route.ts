import { joinWaitlist, readWaitlistEntry, waitlistTiers } from "@bitbaum/paykit/plans";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { TIERS } from "@/lib/config/plans";
import { db } from "@/lib/db/client";
import { notifyWaitlist } from "@/lib/plans/notify";
import { waitlistStore } from "@/lib/plans/waitlist";

export const dynamic = "force-dynamic";

/**
 * Somebody asks to be told when a paid tier can be bought (/pricing). The
 * rules are paykit's (`joinWaitlist`): only a tier that is on a waitlist, one
 * row per person and tier. Here: who may call it and how often.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ ok: false }, { status: 403 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "waitlist");
  if (!limit.allowed)
    return Response.json({ ok: false }, { status: 429, headers: toHeaders(limit) });
  const read = await readJsonBounded(req, 1_000);
  try {
    const body = read.ok ? read.body : null;
    const tiers = waitlistTiers(TIERS);
    const result = await joinWaitlist({ body, tiers, store: waitlistStore(db) });
    // Somebody new: one mail to the owner, not awaited (lib/plans/notify.ts).
    const entry = readWaitlistEntry(body, tiers);
    if (result.body.ok && !result.body.already && entry.ok) void notifyWaitlist(entry.entry);
    return Response.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    // The table could not be written: say so, so the page asks to try again.
    return Response.json({ ok: false }, { status: 503 });
  }
}
