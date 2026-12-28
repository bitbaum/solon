/**
 * The forms a person fills by saying what they want, for the shared form
 * assistant (ai-forms). The server reads the fields from here, so a page can
 * never widen what a model may write; names, addresses and anything else that
 * says who someone is are not in the list at all, and never leave the device.
 */
import type { FormTarget } from "@bitbaum/ai-kit/forms";

/** What every form is told. */
export const HONEST = [
  "The person may write in any language. Always write the fields in German as used in Switzerland: 'ss', never 'ß'.",
  "Use only what the person said. Never invent a fact, a date, a number or a rule of law. Where something needed is missing, write '…' in its place.",
];

export const LETTER_FORM: FormTarget = {
  key: "office-letter",
  name: "Letter to an authority in Zürich",
  fields: [
    {
      name: "subject",
      label: "Subject",
      type: "text",
      required: true,
      maxLength: 120,
      hint: "What the letter is about, as a short German subject line",
    },
    {
      name: "text",
      label: "Message",
      type: "textarea",
      required: true,
      maxLength: 3000,
      hint: "The letter's text in polite, plain, formal German, in the first person, in short paragraphs separated by an empty line. No greeting, no closing, no name, no address: these are added.",
    },
  ],
  instructions: [
    ...HONEST,
    "Say what is asked for in the first sentence. End by asking for the answer or decision the person needs.",
  ],
};

export const ASSOCIATION_FORM: FormTarget = {
  key: "association",
  name: "Founding an association (Verein)",
  fields: [
    {
      name: "name",
      label: "Name of the association",
      type: "text",
      required: true,
      maxLength: 120,
      hint: "The name the person gives; if they give none, propose a short, plain one from the purpose and the place",
    },
    {
      name: "purpose",
      label: "Purpose",
      type: "textarea",
      required: true,
      maxLength: 800,
      hint: "What the association is for, as a German noun phrase that continues 'Der Verein bezweckt: …'. Not a business purpose.",
    },
    {
      name: "seat",
      label: "Commune",
      type: "text",
      maxLength: 80,
      overridable: true,
      hint: "Only the commune, never a quarter of a city: Wiedikon, Altstetten and Oerlikon are in Zürich",
    },
    { name: "fee", label: "Yearly fee in francs", type: "text", maxLength: 6, hint: "Digits only" },
  ],
  instructions: HONEST,
};

export const COMPANY_FORM: FormTarget = {
  key: "company",
  name: "Founding a company in Switzerland",
  fields: [
    {
      name: "name",
      label: "Name of the company",
      type: "text",
      required: true,
      maxLength: 120,
      hint: "The name the person gives, without GmbH. If they give none: for a GmbH propose a short, distinctive one; for a sole business leave it empty, it must carry the owner's surname",
    },
    {
      name: "purpose",
      label: "Purpose",
      type: "textarea",
      required: true,
      maxLength: 800,
      hint: "What the company does, as a German noun phrase that continues 'Die Gesellschaft bezweckt: …', wide enough for what they may do next",
    },
    {
      name: "seat",
      label: "Commune",
      type: "text",
      maxLength: 80,
      overridable: true,
      hint: "Only the commune, never a quarter of a city: Wiedikon, Altstetten and Oerlikon are in Zürich",
    },
  ],
  instructions: HONEST,
};

export const FORMS: readonly FormTarget[] = [LETTER_FORM, ASSOCIATION_FORM, COMPANY_FORM];
