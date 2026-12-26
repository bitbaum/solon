import { complete, NoVisionLinkError } from "@bitbaum/ai-kit";
import { sseResponse } from "@bitbaum/ai-kit/sse";
import { z } from "zod";
import { locales } from "@/i18n/routing";
import { ABOUT, conversation, instructions } from "@/lib/assistant/answer";
import type { AssistantEvent } from "@/lib/assistant/events";
import {
  dealingCards,
  isGovernment,
  likelyDealings,
  LOOK_IN_ZURICH,
  urgent,
} from "@/lib/assistant/government";
import { PAGE_TEXT_CHARS, textPieces } from "@/lib/assistant/page";
import { pageSources, siteHref } from "@/lib/assistant/page-facts";
import { readPictures } from "@/lib/assistant/pictures";
import { assistantTools, changeRoutes, nearest } from "@/lib/assistant/tools";
import { selfOriginOf } from "@/lib/auth/actor";
import { permitGuide } from "@/lib/government/permit-guide";
import { assistantAttachmentsSchema, PICTURE_BODY_BYTES } from "@/lib/chat/attachments";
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
/** A photographed letter is read into words first. */
const PICTURE_MS = 30_000;
/** All the models together may take this long to look up, and to write. */
const LOOK_UP_MS = 20_000;
const WRITE_MS = 40_000;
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
  attachments: assistantAttachmentsSchema,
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
  const read = await readJsonBounded(req, PICTURE_BODY_BYTES);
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
  /** What the reader has said so far: a permit named two questions ago still counts. */
  const asked = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n");
  const government = isGovernment(page.path);
  const pictures = attachments.flatMap((a) => (a.kind === "image" ? [a] : []));
  const files = attachments.flatMap((a) => (a.kind === "text" ? [a.content] : []));

  return sseResponse<AssistantEvent>(
    (emit, signal) =>
      withDeadline(
        (async () => {
          const ask = { chain, env, extraHeaders };
          const within = (ms: number) => AbortSignal.any([signal, AbortSignal.timeout(ms)]);
          if (pictures.length) {
            emit({ type: "step", step: "picture" });
            const reading = within(PICTURE_MS);
            try {
              files.push(
                await readPictures(pictures, (turns) =>
                  complete({
                    messages: turns,
                    ...ask,
                    signal: reading,
                    feature: "assistant",
                    maxTokens: 2500,
                    timeoutMs: 20_000,
                  }),
                ),
              );
            } catch (error) {
              if (signal.aborted) throw error;
              // An answer that passed over the letter would be an answer to something else.
              console.warn(
                "assistant: picture not read:",
                error instanceof NoVisionLinkError ? "no model that sees" : String(error),
              );
              emit({ type: "error", error: "The picture could not be read.", kind: "picture" });
              return;
            }
          }
          emit({ type: "step", step: "search" });
          const known = [
            // A page that cannot be read again is no reason not to answer from the rest.
            ...(await pageSources(page, locale, asked).catch((error) => {
              console.error(
                "assistant: page facts failed:",
                error instanceof Error ? error.message : error,
              );
              return [];
            })),
            ...files.flatMap((content) =>
              textPieces(content).map((text) => ({ text: `In the reader's file: ${text}` })),
            ),
            ...urgent(question, locale),
            // Checked rules on residence permits, so no model has to conclude one.
            ...permitGuide(asked).map(({ text, title, url }) => ({
              text: `${title}: ${text}`,
              href: siteHref(url),
            })),
            ABOUT,
            // The official ways to change the law of a place the question names: in hand from the
            // start, so the answer does not hang on a model thinking to look.
            ...changeRoutes(question, locale),
          ];
          const tools = assistantTools(
            researchTools({ db, config: placesConfig, env: process.env }),
            locale,
            { asked, government },
          );
          const lookUp = within(LOOK_UP_MS);
          const run = await gather({
            question,
            context,
            known,
            tools,
            web: tools.web === true,
            // On Zürich's pages one look settles it, and a person with a problem waits half as long.
            maxRounds: government ? 1 : 2,
            ...(government ? { hint: LOOK_IN_ZURICH } : {}),
            call: (options) =>
              complete({
                ...options,
                ...ask,
                signal: lookUp,
                feature: "assistant",
                timeoutMs: 10_000,
              }),
            onStep: (tool, args) =>
              emit({
                type: "activity",
                tool,
                detail: String(
                  args.query ??
                    args.subject ??
                    args.place ??
                    args.metric ??
                    args.key ??
                    args.topic ??
                    "",
                ),
              }),
          });
          const sources = [...run.sources];
          // No model chose a dealing: the ones whose own words the reader used.
          if (government && !run.steps.length)
            for (const s of likelyDealings(question, locale))
              if (!sources.some((x) => x.text === s.text))
                sources.push({ ...s, id: `F${sources.length + 1}` });
          emit({
            type: "sources",
            sources: sources.map((s) => (s.href ? { ...s, href: siteHref(s.href) } : s)),
          });
          emit({ type: "step", step: "write" });
          const writing = within(WRITE_MS);
          const answer = await writeReport({
            question,
            context,
            sources,
            language: locale,
            instructions: instructions(locale),
            write: (turns) =>
              complete({
                messages: turns,
                ...ask,
                signal: writing,
                feature: "assistant",
                maxTokens: 1200,
                timeoutMs: 15_000,
              }),
          }).catch((error: unknown) => {
            // The reader left: nobody to show anything to.
            if (signal.aborted) throw error;
            // No model wrote: what was found is still an answer worth showing.
            const why = error instanceof Error ? error.message : "no model answered";
            return { ok: false as const, problems: [why] };
          });
          if (answer.ok) {
            emit({
              type: "done",
              text: answer.text,
              model: answer.model,
              by,
              cards: dealingCards(sources, answer.cited, locale),
            });
            return;
          }
          console.warn("assistant: answer refused:", answer.problems.join("; ").slice(0, 500));
          const ids = nearest(sources, question, SHOWN_UNVERIFIED).map((s) => s.id);
          emit({ type: "unverified", ids, cards: dealingCards(sources, ids, locale) });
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
