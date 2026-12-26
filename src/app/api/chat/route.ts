import { locales } from "@/i18n/routing";
import { completeStream } from "@bitbaum/ai-kit";
import { sseResponse } from "@bitbaum/ai-kit/sse";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { selfOriginOf } from "@/lib/auth/actor";
import type { ChatEvent } from "@/lib/chat/events";
import { ATTACHMENT_BODY_BYTES, attachmentsSchema, withAttachments } from "@/lib/chat/attachments";
import { readJsonBounded } from "@/lib/chat/body";
import { skippingSpent } from "@/lib/chat/cooldown";
import { chainFor, modelChoiceFields } from "@/lib/chat/model-choice";
import { checkAssistantRequest, toHeaders } from "@/lib/chat/rate-limit";
import { governancePrompt } from "@/lib/chat/prompt";

const Body = z.object({
  locale: z.enum(locales).default("en"),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) }))
    .min(1)
    .max(20),
  /** Text files attached to the last question; read as context. */
  attachments: attachmentsSchema,
  ...modelChoiceFields,
});
export const maxDuration = 45;

export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const session = await auth();
  if (!session) return Response.json({ error: "Sign in to ask Solon." }, { status: 401 });
  // Bound the request before parsing; content-length alone can be absent or forged.
  const read = await readJsonBounded(req, ATTACHMENT_BODY_BYTES);
  if (!read.ok)
    return Response.json(
      {
        error:
          read.status === 413
            ? "This conversation is too long. Start a new one."
            : "A message is required.",
      },
      { status: read.status },
    );
  const body = read.body;
  const parsed = Body.safeParse(body);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user")
    return Response.json({ error: "Send a question of up to 12000 characters." }, { status: 400 });
  // The reader's own key if they sent one, else the free models with their pick first.
  const { chain, env, by, extraHeaders } = chainFor(parsed.data);
  if (!chain.length)
    return Response.json(
      {
        error:
          "Solon's AI is not configured yet. You can still read the rules or draft a proposal below.",
      },
      { status: 503 },
    );
  const limit = await checkAssistantRequest(session.actorId, "chat");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before asking again." },
      { status: 429, headers: toHeaders(limit) },
    );
  return sseResponse<ChatEvent>(
    async (emit, signal) => {
      let finished = false;
      for await (const delta of completeStream({
        ...skippingSpent(chain),
        env,
        extraHeaders,
        feature: "governance-chat",
        messages: [
          { role: "system", content: governancePrompt(parsed.data.locale) },
          ...parsed.data.messages.map((m, i, all) =>
            i === all.length - 1
              ? { ...m, content: withAttachments(m.content, parsed.data.attachments) }
              : m,
          ),
        ],
        maxTokens: 2400,
        timeoutMs: 35000,
        signal,
      })) {
        if (delta.type === "text") emit({ type: "text", text: delta.text });
        if (delta.type === "end") {
          if (!delta.text.trim()) throw new Error("Empty answer");
          emit({ type: "done", text: delta.text, model: delta.id, by });
          finished = true;
        }
      }
      if (!finished && !signal.aborted) throw new Error("Incomplete answer");
    },
    {
      signal: req.signal,
      onError: () => ({
        type: "error",
        error: "Solon could not answer just now. Try again, or open the rules below.",
      }),
    },
  );
}
