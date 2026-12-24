/** Opens the assistant from anywhere; the panel itself is mounted once, in the layout. */
export const ASSISTANT_EVENT = "solon:assistant";
export const openAssistant = () => window.dispatchEvent(new Event(ASSISTANT_EVENT));
