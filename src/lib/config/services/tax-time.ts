/**
 * The tax return that is not ready and the bill that is too high, as every
 * commune is asked about them: the questions and the letters. A place adds
 * whom to ask, by when and how long it may give.
 */
import type { PlanAsk, StepLetter } from "./life-event";
import { t } from "./process";

export const NOT_READY = "not-ready";
export const LATE = "late";
export const CANNOT_PAY = "cannot-pay";

export const TAX_QUESTIONS: PlanAsk = {
  day: t("By which day must you file or pay?", "Bis wann müssen Sie einreichen oder zahlen?"),
  example: t(
    "Example: my return is due on 31 March and I won't make it",
    "Beispiel: Meine Steuererklärung ist am 31. März fällig, das schaffe ich nicht",
  ),
  questions: [
    {
      id: "what",
      ask: t("What is it?", "Worum geht es?"),
      options: [
        {
          id: NOT_READY,
          label: t("The return will not be ready", "Die Erklärung wird nicht fertig"),
          means: "the day to file has not passed yet, and they need more time",
        },
        {
          id: LATE,
          label: t("The day has passed", "Die Frist ist vorbei"),
          means: "the day to file the return has already passed",
        },
        {
          id: CANNOT_PAY,
          label: t("I cannot pay the bill", "Ich kann die Rechnung nicht zahlen"),
          means: "they have a tax bill and cannot pay all of it in time",
        },
      ],
    },
  ],
};

export const moreTime = (to: readonly string[], email?: string): StepLetter => ({
  to,
  ...(email && { email }),
  subject: "Gesuch um Fristerstreckung für die Steuererklärung",
  text: "Meine Steuererklärung ist bis am {day} einzureichen. Ich ersuche Sie, diese Frist bis am … zu erstrecken.\n\nGrund: …\n\nRegister- oder AHV-Nummer: …\n\nBitte bestätigen Sie mir die neue Frist schriftlich.",
});
export const tooLate = (to: readonly string[], email?: string): StepLetter => ({
  to,
  ...(email && { email }),
  subject: "Verspätetes Gesuch um Fristerstreckung für die Steuererklärung",
  text: "Die Frist zur Einreichung meiner Steuererklärung ist am {day} abgelaufen. Ich konnte sie aus folgendem Grund nicht einhalten: …\n\nIch ersuche Sie, die Frist bis am … zu erstrecken. Den Nachweis lege ich bei.\n\nRegister- oder AHV-Nummer: …",
});
export const instalments = (to: readonly string[], email?: string): StepLetter => ({
  to,
  ...(email && { email }),
  subject: "Gesuch um Ratenzahlung für die Steuerrechnung",
  text: "Ich habe eine Steuerrechnung erhalten, die bis am {day} zu bezahlen ist (Rechnungsnummer: …). Ich kann den Betrag nicht auf einmal bezahlen.\n\nGrund: …\n\nIch schlage vor, den Ausstand in … monatlichen Raten von je Fr. … zu bezahlen, erstmals am ….\n\nBitte teilen Sie mir Ihren Entscheid schriftlich mit.",
});
