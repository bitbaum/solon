/**
 * The assistant's one job for chatkit's ChatApp: send a turn with the page the
 * reader is on, and bring back the checked answer with its sources.
 */
import { readEventStream } from "@bitbaum/ai-kit/sse";
import {
  ChatTurnError,
  type ChatMessageData,
  type ChatTransport,
  type ThinkingStep,
} from "@bitbaum/chatkit/react";
import type { AssistantEvent } from "@/lib/assistant/events";
import { mayRead, PAGE_TEXT_CHARS, withoutLocale } from "@/lib/assistant/page";
import { textAttachmentsOf } from "@/lib/chat/attachments";
import { quietGuard } from "@/lib/chat/quiet-stream";

/** The answer is written and checked before a word of it is sent, so the wait is longer than a stream's. */
const QUIET_MS = 110_000;
const LABEL_CHARS = 90;
const EXCERPT_CHARS = 220;

/** The element the layout puts every page in. */
export const PAGE_ID = "page-content";

export interface AssistantWords {
  step: (step: "search" | "write") => string;
  tool: (tool: string, detail: string) => string;
  failed: string;
  rateLimited: string;
  unavailable: string;
  unverified: string;
}

const clip = (text: string, n: number) =>
  text.length > n ? `${text.slice(0, n).trimEnd()}…` : text;

/** The page as the reader has it now: its address, and its visible words unless it is private. */
export function currentPage() {
  const path = withoutLocale(window.location.pathname);
  const text = mayRead(path)
    ? document.getElementById(PAGE_ID)?.innerText.slice(0, PAGE_TEXT_CHARS)
    : undefined;
  return { path, search: window.location.search.slice(0, 2000), ...(text ? { text } : {}) };
}

export function assistantTransport(
  words: AssistantWords,
  locale: string,
  model: { fields: () => Record<string, unknown>; answered: (model: string) => void },
  page: () => ReturnType<typeof currentPage> = currentPage,
): ChatTransport {
  return async (turn) => {
    const messages = [
      ...turn.history
        .filter((m) => !m.failed && (m.role === "user" || m.role === "assistant"))
        .map(({ role, content }) => ({ role, content: content.slice(0, 6000) }))
        .filter((m) => m.content),
      { role: "user", content: turn.text },
    ].slice(-20);
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        page: page(),
        attachments: textAttachmentsOf(turn.attachments),
        locale,
        ...model.fields(),
      }),
      signal: turn.signal,
    });
    if (!response.ok || !response.body)
      throw new ChatTurnError(
        response.status === 429
          ? words.rateLimited
          : response.status === 503
            ? words.unavailable
            : words.failed,
      );

    const started = Date.now();
    const steps: ThinkingStep[] = [];
    let content = "";
    let sources: { id: string; text: string; href?: string }[] = [];
    let served: { model?: string; by?: "own" | "plan" | "free" } = {};
    const show = (label: string) => {
      steps.push({ label });
      turn.update({ status: label, steps: [...steps], text: "" });
    };
    try {
      await readEventStream<AssistantEvent>(quietGuard(response.body, QUIET_MS), (event) => {
        if (event.type === "error") throw new ChatTurnError(words.failed);
        if (event.type === "step") show(words.step(event.step));
        if (event.type === "activity") show(words.tool(event.tool, event.detail));
        if (event.type === "sources") sources = event.sources;
        if (event.type === "done") {
          content = event.text;
          served = { by: event.by, ...(event.model ? { model: event.model } : {}) };
          if (event.model) model.answered(event.model);
        }
        if (event.type === "unverified")
          content = [
            words.unverified,
            ...sources
              .filter((s) => event.ids.includes(s.id))
              .map((s) => `- ${clip(s.text, EXCERPT_CHARS)} [${s.id}]`),
          ].join("\n\n");
      });
    } catch (error) {
      if (turn.signal?.aborted || error instanceof ChatTurnError) throw error;
      throw new ChatTurnError(words.failed);
    }
    if (!content.trim()) throw new ChatTurnError(words.failed);
    const citations: NonNullable<ChatMessageData["citations"]> = Object.fromEntries(
      sources.map(({ id, text, href }) => [
        id,
        { label: clip(text, LABEL_CHARS), detail: text, ...(href ? { href } : {}) },
      ]),
    );
    return {
      content,
      citations,
      thinking: { durationMs: Date.now() - started, steps },
      ...served,
    };
  };
}
