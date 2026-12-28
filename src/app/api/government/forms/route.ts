import { createFormAssistHandler } from "@bitbaum/ai-kit/server";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { firstToAnswer } from "@/lib/chat/first-to-answer";
import { chainFor } from "@/lib/chat/model-choice";
import { checkAssistantRequest, clientIp } from "@/lib/chat/rate-limit";
import { CERTIFICATE_FORM } from "@/lib/certificates/wish";
import { FORMS } from "@/lib/government/forms";
import { PLAN_FORMS } from "@/lib/government/plan-view";
import { READY_FORMS } from "@/lib/government/ready";

export const maxDuration = 60;
const CALL_MS = 25_000;

const fill = createFormAssistHandler({
  targets: [...FORMS, ...PLAN_FORMS, ...READY_FORMS, CERTIFICATE_FORM],
  authorize: async (request) => {
    if (request.headers.get("origin") !== selfOriginOf(request))
      return { ok: false, status: 403, error: "Request origin was not recognized." };
    if (!chainFor({}).chain.length)
      return { ok: false, status: 503, error: "The assistant is not available just now." };
    const limit = await checkAssistantRequest(clientIp(request.headers), "forms");
    return limit.allowed
      ? { ok: true }
      : { ok: false, status: 429, error: "Please wait a few minutes." };
  },
  complete: async ({ system, prompt, maxTokens, temperature }) => {
    const { chain, env, extraHeaders } = chainFor({});
    const { text } = await firstToAnswer({
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
      chain,
      env,
      extraHeaders,
      maxTokens,
      temperature,
      feature: "government-forms",
      timeoutMs: CALL_MS,
      reasoning: "light",
    });
    return text;
  },
});

/** What a person said, as the fields of a letter, an association (forms.ts) or a plan (plan-view.ts). Nothing is kept. */
export async function POST(req: Request): Promise<Response> {
  const read = await readJsonBounded(req, 24_000);
  if (!read.ok) return Response.json({ ok: false, error: "That is too long." }, { status: 400 });
  return fill(
    new Request(req.url, {
      method: "POST",
      headers: req.headers,
      body: JSON.stringify(read.body),
      signal: req.signal,
    }),
  );
}
