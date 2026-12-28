/** A button elsewhere on the page says something into its question box ("What do you need?"). */
const EVENT = "solon:ask-here";

export const askHere = (text: string): void => {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: text }));
};

export function onAskHere(say: (text: string) => void): () => void {
  const listen = (e: Event) => say((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listen);
  return () => window.removeEventListener(EVENT, listen);
}
