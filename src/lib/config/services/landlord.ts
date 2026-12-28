/**
 * A letter from the landlord, or one to them, as every place is asked about
 * it: the questions, and the letters where the law is Switzerland's. A place
 * adds which court or board, by when, and what its law asks of a notice.
 */
import type { PlanAsk, PlanQuestion, StepLetter } from "./life-event";
import { t } from "./process";

export const INCREASE = "increase";
export const NOTICE = "notice";
export const LOWER = "lower";
export const REFUSED = "refused";

type Option = PlanQuestion["options"][number];
const OPTIONS: Readonly<Record<string, Option>> = {
  [INCREASE]: {
    id: INCREASE,
    label: t("The rent goes up", "Die Miete steigt"),
    means: "they received notice of a rent increase",
  },
  [NOTICE]: {
    id: NOTICE,
    label: t("I must move out", "Mir wurde gekündigt"),
    means: "the landlord gave them notice to leave",
  },
  [LOWER]: {
    id: LOWER,
    label: t("I want a lower rent", "Ich will weniger Miete"),
    means: "they want to ask for a lower rent and have not had an answer",
  },
  [REFUSED]: {
    id: REFUSED,
    label: t("They refused a lower rent", "Die Senkung wurde abgelehnt"),
    means: "they asked for a lower rent and the landlord answered no",
  },
};

export const landlordQuestions = (ids: readonly string[]): PlanAsk => ({
  day: ids.includes(LOWER)
    ? t(
        "When did the letter reach you, or when do you send yours?",
        "Wann kam der Brief an, oder wann schicken Sie Ihren ab?",
      )
    : t("When did the letter reach you?", "Wann kam der Brief an?"),
  past: true,
  example: t(
    "Example: on 20 December I got a letter that my rent goes up",
    "Beispiel: Am 20. Dezember kam ein Brief, dass meine Miete steigt",
  ),
  questions: [
    { id: "what", ask: t("What is it?", "Worum geht es?"), options: ids.map((id) => OPTIONS[id]!) },
  ],
});

export const WHY_NOTICE: StepLetter = {
  subject: "Begründung der Kündigung (Art. 271 Abs. 2 OR)",
  text: "Am {day} habe ich die Kündigung meiner Wohnung an der Adresse {old} erhalten. Ich ersuche Sie, die Kündigung schriftlich zu begründen (Art. 271 Abs. 2 OR).\n\nIch behalte mir vor, die Kündigung anzufechten und eine Erstreckung des Mietverhältnisses zu verlangen.",
};
export const LOWER_RENT: StepLetter = {
  subject: "Gesuch um Senkung des Mietzinses (Art. 270a OR)",
  text: "Der Mietzins meiner Wohnung an der Adresse {old} beruht auf einem hypothekarischen Referenzzinssatz von … %. Heute gilt ein Satz von … %.\n\nIch ersuche Sie, den Nettomietzins auf den nächsten Kündigungstermin entsprechend zu senken.\n\nBitte nehmen Sie innert 30 Tagen schriftlich Stellung (Art. 270a Abs. 2 OR).",
};
