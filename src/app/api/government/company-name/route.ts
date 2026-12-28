import { checkAssistantRequest, clientIp } from "@/lib/chat/rate-limit";
import { companyNames, coreOf } from "@/lib/government/company-names";

const SHORTEST = 2;
const LONGEST = 120;

/** Which companies already carry this name, or one like it. The name is not kept. */
export async function GET(req: Request): Promise<Response> {
  const name = new URL(req.url).searchParams.get("name")?.trim() ?? "";
  if (name.length > LONGEST || coreOf(name).length < SHORTEST)
    return Response.json({ error: "Give a name of 2 to 120 letters." }, { status: 400 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "companyName");
  if (!limit.allowed)
    return Response.json({ error: "Please wait a few minutes." }, { status: 429 });
  try {
    return Response.json(await companyNames(name), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "The company register does not answer." }, { status: 502 });
  }
}
