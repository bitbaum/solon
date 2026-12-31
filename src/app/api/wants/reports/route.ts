import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { checkAssistantRequest, clientIp } from "@/lib/chat/rate-limit";
import { townOf } from "@/lib/config/places/towns";
import { db, dbConfigured } from "@/lib/db/client";
import { MAX_COST, MAX_DAYS, report, reportsIn } from "@/lib/wants/reports";
import { WantError } from "@/lib/wants/store";

export const dynamic = "force-dynamic";

const no = (status: number, problem: string) => Response.json({ problem }, { status });
const amount = (x: unknown, max: number): x is number | null =>
  x === null || (Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max);

export async function GET(req: Request): Promise<Response> {
  const town = new URL(req.url).searchParams.get("town") ?? "";
  if (!townOf(town)) return no(404, "unknown");
  if (!dbConfigured()) return no(503, "failed");
  try {
    return Response.json(
      { reported: await reportsIn(db, town) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("want reports not read", (error as { code?: string })?.code ?? "unknown");
    return no(503, "failed");
  }
}

/** Two numbers about one want, or neither to take them back. */
export async function POST(req: Request): Promise<Response> {
  if (req.headers.get("origin") !== selfOriginOf(req)) return no(403, "failed");
  const read = await readJsonBounded(req, 1_000);
  if (!read.ok) return no(400, "failed");
  const { town, want, device, cost, days } = (read.body ?? {}) as Record<string, unknown>;
  if (
    typeof town !== "string" ||
    typeof want !== "string" ||
    typeof device !== "string" ||
    !/^[\w-]{16,64}$/.test(device) ||
    !amount(cost, MAX_COST) ||
    !amount(days, MAX_DAYS)
  )
    return no(400, "failed");
  if (!(await checkAssistantRequest(clientIp(req.headers), "wants")).allowed)
    return no(429, "slow");
  try {
    await report(db, { town, want, device, cost, days }, new Date().toISOString().slice(0, 10));
    return Response.json({ reported: await reportsIn(db, town) });
  } catch (error) {
    if (error instanceof WantError) return no(400, error.problem);
    console.error("want report not kept", (error as { code?: string })?.code ?? "unknown");
    return no(503, "failed");
  }
}
