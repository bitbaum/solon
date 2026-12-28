/** Two plans for a letter with a date on it: from the tax office, and from the landlord. Pages read on 2026-12-28. */
import {
  INCREASE,
  landlordQuestions,
  LOWER,
  LOWER_RENT,
  NOTICE,
  REFUSED,
  WHY_NOTICE,
} from "../landlord";
import type { LifeEvent } from "../life-event";
import { link, t } from "../process";
import {
  CANNOT_PAY,
  instalments,
  LATE,
  moreTime,
  NOT_READY,
  TAX_QUESTIONS,
  tooLate,
} from "../tax-time";

const TAX = "https://www.stadt-zuerich.ch/de/lebenslagen/steuern/natuerliche-personen";
const TENANCY = "https://www.gerichte-zh.ch/de/themen/miete/formulare";
const RATE = "https://www.bwo.admin.ch/de/referenzzinssatz";
const DEADLINES = ["Steueramt der Stadt Zürich", "Fristen", "Postfach", "8010 Zürich"];
const OFFICE = ["Steueramt der Stadt Zürich", "Werdstrasse 75", "8004 Zürich"];

export const TAX_TIME: LifeEvent = {
  id: "tax-time",
  title: t("Tax: more time, or instalments", "Steuern: mehr Zeit oder Raten"),
  lead: t(
    "The return is not ready, the day has passed, or the bill is too high: what to do, by when, with the letter.",
    "Die Erklärung ist nicht fertig, die Frist vorbei oder die Rechnung zu hoch: was zu tun ist, bis wann, mit dem Brief.",
  ),
  plan: TAX_QUESTIONS,
  beside: ["tax-return"],
  steps: [
    {
      id: "more-time",
      title: t("Ask for more time", "Fristerstreckung beantragen"),
      when: t("Before the day on your return", "Vor dem Datum auf der Steuererklärung"),
      note: t(
        "Quickest online: scan the QR code “E-Frist” on your return or on the letter with your access code, and the form is filled in. By post, use the letter here. Already have more time? Before that day passes you can ask once more, until 30 November.",
        "Am schnellsten online: den QR-Code «E-Frist» auf der Steuererklärung oder auf dem Schreiben mit den Zugangsdaten scannen, dann ist das Formular ausgefüllt. Per Post mit dem Brief hier. Schon verlängert? Vor Ablauf können Sie noch einmal bis 30. November erstrecken lassen.",
      ),
      if: { what: [NOT_READY] },
      due: { by: { days: 0 } },
      links: [
        link(
          "Ask for more time online",
          "Fristerstreckung online",
          `${TAX}/fristerstreckung/fristerstreckung-online.html`,
        ),
        link("The tax office's rules", "Die Regeln des Steueramts", `${TAX}/fristerstreckung.html`),
      ],
      letter: moreTime(DEADLINES),
    },
    {
      id: "too-late",
      title: t("Write at once, with the reason", "Sofort schreiben, mit dem Grund"),
      when: t("Now", "Jetzt"),
      note: t(
        "A late request is refused unless you prove an exceptional reason, such as illness or a death in the family. Without one, send the return as soon as you can: the time in a reminder cannot be extended.",
        "Verspätete Gesuche werden abgelehnt, ausser Sie weisen ausserordentliche Gründe nach, etwa Krankheit oder einen Todesfall in der Familie. Ohne solchen Grund die Erklärung so rasch wie möglich einreichen: Mahnfristen sind nicht erstreckbar.",
      ),
      if: { what: [LATE] },
      links: [
        link("The tax office's rules", "Die Regeln des Steueramts", `${TAX}/fristerstreckung.html`),
      ],
      letter: tooLate(DEADLINES),
    },
    {
      process: "tax-return",
      when: t("Before the new day", "Vor Ablauf der neuen Frist"),
      if: { what: [NOT_READY, LATE] },
    },
    {
      id: "instalments",
      title: t("Ask to pay in instalments", "Ratenzahlung beantragen"),
      when: t(
        "Within the 30 days of the final bill",
        "Innert der 30 Tage der definitiven Rechnung",
      ),
      note: t(
        "Propose instalments you can keep to. The office answers by post, may agree to fewer, and interest runs on; if it refuses, you can object in writing within 30 days. For a provisional bill you need no agreement: pay in parts with the blank payment slip.",
        "Schlagen Sie Raten vor, die Sie einhalten können. Das Steueramt antwortet per Post und kann weniger Raten bewilligen; Verzugszinsen laufen weiter. Lehnt es ab, können Sie innert 30 Tagen schriftlich Einsprache erheben. Bei der provisorischen Rechnung braucht es keine Vereinbarung: mit dem leeren Einzahlungsschein in Teilen zahlen.",
      ),
      if: { what: [CANNOT_PAY] },
      due: { by: { days: 0 } },
      links: [
        link(
          "Instalments: the request",
          "Gesuch um Ratenzahlung",
          `${TAX}/steuern-bezahlen/ratenzahlung-stundung.html`,
        ),
      ],
      letter: instalments(OFFICE),
    },
  ],
};

export const LANDLORD: LifeEvent = {
  id: "landlord-letter",
  title: t("A letter from your landlord", "Post von der Vermieterschaft"),
  lead: t(
    "The rent goes up, you must move out, or you want to pay less: your last day, the form and the letter.",
    "Die Miete steigt, Ihnen wurde gekündigt oder Sie wollen weniger zahlen: Ihr letzter Tag, das Formular und der Brief.",
  ),
  plan: landlordQuestions([INCREASE, NOTICE, LOWER, REFUSED]),
  answers: ["rent-increase", "rent-notice"],
  steps: [
    {
      process: "rent-increase",
      when: t("Within 30 days of receiving it", "Innert 30 Tagen nach Erhalt"),
      note: t(
        "First look whether it is valid: on the canton's official form, with reasons, and with you at least ten days before the notice period begins.",
        "Zuerst prüfen, ob sie gültig ist: auf dem amtlichen Formular, begründet und mindestens zehn Tage vor Beginn der Kündigungsfrist bei Ihnen.",
      ),
      if: { what: [INCREASE] },
      due: { by: { days: 30 } },
    },
    {
      id: "reasons",
      title: t("Ask for the reasons in writing", "Schriftliche Begründung verlangen"),
      when: t("At once", "Sofort"),
      note: t(
        "The landlord has to give them if you ask. Do not wait for the answer: the 30 days run on.",
        "Auf Verlangen muss die Vermieterschaft die Kündigung begründen. Warten Sie nicht auf die Antwort: Die 30 Tage laufen weiter.",
      ),
      if: { what: [NOTICE] },
      letter: WHY_NOTICE,
    },
    {
      process: "rent-notice",
      when: t("Within 30 days of receiving it", "Innert 30 Tagen nach Erhalt"),
      if: { what: [NOTICE] },
      due: { by: { days: 30 } },
    },
    {
      id: "ask-lower",
      title: t("Ask the landlord for a lower rent", "Senkung bei der Vermieterschaft verlangen"),
      when: t("Best by registered post", "Am besten eingeschrieben"),
      note: t(
        "Look in your lease, or in the last rent change, which reference rate your rent rests on. The present one is on the Federal Housing Office's page: each quarter point less is in principle 2.91% less rent. Other costs may be set against it.",
        "Im Mietvertrag oder in der letzten Mietzinsänderung steht, auf welchem Referenzzinssatz Ihre Miete beruht. Den heutigen zeigt das Bundesamt für Wohnungswesen: Jeder Viertelpunkt weniger sind im Grundsatz 2,91 % weniger Miete. Andere Kosten können dagegen verrechnet werden.",
      ),
      if: { what: [LOWER] },
      due: { by: { days: 0 } },
      links: [link("The reference rate today", "Der Referenzzinssatz heute", RATE)],
      letter: LOWER_RENT,
    },
    {
      id: "no-answer",
      title: t("No answer? Go to the tenancy board", "Keine Antwort? An die Schlichtungsbehörde"),
      when: t(
        "After 30 days without an answer, within 30 more",
        "Nach 30 Tagen ohne Antwort, innert 30 weiterer Tage",
      ),
      note: t(
        "If the landlord refuses sooner, the 30 days run from that answer: start this plan again with that day.",
        "Lehnt die Vermieterschaft früher ab, laufen die 30 Tage ab dieser Antwort: Dann diesen Plan mit jenem Tag neu beginnen.",
      ),
      if: { what: [LOWER] },
      due: { from: { days: 31 }, by: { days: 60 } },
      links: [link("The board's forms", "Formulare der Schlichtungsbehörde", TENANCY)],
    },
    {
      id: "refused",
      title: t("Take it to the tenancy board", "An die Schlichtungsbehörde gelangen"),
      when: t("Within 30 days of the answer", "Innert 30 Tagen nach der Antwort"),
      note: t(
        "It is free of charge. Send your request, the answer and the lease along, by registered post and before the time is up.",
        "Das ist kostenlos. Ihr Gesuch, die Antwort und den Mietvertrag mitschicken, eingeschrieben und vor Ablauf der Frist.",
      ),
      if: { what: [REFUSED] },
      due: { by: { days: 30 } },
      links: [
        link("The board's forms", "Formulare der Schlichtungsbehörde", TENANCY),
        link("How a lower rent is worked out", "So wird die Senkung berechnet", RATE),
      ],
    },
  ],
};
