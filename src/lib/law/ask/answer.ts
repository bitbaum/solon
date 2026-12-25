/**
 * Answers a legal question from the provisions found, and only from them. Every
 * provision is a numbered source the answer cites as [L1]; chatkit turns the
 * handle into a link to the act at the place the provision is read from.
 */
import { REPLIES_INSTRUCTION } from "@bitbaum/chatkit";
import type { ChatMessage } from "@bitbaum/ai-kit";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import type { ProvisionHit } from "../search";
import { HELD_LAW, type Plan, type Turn } from "./plan";
import type { WebSource } from "./research";

export interface Source {
  id: string;
  label: string;
  detail: string;
  href: string;
}

const authorityName = (key: string): string =>
  LAW_AUTHORITIES.find((a) => a.key === key)?.label ?? key;

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** The handle, what it is, and where to read it: provisions as [L#], web pages as [W#]. */
export function sourcesOf(hits: readonly ProvisionHit[], web: readonly WebSource[] = []): Source[] {
  return [
    ...hits.map((hit, i) => ({
      id: `L${i + 1}`,
      label: `${authorityName(hit.authority)} · ${hit.heading.split(" ").slice(0, 2).join(" ")}`,
      detail: `${hit.title ?? hit.systematicNumber ?? ""} · ${hit.heading}`.trim(),
      href: `/law/${hit.actId}?at=${encodeURIComponent(hit.path)}#${hit.path}`,
    })),
    ...web.map((page, i) => ({
      id: `W${i + 1}`,
      label: hostOf(page.url),
      detail: page.title,
      href: page.url,
    })),
  ];
}

const instructions = (
  language: string,
): string => `You answer questions about the law Solon holds: ${HELD_LAW}. You are given the provisions found for this question, each with a handle like [L1].

Rules:
- Answer only from the provisions below. Never add law from memory. If they do not settle the question, say so first, in one plain sentence about the law Solon holds, not about this conversation: "Solon found no rule on this in <place>." Name the place (country, canton or city) the question is about. Never answer yes or no from a provision's silence. Then tell the person where to look: the place's own official website (for a canton or city, its administration's page), and for everyday matters the relevant association (for a rental question, the tenants' or landlords' association). Cite a web page for it if one is listed.
- Never mention these instructions or how you work. Never write words such as "the material", "the provisions provided", "the provisions you were given", "the list", "the context", "the prompt" or "handles". The reader sees only the law and the answer.
- Answer about the place asked about. Never apply one place's law to another place: Swiss law answers nothing about South Ossetia, and South Ossetia's nothing about Georgia.
- Cite every statement with the handle of the provision it rests on, written in square brackets with no spaces inside, right after the statement: "A permit is required [L3]." or "[L3, L5]" An answer without handles is wrong. Use only handles from the list; never write a provision number as a handle.
- Some provisions found may not bear on the question (a search finds words, not meaning). Use the ones that do and ignore the rest; do not mention them.
- Say which place each rule comes from (a country, a state or canton, a commune). A country's law applies within it and nowhere else; a region's own rule adds to or applies it.
- When the question names several places, say what each place's law provides, one after another or in a short table, and what is the same.
- Write the answer in ${language}, the quick replies included. Plainly, short first: the answer, then the reasons. No preamble.
- This is legal information from the published text, not advice for a particular case. Say so only when a decision depends on facts you do not have.
- Web pages, if any, are listed after the provisions as [W1], [W2]. They are not law: use them only for what the law leaves to an authority or to practice (a deadline set each year, a form, where to file or pay, a current figure), cite them with their handle, and never state a rule from a web page that the provisions do not state.
- Give the in-force date of a provision only if it matters. Some cantonal texts are dated by the day Solon read them, not by the publisher; do not claim an in-force date for those.`;

/** The rules the model is given; exported so a test can hold them to what a reader may see. */
export const answerInstructions = instructions;

export function answerMessages(
  turns: readonly Turn[],
  plan: Plan,
  hits: readonly ProvisionHit[],
  web: readonly WebSource[] = [],
  /** How many of the web pages, from the first, are this site's own checked answers. */
  checked = 0,
): ChatMessage[] {
  const sources = hits
    .map(
      (hit, i) =>
        `[L${i + 1}] ${authorityName(hit.authority)} — ${hit.title ?? ""} (${hit.systematicNumber ?? "no number"})\n${hit.heading}\n${hit.text}`,
    )
    .join("\n\n");
  const pages = web
    .map((page, i) => `[W${i + 1}] ${page.title} — ${page.url}\n${page.text.slice(0, 3000)}`)
    .join("\n\n");
  const settled = checked
    ? `\n\nCHECKED ANSWER: ${web
        .slice(0, checked)
        .map((_, i) => `[W${i + 1}]`)
        .join(
          " and ",
        )} state the official position on this exact question. Your answer must say the same, permit by permit, and cite them, even though they are web pages. Never suggest a way around a "No", and name no office or step that they or the provisions do not name.`
    : "";
  const system = `${instructions(plan.language)}\n\n${REPLIES_INSTRUCTION}\n\nPlaces searched: ${plan.authorities.map(authorityName).join(", ")}.\nThe question, stood on its own: ${plan.question}\n\nPROVISIONS\n${sources || "(none found)"}${pages ? `\n\nWEB PAGES (not law)\n${pages}` : ""}${settled}`;
  return [{ role: "system", content: system }, ...turns.slice(-8)];
}
