/**
 * A suggested wording for one provision that still names what is the model's
 * own (design: docs/design/2026-12-law-as-model.md, "The suggestion").
 *
 * The pure half: what a model is asked, and what of its reply is believed. A
 * suggestion is only ever shown to the person, marked as one; they take it,
 * change it or leave it. Nothing here is stored, and the draft works the same
 * without it.
 */
import type { ChatMessage } from "@bitbaum/ai-kit";
import type { MisfitName } from "./misfits";

export interface SuggestInput {
  /** The provision as the draft reads now. */
  heading: string;
  text: string;
  /** The language of the draft: the suggestion must be in it. */
  lang: string;
  /** What the provision names, and what the target calls its own where that is recorded. */
  names: readonly MisfitName[];
  /** The two places, in English, for the model only; never shown. */
  model: string;
  target: string;
}

/** The longest provision a suggestion is asked for. */
export const SUGGEST_MAX_CHARS = 6000;

export function suggestMessages(input: SuggestInput): ChatMessage[] {
  const names = input.names
    .map((n) => {
      const there = n.targetCalls
        ? `${input.target} calls its own "${n.targetCalls.text}" (${n.targetCalls.lang})`
        : `nothing is recorded that ${input.target} has in its place`;
      return `- ${n.found.join(", ")} (${n.kind}): ${there}`;
    })
    .join("\n");
  return [
    {
      role: "system",
      content: [
        `A provision of a law of ${input.model} is being adapted so that it could be proposed for ${input.target}.`,
        `Rewrite the provision in the same language (${input.lang}) so that it no longer names what belongs to ${input.model}.`,
        "Change only the words that name those things. Keep every other word, number, paragraph number and line break exactly as it is.",
        "Where a name of the other place is given, use it, in the grammar of the sentence. Where none is given, use the plainest general word for the thing.",
        "Add no rule, no explanation and no comment. Answer with the rewritten provision only.",
      ].join(" "),
    },
    {
      role: "user",
      content: `Names to replace:\n${names}\n\nProvision (${input.heading}):\n${input.text}`,
    },
  ];
}

/**
 * The reply as a wording, or null when it is not one: empty, the same words
 * again, or far from the provision's length (a comment, a refusal, an essay).
 */
export function readSuggestion(reply: string, original: string): string | null {
  const text = reply
    .replace(/^```[a-z]*\n?|```$/gm, "")
    .replace(/\r\n?/g, "\n")
    .trim();
  if (!text || text === original.trim()) return null;
  const ratio = text.length / Math.max(original.trim().length, 1);
  if (ratio < 0.4 || ratio > 2.5) return null;
  return text;
}
