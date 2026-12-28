/** Starting a business, as every commune asks it (life-event.ts). A commune adds its own steps. */
import type { PlanAsk, PlanQuestion } from "./life-event";
import { FREE, OTHER, OWN } from "./moving";
import { t } from "./process";
import type { TaskText } from "./types";

/** Alone and without a company of its own, or a company with limited liability. */
export const SOLE = "sole";
export const COMPANY = "company";
export const ROOMS = {
  id: "rooms",
  label: t("Premises to convert", "Räume, die umgebaut werden"),
};

export const foundingQuestions = (words: {
  own: TaskText;
  free: TaskText;
  means: { own: string; free: string };
  /** What changes the steps in this place, besides the form and the passport. */
  extras: PlanQuestion["options"];
  example: TaskText;
}): PlanAsk => ({
  day: t("When do you want to start?", "Wann wollen Sie anfangen?"),
  example: words.example,
  questions: [
    {
      id: "form",
      ask: t("Which form?", "Welche Form?"),
      options: [
        {
          id: SOLE,
          label: t("Just me: simple and cheap", "Nur ich: einfach und günstig"),
          means: "a sole business, freelancing, working for oneself without a company",
        },
        {
          id: COMPANY,
          label: t("A GmbH: only the company is liable", "Eine GmbH: Nur die Firma haftet"),
          means: "a limited company, or several founders together",
        },
      ],
    },
    {
      id: "who",
      ask: t("Which passport do you have?", "Welchen Pass haben Sie?"),
      options: [
        { id: OWN, label: words.own, means: words.means.own },
        { id: FREE, label: words.free, means: words.means.free },
        { id: OTHER, label: t("Another country", "Anderes Land"), means: "any other nationality" },
      ],
    },
    {
      id: "with",
      ask: t("What belongs to it?", "Was gehört dazu?"),
      several: true,
      options: [...words.extras, { id: "none", label: t("None of these", "Nichts davon") }],
    },
  ],
});
