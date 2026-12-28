/** A finished message, from its checked wording and what the person said. Pure; runs in their browser. */
import type { FormTarget } from "@bitbaum/ai-kit/forms";
import { addDays } from "./days";

export interface ReadyView {
  id: string;
  title: string;
  does: string;
  to: "landlord" | "employer" | "firm" | "office";
  email?: string;
  signed: boolean;
  example: string;
  /** German, as the receiver reads it. */
  subject: string;
  text: string;
}
/** The one thing asked of a model: the person's own facts. What belongs in it is told on the server. */
export const readyForm = (id: string): Pick<FormTarget, "key" | "fields"> => ({
  key: `ready-${id}`,
  fields: [
    { name: "what", label: "What happened", type: "textarea", required: true, maxLength: 900 },
  ],
});
/** Long enough to act, short enough to hear soon. */
export const ANSWER_DAYS = 10;
const GAP = "…";
const german = new Intl.DateTimeFormat("de-CH", { dateStyle: "long", timeZone: "UTC" });

export function readyText(
  { text }: Pick<ReadyView, "text">,
  { what, street, today }: { what: string; street?: string; today: string },
): string {
  const values: Record<string, string> = {
    what: what.trim() || GAP,
    street: street?.trim() || GAP,
    by: german.format(new Date(`${addDays(today, ANSWER_DAYS)}T00:00:00Z`)),
  };
  // By function: what a person wrote may hold a "$&".
  return text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? GAP);
}
/** The whole message with greeting and name, for a mail or a messenger. */
export const readyMessage = (body: string, name: string): string =>
  ["Guten Tag", body, ["Freundliche Grüsse", name.trim() || GAP].join("\n")].join("\n\n");

export const readyMailto = (email: string, subject: string, message: string): string =>
  `mailto:${encodeURIComponent(email.trim()).replace("%40", "@")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\n/g, "\r\n"))}`;
