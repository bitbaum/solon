/**
 * The assistant is mounted once, in the layout. A page opens it from anywhere,
 * and a page that shows the same chat itself says so, since one conversation
 * is never drawn twice.
 */
export const ASSISTANT_EVENT = "solon:assistant";
export type AssistantSignal = "open" | "on-page" | "off-page";
const signal = (detail: AssistantSignal): void => {
  window.dispatchEvent(new CustomEvent<AssistantSignal>(ASSISTANT_EVENT, { detail }));
};

export const openAssistant = () => signal("open");
export const assistantOnPage = (shown: boolean) => signal(shown ? "on-page" : "off-page");
