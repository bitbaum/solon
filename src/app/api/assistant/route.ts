import { complete } from "@bitbaum/ai-kit";
import { sseResponse } from "@bitbaum/ai-kit/sse";
import { z } from "zod";
import { locales } from "@/i18n/routing";
import { ABOUT, conversation, instructions } from "@/lib/assistant/answer";
import type { AssistantEvent } from "@/lib/assistant/events";
import { PAGE_TEXT_CHARS, textPieces } from "@/lib/assistant/page";
import { pageSources, siteHref } from "@/lib/assistant/page-facts";
import { assistantTools, nearest } from "@/lib/assistant/tools";
import { selfOriginOf } from "@/lib/auth/actor";
import { ATTACHMENT_BODY_BYTES, attachmentsSchema } from "@/lib/chat/attachments";
import { readJsonBounded } from "@/lib/chat/body";
import { chainFor, modelChoiceFields } from "@/lib/chat/model-choice";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { withDeadline } from "@/lib/law/ask/guard";
import { gather, writeReport } from "@/lib/statistics/research";
import { researchTools } from "@/lib/statistics/research-tools";

export const dynamic = "force-dynamic";
export const maxDuration = 120;
const DEADLINE_MS = (maxDuration - 8) * 1000;
/** Sources shown when no answer passed the check. */
const SHOWN_UNVERIFIED = 5;

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) }))
    .min(1)
    .max(20),
  page: z.object({
    path: z.string().startsWith("/").max(300),
    search: z.string().max(2000).default(""),
    text: z.string().max(PAGE_TEXT_CHARS).optional(),
  }),
  attachments: attachmentsSchema,
  locale: z.enum(locales).default("en"),
  ...modelChoiceFields,
});

/**
 * The assistant on every page. It answers from the page the reader is on
 * (lib/assistant/page-facts.ts), Solon's statistics and law, and shows an answer
 * only when every number and citation in it is one its sources hold. Public and
 * read-only, bounded by origin, size and a rate per address; free models, or
 * the reader's own key.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req, ATTACHMENT_BODY_BYTES);
  if (!read.ok)
    return Response.json({ error: "Send a shorter question." }, { status: read.status });
  const parsed = Body.safeParse(read.body);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user")
    return Response.json({ error: "Send a question." }, { status: 400 });
  const { chain, env, by, extraHeaders } = chainFor(parsed.data);
  if (!chain.length)
    return Response.json({ error: "The assistant is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "assistant");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before asking again." },
      { status: 429, headers: toHeaders(limit) },
    );
  const { messages, page, attachments, locale } = parsed.data;
  const question = messages.at(-1)!.content;
  const context = conversation(messages.slice(0, -1));

  return sseResponse<AssistantEvent>(
    (emit, signal) =>
      withDeadline(
        (async () => {
          emit({ type: "step", step: "search" });
          const known = [
            // A page that cannot be read again is no reason not to answer from the rest.
            ...(await pageSources(page).catch((error) => {
              console.error(
                "assistant: page facts failed:",
                error instanceof Error ? error.message : error,
              );
              return [];
            })),
            ...(attachments ?? []).flatMap((f) =>
              textPieces(f.content).map((text) => ({ text: `In the reader's file: ${text}` })),
            ),
            ABOUT,
          ];
          const tools = assistantTools(
            researchTools({ db, config: placesConfig, env: process.env }),
            locale,
          );
          const ask = { chain, env, extraHeaders, signal };
          const run = await gather({
            question,
            context,
            known,
            tools,
            web: tools.web === true,
            maxRounds: 2,
            call: (options) =>
              complete({ ...options, ...ask, feature: "assistant", timeoutMs: 10_000 }),
            onStep: (tool, args) =>
              emit({
                type: "activity",
                tool,
                detail: String(
                  args.query ?? args.place ?? args.metric ?? args.key ?? args.topic ?? "",
                ),
              }),
          });
          emit({
            type: "sources",
            sources: run.sources.map((s) => (s.href ? { ...s, href: siteHref(s.href) } : s)),
          });
          emit({ type: "step", step: "write" });
          const answer = await writeReport({
            question,
            context,
            sources: run.sources,
            language: locale,
            instructions: instructions(locale),
            write: (turns) =>
              complete({
                messages: turns,
                ...ask,
                feature: "assistant",
                maxTokens: 1200,
                timeoutMs: 15_000,
              }),
          });
          if (answer.ok) {
            emit({ type: "done", text: answer.text, model: answer.model, by });
            return;
          }
          console.warn("assistant: answer refused:", answer.problems.join("; ").slice(0, 500));
          emit({
            type: "unverified",
            ids: nearest(run.sources, question, SHOWN_UNVERIFIED).map((s) => s.id),
          });
        })(),
        DEADLINE_MS,
      ),
    {
      signal: req.signal,
      onError: (error) => {
        console.error("assistant: turn failed:", error instanceof Error ? error.message : error);
        return { type: "error", error: "Solon could not answer just now." };
      },
    },
  );
}
