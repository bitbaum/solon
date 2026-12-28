/** Moving within, to and away from Zürich, as one plan (../life-event.ts). Pages read on 2026-12-28. */
import type { LifeEvent } from "../life-event";
import {
  ABROAD,
  AWAY,
  COUNTRY,
  endLease,
  FREE,
  HANDOVER,
  HERE,
  movingQuestions,
  OTHER,
  TELL_OTHERS,
} from "../moving";
import { link, t } from "../process";

const LEASE_LAW = "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de#art_";

export const MOVING: LifeEvent = {
  id: "moving-here",
  title: t("Moving house", "Umziehen"),
  lead: t(
    "Within Zürich, to Zürich or away: your steps in order, with the dates, papers and letters.",
    "In Zürich, nach Zürich oder weg: Ihre Schritte der Reihe nach, mit Terminen, Unterlagen und Briefen.",
  ),
  plan: movingQuestions({
    here: t("Within Zürich", "Innerhalb von Zürich"),
    country: t("To Zürich, from elsewhere in Switzerland", "Nach Zürich, aus der Schweiz"),
    abroad: t("To Zürich, from abroad", "Nach Zürich, aus dem Ausland"),
    away: t("Away from Zürich", "Weg von Zürich"),
    own: t("Swiss", "Schweiz"),
    free: t("EU or EFTA", "EU oder EFTA"),
    means: {
      country: "the old home is in another Swiss commune, such as Bern, Basel or Winterthur",
      abroad: "the old home is outside Switzerland, Liechtenstein included",
      own: "Swiss citizens only",
      free: "citizens of an EU country, Norway, Iceland or Liechtenstein",
    },
    example: t(
      "Example: we move to Wiedikon on 1 March, with a dog",
      "Beispiel: Wir ziehen am 1. März nach Wiedikon, mit Hund",
    ),
  }),
  answers: ["move-within", "move-out", "ch-move", "ch-leaving", "move-in", "move-from-abroad"],
  steps: [
    endLease(
      t(
        "In writing, three months ahead and to a date in your lease; for a family home your spouse has to agree. Moving out sooner? You owe no more rent if you propose a new tenant who can pay and takes the lease as it is.",
        "Schriftlich, drei Monate im Voraus und auf einen Termin im Mietvertrag; bei der Familienwohnung muss der Ehegatte zustimmen. Früher weg? Sie schulden keine Miete mehr, wenn Sie einen neuen Mieter vorschlagen, der zahlen kann und den Vertrag so übernimmt.",
      ),
      [
        link("Notice periods: Art. 266c OR", "Fristen: Art. 266c OR", `${LEASE_LAW}266_c`),
        link("Leaving early: Art. 264 OR", "Vorzeitig ausziehen: Art. 264 OR", `${LEASE_LAW}264`),
      ],
    ),
    {
      id: "electricity",
      title: t("Tell the electricity company", "Dem Stromwerk Bescheid geben"),
      when: t(
        "At least 10 days before you hand over the keys",
        "Mindestens 10 Tage vor der Schlüsselübergabe",
      ),
      note: t(
        "In the city this is ewz. Elsewhere, tell the company of your old commune too.",
        "In der Stadt ist das ewz. Von auswärts auch dem Werk der alten Gemeinde melden.",
      ),
      due: { by: { days: -10 } },
      links: [
        link(
          "Tell ewz online",
          "Umzug bei ewz melden",
          "https://www.ewz.ch/de/services/umzug.html",
        ),
      ],
    },
    TELL_OTHERS,
    HANDOVER,
    {
      process: "move-within",
      when: t(
        "From 30 days before to 14 days after the move",
        "Ab 30 Tagen vor bis 14 Tage nach dem Umzug",
      ),
      if: { from: [HERE] },
      due: { from: { days: -30 }, by: { days: 14 } },
    },
    {
      process: "move-out",
      when: t(
        "From 30 days before to 14 days after the move",
        "Ab 30 Tagen vor bis 14 Tage nach dem Umzug",
      ),
      if: { from: [AWAY] },
      due: { from: { days: -30 }, by: { days: 14 } },
    },
    {
      process: "ch-move",
      when: t("Within 14 days, at your new commune", "Innert 14 Tagen, in der neuen Gemeinde"),
      note: t("If you stay in Switzerland.", "Wenn Sie in der Schweiz bleiben."),
      if: { from: [AWAY] },
      due: { by: { days: 14 } },
    },
    {
      process: "ch-leaving",
      when: t("Before you leave Switzerland", "Bevor Sie die Schweiz verlassen"),
      note: t("Only if you move abroad.", "Nur beim Wegzug ins Ausland."),
      if: { from: [AWAY] },
      due: { by: { days: 0 } },
    },
    {
      process: "move-from-abroad",
      when: t("Within 14 days, from abroad", "Innert 14 Tagen, aus dem Ausland"),
      if: { from: [ABROAD] },
      due: { by: { days: 14 } },
    },
    {
      process: "move-in",
      when: t(
        "Within 14 days, from another commune",
        "Innert 14 Tagen, aus einer anderen Gemeinde",
      ),
      if: { from: [COUNTRY] },
      due: { by: { days: 14 } },
    },
    {
      process: "residence-permit",
      when: t(
        "Foreign nationals, at the same visit",
        "Ausländische Staatsangehörige, beim gleichen Besuch",
      ),
      if: { from: [ABROAD], who: [FREE, OTHER] },
      due: { by: { days: 14 } },
    },
    {
      process: "dog",
      when: t("With a dog: within ten days", "Mit Hund: innert zehn Tagen"),
      note: t(
        "Tell AMICUS, the national dog register, the new address within ten days too.",
        "Die neue Adresse innert zehn Tagen auch AMICUS melden, der nationalen Hundedatenbank.",
      ),
      if: { from: [HERE, COUNTRY, ABROAD], with: ["dog"] },
      due: { by: { days: 10 } },
    },
    {
      id: "licence",
      title: t(
        "Driving licence and car: report the new address",
        "Führerausweis und Auto: neue Adresse melden",
      ),
      when: t("Within 14 days", "Innert 14 Tagen"),
      note: t(
        "One online form for both. With a car, then post the original vehicle registration to Strassenverkehrsamt Bülach, Schützenmattstrasse 120, 8180 Bülach. From another canton, first order the proof of insurance from your insurer.",
        "Ein Online-Formular für beides. Mit Auto danach den Fahrzeugausweis im Original per Post an das Strassenverkehrsamt Bülach, Schützenmattstrasse 120, 8180 Bülach. Aus einem anderen Kanton zuerst den Versicherungsnachweis bei der Versicherung bestellen.",
      ),
      if: { from: [HERE, COUNTRY], with: ["car"] },
      due: { by: { days: 14 } },
      links: [
        link(
          "Report it online",
          "Online melden",
          "https://www.zh.ch/de/mobilitaet/fahrzeuge-kontrollschilder/umzug-melden.html",
        ),
        link(
          "The 14 days: Art. 26 VZV",
          "Die 14 Tage: Art. 26 VZV",
          "https://www.fedlex.admin.ch/eli/cc/1976/2423_2423_2423/de#art_26",
        ),
      ],
    },
    {
      process: "parking-card",
      when: t("With a car, once you live there", "Mit Auto, sobald Sie dort wohnen"),
      if: { from: [HERE, COUNTRY, ABROAD], with: ["car"] },
    },
    {
      process: "kindergarten",
      when: t("Children: as soon as you have an address", "Kinder: sobald Sie eine Adresse haben"),
      if: { from: [HERE, COUNTRY, ABROAD], with: ["children"] },
    },
    {
      process: "health-insurance",
      when: t("Within three months", "Innert drei Monaten"),
      if: { from: [ABROAD] },
      due: { by: { months: 3 } },
    },
    {
      process: "register-car",
      when: t("With a car", "Mit Auto"),
      if: { from: [ABROAD], with: ["car"] },
    },
    {
      process: "driving-licence-exchange",
      when: t("Within 12 months", "Innert 12 Monaten"),
      if: { from: [ABROAD], with: ["car"] },
      due: { by: { months: 12 } },
    },
    {
      process: "tax-return",
      when: t(
        "By 31 March of the next year, or as the tax office writes to you",
        "Bis 31. März des Folgejahres oder wie das Steueramt schreibt",
      ),
      if: { from: [COUNTRY, ABROAD] },
      due: { by: { nextYear: "03-31" } },
    },
  ],
};
