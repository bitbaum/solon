/** Starting a business in Vaduz, as one plan (../life-event.ts). Pages and law read on 2026-12-28. */
import { COMPANY, foundingQuestions, ROOMS, SOLE } from "../founding";
import type { LifeEvent } from "../life-event";
import { OTHER } from "../moving";
import { link, t } from "../process";

const LLV = "https://www.llv.li/de";
const ENTRIES = `${LLV}/privatpersonen/beruf-und-arbeitsplatz/handelsregister/eintragungen`;
const COMPANY_LAW = "https://www.gesetze.li/konso/html/1926004000";

export const FOUNDING: LifeEvent = {
  id: "starting-a-business",
  title: t("Starting a business", "Eine Firma gründen"),
  lead: t(
    "Your steps in order, with the dates and what each office asks for.",
    "Ihre Schritte der Reihe nach, mit Terminen und dem, was jede Stelle verlangt.",
  ),
  answers: ["li-company", "li-business"],
  plan: foundingQuestions({
    own: t("Liechtenstein", "Liechtenstein"),
    free: t("Switzerland or EEA", "Schweiz oder EWR"),
    means: {
      own: "citizens of Liechtenstein only",
      free: "citizens of Switzerland, an EU country, Norway or Iceland",
    },
    extras: [ROOMS],
    example: t(
      "Example: I want to open a design studio on 1 March, alone",
      "Beispiel: Ich will am 1. März allein ein Designstudio eröffnen",
    ),
  }),
  steps: [
    {
      id: "five-years",
      title: t("Check that you may run a trade", "Prüfen, ob Sie ein Gewerbe führen dürfen"),
      when: t("First of all", "Zuallererst"),
      note: t(
        "Without a passport of the EEA or Switzerland you may do so after five years of living here without a break, or as family of somebody with free movement.",
        "Ohne Pass des EWR oder der Schweiz dürfen Sie es nach fünf Jahren ununterbrochenem Wohnsitz oder als Familienangehörige von Freizügigkeitsberechtigten.",
      ),
      if: { who: [OTHER] },
      due: { by: { days: -120 } },
    },
    {
      id: "found",
      process: "li-company",
      title: t("Found the GmbH", "Die GmbH gründen"),
      when: t("About six weeks before", "Etwa sechs Wochen vorher"),
      note: t(
        "Up to three owners and one manager: you need no notarised deed. Fill in the office's model articles, have your signatures certified, and send them in. Capital from CHF 10,000, paid in full. Any other GmbH needs a public deed.",
        "Bis drei Gesellschafter und ein Geschäftsführer: Es braucht keine öffentliche Beurkundung. Die Musterstatuten des Amts ausfüllen, die Unterschriften beglaubigen lassen und einreichen. Kapital ab Fr. 10'000, voll einbezahlt. Jede andere GmbH braucht eine öffentliche Urkunde.",
      ),
      if: { form: [COMPANY] },
      due: { by: { days: -42 } },
      links: [
        link(
          "Model articles and forms",
          "Musterstatuten und Formulare",
          `${ENTRIES}/gesellschaft-mit-beschraenkter-haftung`,
        ),
        link("The simple way: Art. 390 PGR", "Der einfache Weg: Art. 390 PGR", COMPANY_LAW),
      ],
    },
    {
      process: "li-business",
      when: t(
        "Before you start; a permit trade months ahead",
        "Vor dem Start; bewilligungspflichtig Monate vorher",
      ),
      note: t(
        "A simple trade may start with the registration. For a permit trade the office has up to three months, so apply early. You need an eID.li to file online.",
        "Ein einfaches Gewerbe darf mit der Anmeldung beginnen. Bei bewilligungspflichtigen hat das Amt bis zu drei Monate, also früh einreichen. Für die Online-Eingabe brauchen Sie eine eID.li.",
      ),
      due: { from: { days: -120 }, by: { days: 0 } },
    },
    {
      id: "register-sole",
      title: t("Enter the commercial register", "Ins Handelsregister eintragen"),
      when: t("From CHF 300,000 of sales a year", "Ab Fr. 300'000 Umsatz im Jahr"),
      note: t(
        "Some businesses must do so from the first franc, such as consulting, brokerage and trustee work. The entry costs CHF 150.",
        "Manche müssen es ab dem ersten Franken, etwa Beratung, Vermittlung und Treuhand. Der Eintrag kostet Fr. 150.",
      ),
      if: { form: [SOLE] },
      links: [link("Sole business: who must", "Einzelfirma: Wer muss", `${ENTRIES}/einzelfirma`)],
    },
    {
      id: "ahv",
      title: t("Register with the AHV", "Bei der AHV anmelden"),
      when: t("When you start", "Wenn Sie anfangen"),
      note: t(
        "The AHV-IV-FAK decides whether you count as self-employed. A GmbH registers as an employer, for your own salary too.",
        "Die AHV-IV-FAK entscheidet, ob Sie als selbständig gelten. Eine GmbH meldet sich als Arbeitgeberin an, auch für Ihren eigenen Lohn.",
      ),
      due: { by: { days: 0 } },
      links: [
        link(
          "Who counts as self-employed",
          "Wer als selbständig gilt",
          "https://www.ahv.li/beitraege/selbstaendigerwerbende",
        ),
      ],
    },
    {
      process: "vaduz-building",
      when: t("Before you convert premises", "Bevor Sie Räume umbauen"),
      if: { with: ["rooms"] },
    },
    {
      process: "li-tax-return",
      when: t("Every year", "Jedes Jahr"),
    },
  ],
};
