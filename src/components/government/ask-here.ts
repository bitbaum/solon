/** A button elsewhere on the page says something into its question box ("What do you need?"). */
const EVENT = "solon:ask-here";

export const askHere = (text: string): void => {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: text }));
};

/** Puts the cursor in the question box of the page, where it has one in place of the assistant. */
export function focusBox(): boolean {
  const field = document.querySelector<HTMLElement>(
    "[data-government-finder] :is(textarea, [contenteditable='true'])",
  );
  if (!field) return false;
  field.scrollIntoView({ block: "center" });
  field.focus();
  return true;
}

export function onAskHere(say: (text: string) => void): () => void {
  const listen = (e: Event) => say((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listen);
  return () => window.removeEventListener(EVENT, listen);
}
