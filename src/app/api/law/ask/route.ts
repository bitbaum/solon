import { locales } from "@/i18n/routing";
import { complete, completeStream, type ChatMessage } from "@bitbaum/ai-kit";
import { sseResponse } from "@bitbaum/ai-kit/sse";
import { z } from "zod";
import { selfOriginOf } from "@/lib/auth/actor";
import { ATTACHMENT_BODY_BYTES, attachmentsSchema, withAttachments } from "@/lib/chat/attachments";
import { readJsonBounded } from "@/lib/chat/body";
import type { LawChatEvent } from "@/lib/chat/events";
import { skippingSpent } from "@/lib/chat/cooldown";
import { chainFor, modelChoiceFields } from "@/lib/chat/model-choice";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { db } from "@/lib/db/client";
import { answerMessages, sourcesOf } from "@/lib/law/ask/answer";
import {
  CONSULT_RESEARCH,
  consultMessages,
  proposalContext,
  proposalSchema,
  type ProposalAct,
} from "@/lib/law/ask/consult";
import { everydayOf } from "@/lib/law/ask/everyday";
import { planResearch, type Completer } from "@/lib/law/ask/plan";
import { refine } from "@/lib/law/ask/refine";
import { research, type ToolCaller, type WebSource } from "@/lib/law/ask/research";
import { everydayOffice } from "@/lib/government/offices";
import { permitGuide } from "@/lib/government/permit-guide";
import { readRefs, withinBudget } from "@/lib/law/ask/refs";
import { retrieve } from "@/lib/law/ask/retrieve";
import { applyScope, scopeContext } from "@/lib/law/ask/scope";
import { authoritiesNamed } from "@/lib/law/ask/places";
import {
  classifySurvey,
  isSurvey,
  SURVEY_AUTHORITIES,
  surveyMessages,
  surveyRetrieve,
} from "@/lib/law/ask/survey";
import { countryOf } from "@/lib/config/law";
import type { Office } from "@/lib/config/services/zurich/parse";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { idleGuard, leaksItsInput, NO_LEAK_NOTE, withDeadline } from "@/lib/law/ask/guard";
import { loadActView } from "@/lib/law/view";

export const maxDuration = 120;

/** What the whole turn may spend, leaving the function a margin to close the stream. */
const DEADLINE_MS = (maxDuration - 8) * 1000;
/** The answer's stream: long enough for a free reasoning model to think and write ~2400 tokens. */
const STREAM_MS = 60_000;
/** A link that has produced no word by now is slow beyond use; try the next. */
const FIRST_TOKEN_MS = 15_000;
/** A stream that says nothing for this long, after it began, has stalled. */
const IDLE_MS = 25_000;
/** A second try is only worth starting with this much time left. */
const MIN_RETRY_MS = 15_000;

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) }))
    .min(1)
    .max(20),
  /** Asked from a place's page: its authorities are always searched. */
  scope: z
    .object({
      place: z.string().min(1).max(120),
      authorities: z.array(z.string().max(40)).max(8),
      topic: z.enum(["tax"]).optional(),
    })
    .optional(),
  /** Asked while drafting a change: think it through (consult.ts). */
  proposal: proposalSchema.optional(),
  /** Text files attached to the last question; read as context. */
  attachments: attachmentsSchema,
  /** The reader's language, for the places' names on a survey's map. */
  locale: z.enum(locales).default("en"),
  ...modelChoiceFields,
});

/** Where to take an everyday dispute in the City of Zürich, as a page the answer can cite. */
const officeSource = (office: Office): WebSource => ({
  url: office.source,
  title: office.name,
  text: `For the City of Zürich, the office to turn to first is: ${[office.name, `telephone ${office.phone}`, `post ${(office.address ?? []).join(", ")}`].join("; ")}. It does not accept requests by ordinary email.`,
});

/** Public: the law is public. Bounded by origin, size and a per-address rate. */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req, ATTACHMENT_BODY_BYTES);
  if (!read.ok)
    return Response.json({ error: "Send a shorter question." }, { status: read.status });
  const parsed = Body.safeParse(read.body);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user")
    return Response.json({ error: "Send a question." }, { status: 400 });
  // The reader's own key if they sent one, else the free models with their pick first.
  const { chain, env, by, extraHeaders } = chainFor(parsed.data);
  if (!chain.length)
    return Response.json({ error: "The assistant is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "law");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before asking again." },
      { status: 429, headers: toHeaders(limit) },
    );
  const { proposal, attachments } = parsed.data;
  // The files travel with the last question only, as context after it.
  const turns = parsed.data.messages.map((m, i, all) =>
    i === all.length - 1 ? { ...m, content: withAttachments(m.content, attachments) } : m,
  );
  let { scope } = parsed.data;
  // The act being changed, as the database knows it; its place is always searched.
  let act: ProposalAct | null = null;
  if (proposal) {
    const view = await loadActView(db, { id: proposal.act, lang: "de", page: 1 });
    if (!view) return Response.json({ error: "That act is not known." }, { status: 404 });
    act = { title: view.title ?? view.systematicNumber ?? view.id, authority: view.authority };
    scope = {
      place: scope?.place ?? act.title.slice(0, 120),
      authorities: [...new Set([...(scope?.authorities ?? []), act.authority])].slice(0, 8),
    };
  }
  return sseResponse<LawChatEvent>(
    (emit, signal) =>
      // Whatever hangs inside, the turn ends before the function does, with the plain error.
      withDeadline(
        (async () => {
          const started = Date.now();
          emit({ type: "step", step: "plan" });
          // The answer, streamed: what the reader reads, whichever way it was researched.
          const writeOnce = async (
            messages: ChatMessage[],
          ): Promise<{ text: string; model: string }> => {
            // One automatic second try, on the next model in the chain, if the first breaks:
            // a link that is slow to begin, or a stream cut off part-way (the 2026-12 flakiness:
            // a single 40 s cap on the whole stream ended slow answers on the red banner).
            for (let attempt = 0; attempt < 2; attempt++) {
              const left = DEADLINE_MS - (Date.now() - started);
              if (attempt > 0 && left < MIN_RETRY_MS) break;
              try {
                // A stream that goes quiet part-way ends too (idleGuard): the write step always ends.
                for await (const delta of idleGuard(
                  completeStream({
                    ...skippingSpent(
                      attempt === 0 ? chain : [...chain.slice(1), ...chain.slice(0, 1)],
                    ),
                    env,
                    extraHeaders,
                    feature: "law-ask",
                    messages,
                    maxTokens: 2400,
                    // Per attempt, and never past the function's own limit.
                    timeoutMs: Math.max(
                      MIN_RETRY_MS,
                      Math.min(attempt === 0 ? STREAM_MS : left, left),
                    ),
                    // A link that says nothing for this long is abandoned for the next one.
                    firstTokenMs: FIRST_TOKEN_MS,
                    signal,
                  }),
                  IDLE_MS,
                )) {
                  if (delta.type === "text") emit({ type: "text", text: delta.text });
                  if (delta.type === "end") {
                    if (!delta.text.trim()) throw new Error("Empty answer");
                    return { text: delta.text, model: delta.id };
                  }
                }
                throw new Error("Incomplete answer");
              } catch (error) {
                if (signal.aborted) return { text: "", model: "" };
                console.error(
                  `law-ask: answer attempt ${attempt + 1} failed after ${Date.now() - started} ms:`,
                  error instanceof Error ? error.message : error,
                );
                if (attempt === 1) throw error;
                emit({ type: "restart" });
              }
            }
            throw new Error("No time left for a second try");
          };
          // The answer, then a check: wording that talks about "the provided provisions" is written
          // again once, with a note; the reader sees only the law.
          const write = async (messages: ChatMessage[]) => {
            let result = await writeOnce(messages);
            if (signal.aborted) return;
            if (leaksItsInput(result.text) && DEADLINE_MS - (Date.now() - started) > MIN_RETRY_MS) {
              emit({ type: "restart" });
              try {
                result = await writeOnce([...messages, { role: "user", content: NO_LEAK_NOTE }]);
              } catch (error) {
                console.error(
                  "law-ask: rewrite failed:",
                  error instanceof Error ? error.message : error,
                );
              }
            }
            emit({ type: "done", text: result.text, model: result.model, by });
          };
          const ask: Completer = (options) =>
            complete({
              ...options,
              ...skippingSpent(chain),
              env,
              extraHeaders,
              feature: "law-ask",
              timeoutMs: 20000,
              signal,
            });
          // A second opinion from the next model in the chain, if the first plan is weak.
          const askAgain: Completer = (options) =>
            complete({
              ...options,
              ...skippingSpent([...chain.slice(1), ...chain.slice(0, 1)]),
              env,
              extraHeaders,
              feature: "law-ask",
              timeoutMs: 20000,
              signal,
            });
          const context = proposal && act ? proposalContext(proposal, act) : scopeContext(scope);
          const plan = applyScope(await planResearch(turns, ask, askAgain, context), scope);
          emit({
            type: "plan",
            authorities: plan.authorities,
            acts: plan.acts,
            groups: plan.groups,
          });
          emit({ type: "step", step: "search" });
          // "Where can I …?": every place's law, a verdict for each, a map under the answer.
          if (!proposal && isSurvey(plan, authoritiesNamed(turns.at(-1)?.content ?? ""))) {
            // Asked from a place's page, "where" means where within its country (the cantons, for Switzerland).
            const countries = new Set((scope?.authorities ?? []).map(countryOf).filter(Boolean));
            const places = countries.size
              ? SURVEY_AUTHORITIES.filter((a) => countries.has(countryOf(a)))
              : SURVEY_AUTHORITIES;
            const found = await surveyRetrieve(db, plan, places);
            emit({ type: "step", step: "check" });
            const names = await loadAuthorityNames(parsed.data.locale);
            const survey = await classifySurvey(ask, plan, found, places, (key) =>
              authorityName(names, key),
            );
            emit({ type: "sources", sources: sourcesOf(survey.hits) });
            emit({ type: "survey", places: survey.places });
            emit({ type: "step", step: "write" });
            const messages = surveyMessages(turns, plan, survey);
            await write(messages);
            return;
          }
          const found = await retrieve(db, plan, turns.at(-1)?.content);
          emit({ type: "step", step: "check" });
          // A question people ask every day goes to its articles by its own words (everyday.ts):
          // no model decides whether a tenant hears of the thirty days they have.
          const everyday =
            !proposal && plan.authorities.includes("ch")
              ? everydayOf(`${turns.at(-1)?.content ?? ""} ${plan.question}`)
              : null;
          const known = everyday ? await readRefs(db, everyday.refs, undefined, 5) : [];
          const seenKnown = new Set(known.map((h) => `${h.actId}#${h.path}`));
          const pointed = [
            ...known,
            ...(await readRefs(db, plan.refs ?? [])).filter(
              (h) => !seenKnown.has(`${h.actId}#${h.path}`),
            ),
          ];
          // With the rule in hand, the two or more model calls that would look for it are saved.
          const settled = known.length > 0;
          const refinedAll = settled ? found.slice(0, 4) : await refine(db, ask, plan, found);
          // The provisions the model pointed at, read from the law, come first; none twice.
          const seenRef = new Set(pointed.map((h) => `${h.actId}#${h.path}`));
          const refined = [
            ...pointed,
            ...refinedAll.filter((h) => !seenRef.has(`${h.actId}#${h.path}`)),
          ];
          emit({ type: "step", step: "research" });
          // The same tools /api/mcp offers, and the web when a search backend is set.
          const callTools: ToolCaller = (options) =>
            complete({
              ...options,
              ...skippingSpent(chain),
              env,
              extraHeaders,
              feature: "law-ask",
              timeoutMs: 20000,
              signal,
            });
          const inZurich = plan.authorities.some((key) => key === "zh" || key === "bfs261");
          const office = everyday?.office && inZurich ? everydayOffice(everyday.office) : null;
          const guide = everyday
            ? permitGuide(`${turns.at(-1)?.content ?? ""} ${plan.question}`)
            : [];
          const { hits: researched, web } = settled
            ? { hits: refined, web: [...guide, ...(office ? [officeSource(office)] : [])] }
            : await research({
                db,
                turns,
                plan,
                hits: refined,
                call: callTools,
                env: process.env,
                onActivity: (label) => emit({ type: "activity", label }),
                ...(proposal ? { purpose: CONSULT_RESEARCH } : {}),
              });
          // What the answer reads must fit what a free model takes in a minute (refs.ts).
          const hits = withinBudget(researched);
          emit({ type: "sources", sources: sourcesOf(hits, web) });
          emit({ type: "step", step: "write" });
          await write(
            proposal && act
              ? consultMessages(turns, plan, hits, web, proposal, act)
              : answerMessages(turns, plan, hits, web, settled ? guide.length : 0),
          );
        })(),
        DEADLINE_MS,
      ),
    {
      signal: req.signal,
      onError: (error) => {
        console.error("law-ask: turn failed:", error instanceof Error ? error.message : error);
        return {
          type: "error",
          error: "Solon could not answer just now. Please try again.",
        };
      },
    },
  );
}
