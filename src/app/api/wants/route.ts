import { auth } from "@/lib/auth";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { checkAssistantRequest, clientIp } from "@/lib/chat/rate-limit";
import { placesConfig } from "@/lib/config/places";
import { townOf } from "@/lib/config/places/towns";
import { db, dbConfigured } from "@/lib/db/client";
import { ownProfiles } from "@/lib/people/store";
import { saidIn, sayNeed, sayOffer, WantError } from "@/lib/wants/store";

export const dynamic = "force-dynamic";

const no = (status: number, problem: string) => Response.json({ problem }, { status });

/** What has been said in a town, and the signed-in reader's own profiles to offer under. */
export async function GET(req: Request): Promise<Response> {
  const town = new URL(req.url).searchParams.get("town") ?? "";
  if (!townOf(town)) return no(404, "unknown");
  if (!dbConfigured()) return no(503, "failed");
  try {
    const session = await auth().catch(() => null);
    const [said, own] = await Promise.all([
      saidIn(db, town),
      session ? ownProfiles(db, placesConfig, session.accountId, "en") : null,
    ]);
    return Response.json(
      {
        said,
        profiles:
          own?.filter((p) => !p.hidden).map(({ id, name, handle }) => ({ id, name, handle })) ??
          null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("wants not read", (error as { code?: string })?.code ?? "unknown");
    return no(503, "failed");
  }
}

/** One want said or taken back. Anybody may say a need; an offer needs a public profile. */
export async function POST(req: Request): Promise<Response> {
  if (req.headers.get("origin") !== selfOriginOf(req)) return no(403, "failed");
  const read = await readJsonBounded(req, 1_000);
  if (!read.ok) return no(400, "failed");
  const { town, want, device, profile, on } = (read.body ?? {}) as Record<string, unknown>;
  if (typeof town !== "string" || typeof want !== "string" || typeof on !== "boolean")
    return no(400, "failed");
  if (!(await checkAssistantRequest(clientIp(req.headers), "wants")).allowed)
    return no(429, "slow");
  const day = new Date().toISOString().slice(0, 10);
  try {
    if (typeof profile === "string") {
      const session = await auth().catch(() => null);
      if (!session) return no(401, "signIn");
      await sayOffer(db, { town, want, accountId: session.accountId, profileId: profile, on }, day);
    } else {
      if (typeof device !== "string" || !/^[\w-]{16,64}$/.test(device)) return no(400, "failed");
      await sayNeed(db, { town, want, device, on }, day);
    }
    return Response.json({ said: await saidIn(db, town) });
  } catch (error) {
    if (error instanceof WantError) return no(400, error.problem);
    console.error("want not kept", (error as { code?: string })?.code ?? "unknown");
    return no(503, "failed");
  }
}
