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
import type { AssistantEvent, DealingCard } from "@/lib/assistant/events";
import type { ReadyView } from "@/lib/government/ready-text";
import { mayRead, PAGE_TEXT_CHARS, withoutLocale } from "@/lib/assistant/page";
import { quietGuard } from "@/lib/chat/quiet-stream";

/** The answer is written and checked before a word of it is sent, so the wait is longer than a stream's. */
const QUIET_MS = 110_000;
const LABEL_CHARS = 90;
const EXCERPT_CHARS = 220;

/** The element the layout puts every page in. */
export const PAGE_ID = "page-content";

export interface AssistantWords {
  step: (step: "picture" | "search" | "write") => string;
  tool: (tool: string, detail: string) => string;
  failed: string;
  rateLimited: string;
  unavailable: string;
  unverified: string;
  written: string;
  /** Said under a draft while a model still works. */
  drafting: string;
  closest: string;
  picture: string;
}

/** What an answer carries besides chatkit's own fields; kept with the message. */
export interface WithCards {
  cards?: DealingCard[];
  /** The message that settles it, finished, with what the reader said. */
  ready?: ReadyView;
  said?: string;
  /** The buttons come before the text: somebody in danger reads the number first. */
  cardsFirst?: boolean;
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

/** The text without the citations named, and without what is left of an emptied bracket. */
export const withoutMarks = (text: string, ids: ReadonlySet<string>): string =>
  text.replace(/\s*\[(F\d+(?:\s*,\s*F\d+)*)\]/g, (whole, list: string) => {
    const kept = list.split(/\s*,\s*/).filter((id) => !ids.has(id));
    return kept.length === 0 ? "" : whole.replace(list, kept.join(","));
  });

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
        attachments: turn.attachments,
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
    /** What can be read already; the answer that ends the turn takes its place. */
    let draft = "";
    let sources: { id: string; text: string; href?: string }[] = [];
    let cards: DealingCard[] = [];
    let ready: ReadyView | undefined;
    let cardsFirst = false;
    let served: { model?: string; by?: "own" | "plan" | "free" } = {};
    const show = (label: string) => {
      steps.push({ label });
      turn.update({ status: label, steps: [...steps], text: draft });
    };
    try {
      await readEventStream<AssistantEvent>(quietGuard(response.body, QUIET_MS), (event) => {
        if (event.type === "error")
          throw new ChatTurnError(event.kind === "picture" ? words.picture : words.failed);
        if ("cards" in event) {
          cards = event.cards;
          cardsFirst = event.type !== "help";
        }
        if ("ready" in event) ready = event.ready;
        if (event.type === "step") show(words.step(event.step));
        if (event.type === "activity") show(words.tool(event.tool, event.detail));
        if (event.type === "sources") sources = event.sources;
        if (event.type === "done") {
          content = event.text;
          served = { by: event.by, ...(event.model ? { model: event.model } : {}) };
          if (event.model) model.answered(event.model);
        }
        if (event.type === "draft") {
          draft = `${event.text}\n\n*${words.drafting}*`;
          turn.update({ steps: [...steps], text: draft });
        }
        if (event.type === "help") content = event.text;
        if (event.type === "written") content = `${words.written}\n\n${event.text}`;
        if (event.type === "closest") content = words.closest;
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
    // A dealing the answer rests on is a card under it: its mark after every step says nothing more.
    const onCards = new Set(cards.map((card) => card.href));
    const cardIds = new Set(sources.filter((s) => s.href && onCards.has(s.href)).map((s) => s.id));
    content = withoutMarks(content, cardIds);
    const citations: NonNullable<ChatMessageData["citations"]> = Object.fromEntries(
      sources
        .filter((s) => !cardIds.has(s.id))
        .map(({ id, text, href }) => [
          id,
          { label: clip(text, LABEL_CHARS), detail: text, ...(href ? { href } : {}) },
        ]),
    );
    return {
      content,
      citations,
      thinking: { durationMs: Date.now() - started, steps },
      ...served,
      ...(cards.length ? { cards, cardsFirst } : {}),
      ...(ready ? { ready, said: turn.text } : {}),
    };
  };
}
