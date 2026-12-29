import type { FirstMessage } from "./assistant-chat";

/**
 * The assistant is mounted once, in the layout. A page opens it from anywhere,
 * and a page that shows the same chat itself says so, since one conversation
 * is never drawn twice.
 */
export const ASSISTANT_EVENT = "solon:assistant";
/** Something said on a page, to be answered in the assistant's own panel. */
export interface AssistantAsked {
  first: FirstMessage;
  /** The page it is about, where that is not the one the reader is on. */
  about?: string;
}
export type AssistantSignal = "open" | "on-page" | "off-page" | AssistantAsked;

let talking = false;
const signal = (detail: AssistantSignal): void => {
  talking ||= typeof detail === "object";
  window.dispatchEvent(new CustomEvent<AssistantSignal>(ASSISTANT_EVENT, { detail }));
};

export const openAssistant = () => signal("open");
export const askAssistant = (asked: AssistantAsked) => signal(asked);
export const assistantOnPage = (shown: boolean) => signal(shown ? "on-page" : "off-page");
/** A question was already asked in the panel, so opening it goes on with that. */
export const isTalking = () => talking;

/** From this width the chat stands beside the page; below it, it is the whole screen. */
export const hasRoomBeside = () => window.matchMedia("(min-width: 48rem)").matches;
