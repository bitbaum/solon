/**
 * The law chat's one job for chatkit's ChatApp: send a turn to /api/law/ask
 * and stream the answer back, with the steps it took (plan, search, check,
 * write) as the thread's "Thought for" row and the provisions it found as the
 * answer's citations.
 */
import { readEventStream } from "@bitbaum/ai-kit/sse";
import {
  ChatTurnError,
  type ChatMessageData,
  type ChatTransport,
  type ThinkingStep,
} from "@bitbaum/chatkit/react";
import { quietGuard } from "@/lib/chat/quiet-stream";
import { textAttachmentsOf } from "@/lib/chat/attachments";
import type { LawChatEvent } from "@/lib/chat/events";
import { searchWords } from "@/lib/law/ask/activity";
import type { Proposal } from "@/lib/law/ask/consult";
import type { AskScope } from "@/lib/law/ask/scope";
import type { SurveyPlace } from "@/lib/law/ask/survey";

/** No byte from the server for this long ends the turn with the plain error and its Try again. */
export const QUIET_MS = 75_000;

type Citations = NonNullable<ChatMessageData["citations"]>;

export interface LawTransportWords {
  step: (step: "plan" | "search" | "check" | "research" | "write") => string;
  /** One line for what the research step did: searched the web, read a page or a provision. */
  activity: (kind: "web" | "read" | "law" | "search" | "tool", detail: string) => string;
  failed: string;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** An answer to a question about WHERE carries each place's verdict, kept with the message. */
export type SurveyAnswer = ChatMessageData & { survey?: SurveyPlace[] };

/**
 * Some models write a handle in full-width brackets (【L1】) or with spaces ([ L1 ]); chatkit links
 * only [L1]. Normalised as the text arrives, so every citation is a link.
 */
export const plainHandles = (text: string): string =>
  text.replace(
    /[【\[]\s*((?:[LW]\d+)(?:\s*,\s*[LW]\d+)*)\s*[】\]]/g,
    (_, ids: string) => `[${ids.replace(/\s+/g, "")}]`,
  );

export function lawTransport(
  scope: AskScope | undefined,
  words: LawTransportWords,
  /** While drafting a change: the draft as it stands when the turn is sent. */
  proposal?: () => Proposal | null,
  locale = "en",
  /** Which model the reader chose (use-solon-model.tsx): what to send, and who answered. */
  model?: {
    fields: () => Record<string, unknown>;
    answered: (model: string) => void;
  },
): ChatTransport {
  return async (turn) => {
    const messages = [
      ...turn.history
        .filter((m) => !m.failed && (m.role === "user" || m.role === "assistant"))
        .map(({ role, content }) => ({ role, content })),
      { role: "user", content: turn.text },
    ].slice(-20);
    const response = await fetch("/api/law/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        scope,
        proposal: proposal?.() ?? undefined,
        attachments: textAttachmentsOf(turn.attachments),
        locale,
        ...model?.fields(),
      }),
      signal: turn.signal,
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      throw new ChatTurnError(data.error || words.failed);
    }
    if (!response.body) throw new ChatTurnError(words.failed);

    const started = Date.now();
    const steps: ThinkingStep[] = [];
    let text = "";
    let answer = "";
    let citations: Citations = {};
    let survey: SurveyPlace[] | undefined;
    let served: { model?: string; by?: "own" | "plan" | "free" } = {};
    try {
      await readEventStream<LawChatEvent>(quietGuard(response.body, QUIET_MS), (event) => {
        // The server's wording is English; the reader's own language is `words.failed`.
        if (event.type === "error") throw new ChatTurnError(words.failed);
        if (event.type === "restart") {
          text = "";
          turn.update({ text: "", steps: [...steps] });
        }
        if (event.type === "step") {
          const label = words.step(event.step);
          steps.push({ label });
          turn.update({ status: label, steps: [...steps], text });
        }
        if (event.type === "activity") {
          const [kind, ...rest] = event.label.split(":");
          const detail = rest.join(":");
          if (
            kind === "web" ||
            kind === "read" ||
            kind === "law" ||
            kind === "search" ||
            kind === "tool"
          ) {
            const shown =
              kind === "read"
                ? hostOf(detail)
                : kind === "search"
                  ? searchWords(detail)
                  : kind === "law"
                    ? ""
                    : detail;
            steps.push({ label: words.activity(kind, shown) });
            turn.update({ status: steps.at(-1)!.label, steps: [...steps], text });
          }
        }
        if (event.type === "sources")
          citations = Object.fromEntries(
            event.sources.map(({ id, label, detail, href }) => [id, { label, detail, href }]),
          );
        if (event.type === "text") {
          text += event.text ?? "";
          turn.update({ text: plainHandles(text), steps: [...steps] });
        }
        if (event.type === "survey") survey = event.places;
        if (event.type === "done") {
          answer = plainHandles(event.text ?? "");
          served = { model: event.model, by: event.by };
          if (event.model) model?.answered(event.model);
        }
      });
    } catch (error) {
      if (turn.signal?.aborted || error instanceof ChatTurnError) throw error;
      throw new ChatTurnError(words.failed);
    }
    if (!answer.trim()) throw new ChatTurnError(words.failed);
    const result = {
      content: answer,
      citations,
      thinking: { durationMs: Date.now() - started, steps },
      // Who wrote it, kept with the message: the thread says so under a free model's answer.
      ...served,
    };
    // chatkit keeps every field of an answer with the message, so the map survives a reload.
    return survey ? Object.assign(result, { survey }) : result;
  };
}
