/**
 * Moving house, as every commune asks it: the questions, the letters and the
 * steps no office is involved in. A commune adds its own steps, and what its
 * country's tenancy law says about ending a lease.
 */
import type { EventStep, PlanAsk, StepLetter } from "./life-event";
import { link, t } from "./process";
import type { TaskLink, TaskText } from "./types";

/** Where one moves from: within the commune, from another one in the country, from abroad, or away. */
export const HERE = "here";
export const COUNTRY = "country";
export const ABROAD = "abroad";
export const AWAY = "away";
/** The country's own passport, one that moves freely, or another. */
export const OWN = "own";
export const FREE = "free";
export const OTHER = "other";

export const movingQuestions = (words: {
  here: TaskText;
  country: TaskText;
  abroad: TaskText;
  away: TaskText;
  own: TaskText;
  free: TaskText;
  /** For the model that reads a sentence: which places and which passports are which. */
  means: { country: string; abroad: string; own: string; free: string };
  example: TaskText;
}): PlanAsk => ({
  day: t("When do you move?", "Wann ziehen Sie um?"),
  example: words.example,
  questions: [
    {
      id: "from",
      ask: t("Which move is it?", "Welcher Umzug ist es?"),
      options: [
        { id: HERE, label: words.here },
        { id: COUNTRY, label: words.country, means: words.means.country },
        { id: ABROAD, label: words.abroad, means: words.means.abroad },
        { id: AWAY, label: words.away },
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
      ask: t("What comes with you?", "Was kommt mit?"),
      several: true,
      options: [
        { id: "children", label: t("Children", "Kinder") },
        { id: "dog", label: t("A dog", "Ein Hund") },
        { id: "car", label: t("A car or a driving licence", "Auto oder Führerausweis") },
        { id: "none", label: t("None of these", "Nichts davon") },
      ],
    },
    {
      id: "lease",
      ask: t("Your old lease?", "Ihr alter Mietvertrag?"),
      options: [
        {
          id: "open",
          label: t("Still to be ended", "Noch zu kündigen"),
          means: "they still have to give notice",
        },
        {
          id: "ended",
          label: t("Ended, or none", "Gekündigt oder keiner"),
          means: "they have already given notice, or have no lease",
        },
      ],
    },
  ],
});

const NOTICE: StepLetter = {
  subject: "Kündigung der Wohnung {old}",
  text: "Hiermit kündige ich den Mietvertrag für die Wohnung an der Adresse {old} auf den nächsten Termin gemäss Mietvertrag, den ….\n\nBitte bestätigen Sie mir den Erhalt der Kündigung und den Termin schriftlich und schlagen Sie mir ein Datum für die Wohnungsabgabe vor.",
};
const NEW_ADDRESS: StepLetter = {
  subject: "Neue Adresse ab {day}",
  text: "Ab dem {day} gilt für mich eine neue Adresse:\n\n{new}\n\nBisher: {old}\n\nBitte passen Sie Ihre Unterlagen an und bestätigen Sie mir die Änderung.",
};

/** Ending the old lease in time; `note` is what the country's law asks for. */
export const endLease = (note: TaskText, links: readonly TaskLink[]): EventStep => ({
  id: "lease",
  title: t("End the lease of your old flat", "Alte Wohnung kündigen"),
  when: t(
    "Three months before, or as your lease says",
    "Drei Monate vorher oder wie im Mietvertrag",
  ),
  note,
  if: { from: [HERE, COUNTRY, AWAY], lease: ["open"] },
  due: { by: { months: -3 } },
  links,
  letter: NOTICE,
});

export const HANDOVER: EventStep = {
  id: "handover",
  title: t("Hand over the flat, on paper", "Wohnung übergeben, mit Protokoll"),
  when: t("On the day of the move", "Am Tag des Umzugs"),
  note: t(
    "Walk through both flats with the landlord and write down every defect, in the old one and in the new one. Take photos, sign only what is true, and keep a copy.",
    "Beide Wohnungen mit der Vermieterschaft abgehen und jeden Mangel aufschreiben, in der alten und in der neuen. Fotos machen, nur Zutreffendes unterschreiben und eine Kopie behalten.",
  ),
  due: { by: { days: 0 } },
};

export const TELL_OTHERS: EventStep = {
  id: "others",
  title: t("Tell everyone else", "Allen anderen Bescheid geben"),
  when: t("Before the move", "Vor dem Umzug"),
  note: t(
    "Employer, bank, health insurer and other insurers, phone and internet, and the post for forwarding. One letter does for all of them: it is ready here.",
    "Arbeitgeber, Bank, Krankenkasse und andere Versicherungen, Telefon und Internet, und die Post für die Nachsendung. Ein Brief reicht für alle: Er liegt hier bereit.",
  ),
  links: [
    link(
      "Moving checklist of ch.ch",
      "Umzugs-Checkliste von ch.ch",
      "https://www.ch.ch/de/wohnen/umzug/checkliste-fur-den-umzug/",
    ),
  ],
  due: { by: { days: 0 } },
  letter: NEW_ADDRESS,
};
