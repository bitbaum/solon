/**
 * Starting a business, as every commune asks it (life-event.ts). Nobody is
 * asked for a legal form: they say who owns it, what could go wrong and what
 * they can put in, and the form follows with its reason. A commune adds its
 * own steps, and the forms its law has.
 */
import type { PlanAsk, PlanQuestion } from "./life-event";
import { FREE, OTHER, OWN } from "./moving";
import { t } from "./process";
import type { TaskText } from "./types";

/** The forms, as answers to `form`. */
export const SOLE = "sole";
export const PARTNERS = "partners";
export const COMPANY = "company";
export const AG = "ag";
export const CLUB = "club";
/** Those that are a person of their own in law, with capital. */
export const COMPANIES = [COMPANY, AG] as const;

export const ROOMS = {
  id: "rooms",
  label: t("Premises to convert", "Räume, die umgebaut werden"),
};
export const NOTHING = { id: "none", label: t("None of these", "Nichts davon") };

/** Who owns it. */
export const ALONE = "me";
export const TOGETHER = "us";
export const BY_FIRM = "firm";
export const OWNERS: PlanQuestion = {
  id: "alone",
  ask: t("Who will own it?", "Wem gehört das Geschäft?"),
  options: [
    { id: ALONE, label: t("Just me", "Nur mir"), means: "one person alone, freelancers too" },
    {
      id: TOGETHER,
      label: t("Me and other people", "Mir und anderen Personen"),
      means: "two or more people, such as friends, a couple or a family",
    },
    {
      id: BY_FIRM,
      label: t("A company, wholly or in part", "Ganz oder teilweise einer Firma"),
      means: "a holding, a parent company or any other company holds shares in it",
    },
  ],
};
export const SMALL = "small";
export const SHIELD = "shield";
export const RISK: PlanQuestion = {
  id: "risk",
  ask: t("What could it cost if it goes wrong?", "Was kostet es, wenn es schiefgeht?"),
  hint: t(
    "Think of rent, wages, loans, or damage at a customer's.",
    "Denken Sie an Miete, Löhne, Kredite oder einen Schaden bei Kunden.",
  ),
  options: [
    {
      id: SMALL,
      label: t("Little. I could pay it myself", "Wenig. Das könnte ich selbst bezahlen"),
      means:
        "low risk, few costs, no loans, or they ask for a sole business or a partnership by name",
    },
    {
      id: SHIELD,
      label: t(
        "A lot. My own money must stay safe",
        "Viel. Mein privates Geld soll geschützt sein",
      ),
      means:
        "they want limited liability, or have loans, staff, a lease or a real risk of damage, or ask for a GmbH, an AG or any limited company by name",
    },
  ],
};
export const PASSPORT = (words: {
  own: TaskText;
  free: TaskText;
  means: { own: string; free: string };
}): PlanQuestion => ({
  id: "who",
  ask: t("Which passport do you have?", "Welchen Pass haben Sie?"),
  options: [
    { id: OWN, label: words.own, means: words.means.own },
    { id: FREE, label: words.free, means: words.means.free },
    { id: OTHER, label: t("Another country", "Anderes Land"), means: "any other nationality" },
  ],
});

export const SOLE_FORM = {
  id: SOLE,
  label: t("Working for yourself (sole business)", "Einzelfirma"),
  gist: t(
    "No capital and no notary. You are liable with everything you own.",
    "Kein Kapital, kein Notariat. Sie haften mit Ihrem ganzen Vermögen.",
  ),
  means: "a sole business, freelancing, working for oneself without a company",
};
export const COMPANY_FORM = {
  id: COMPANY,
  label: t("A limited company (GmbH)", "GmbH"),
  gist: t(
    "Only the company's money is at stake, not yours. It needs capital.",
    "Es haftet nur das Geld der Firma, nicht Ihres. Sie braucht Kapital.",
  ),
  means: "a limited company, GmbH, Sàrl, LLC",
};
export const CHOICE_TITLE = t("What fits you", "Was zu Ihnen passt");

/** The questions of a place, with the day every plan counts from. */
export const foundingAsk = (ask: Pick<PlanAsk, "example" | "questions" | "choice">): PlanAsk => ({
  day: t("When do you want to start?", "Wann wollen Sie anfangen?"),
  ...ask,
});
