/**
 * What a question about a residence permit is told, in the words of the page
 * that answers it (processes/permits.ts). The law answer is written by a
 * model from the articles; whether someone may work or found a company is not
 * for it to conclude, so it is handed the rule and must agree with it.
 */
import { brand } from "@/lib/brand/brand";
import { PERMIT_NAMES, ruleFor, type Permit } from "@/lib/config/services/zurich/processes";
import { ASSOCIATION, ASYLUM, BUSINESS, permitLetter, WORKING } from "@/lib/law/ask/everyday";
import type { WebSource } from "@/lib/law/ask/research";
import { processById, processPath, ZURICH } from "./governments";

export const VERDICTS = {
  yes: "Yes.",
  report: "Yes, once it is reported.",
  ask: "Only after asking the authority first.",
  no: "No.",
} as const;

/** The permits a question names; an asylum seeker's is N. */
export function permitsIn(question: string): Permit[] {
  const named = (["c", "b", "l", "f", "s"] as const).filter((p) => permitLetter(p).test(question));
  return ASYLUM.test(question) ? ["n", ...named] : named;
}

/** The pages that answer the question, with their verdicts; empty where none does. */
export function permitGuide(question: string): WebSource[] {
  const permits = permitsIn(question);
  if (!permits.length) return [];
  const business = BUSINESS.test(question);
  const association = ASSOCIATION.test(question);
  const ids = [
    ...(business ? ["gmbh"] : []),
    ...(association ? ["association"] : []),
    ...(!business && !association && permits.includes("n") && WORKING.test(question)
      ? ["asylum-work"]
      : []),
  ];
  return ids.flatMap((id) => {
    const process = processById(id);
    if (!process) return [];
    const verdicts = permits.flatMap((permit) => {
      const rule = ruleFor(process.permits, permit);
      return rule
        ? [`With permit ${PERMIT_NAMES[permit].en}: ${VERDICTS[rule.verdict]} ${rule.text.en}`]
        : [];
    });
    const title = id === "gmbh" ? "Self-employment and running a company" : process.title.en;
    // How it is done is for those who may.
    const refused = permits.every((p) => ruleFor(process.permits, p)?.verdict === "no");
    const how = refused ? [] : [process.body.en, ...process.steps.map((s) => s.en)];
    return [
      {
        url: `https://${brand.domain}${processPath(id, ZURICH)}`,
        title: `${title} (Canton of Zürich)`,
        text: [...verdicts, ...how].join("\n"),
      },
    ];
  });
}
