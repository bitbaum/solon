/**
 * What a residence permit changes about a dealing. A page that says how to
 * found a company and not who may is no use to a third of the city. The rules
 * are the law's and the canton's own (both read on 2026-12-25); where neither
 * says, the answer is to ask first, with the letter ready.
 */
import type { ProvisionRef } from "@/lib/law/ask/refs";
import type { TaskText } from "../../types";
import { CANTON, federal, link, t } from "./shape";

/** In the order most readers of these pages need them. */
export const PERMITS = ["c", "b-eu", "b", "b-refugee", "l", "f", "s", "n"] as const;
export type Permit = (typeof PERMITS)[number];
/** Yes; yes once reported; only with a permission; no. */
export type Verdict = "yes" | "report" | "ask" | "no";

export interface PermitRule {
  permits: readonly Permit[];
  verdict: Verdict;
  text: TaskText;
  law?: readonly ProvisionRef[];
  links?: readonly { label: TaskText; url: string }[];
  /** Processes that are open instead, or come first. */
  instead?: readonly string[];
  /** The letter to send first, in the office's language, with gaps marked "…". */
  letter?: { recipient: readonly string[]; email: string; subject: string; text: string };
}

export const PERMIT_NAMES: Readonly<Record<Permit, TaskText>> = {
  c: t("C, settled", "C, Niederlassung"),
  "b-eu": t("B or L, from the EU or EFTA", "B oder L, EU/EFTA"),
  b: t("B, from another country", "B, anderer Staat"),
  "b-refugee": t("B, recognised refugee", "B, anerkannter Flüchtling"),
  l: t("L, from another country", "L, anderer Staat"),
  f: t("F, temporarily admitted", "F, vorläufig aufgenommen"),
  s: t("S, protection status", "S, Schutzstatus"),
  n: t("N, asylum seeker", "N, asylsuchend"),
};

const FOREIGN_WORK = `${CANTON}/wirtschaft-arbeit/erwerbstaetigkeit-auslaender`;
export const ASYLUM_WORK = `${FOREIGN_WORK}/erwerbstaetige-im-asylbereich.html`;
export const WORK_PERMIT = `${FOREIGN_WORK}/arbeitsbewilligung-beantragen.html`;
/** The desk that decides on work by people from outside the EU and EFTA. */
export const WORK_DESK = {
  recipient: ["Amt für Wirtschaft des Kantons Zürich", "Arbeitsbewilligungen"],
  email: "ab@vd.zh.ch",
} as const;

const REPORT = [
  link(
    "Report it online, free",
    "Online melden, kostenlos",
    `${FOREIGN_WORK}/erwerbstaetige-im-asylbereich/selbstaendige-melden.html`,
  ),
];
const ASK_FOR_PERMIT = [
  link("Apply for a work permit", "Arbeitsbewilligung beantragen", WORK_PERMIT),
];

/** Running a business of one's own, in whatever legal form. */
export const OWN_BUSINESS: readonly PermitRule[] = [
  {
    permits: ["c"],
    verdict: "yes",
    text: t(
      "Anywhere in Switzerland, without asking anyone.",
      "In der ganzen Schweiz und ohne Bewilligung.",
    ),
    law: federal("142.20", "38"),
  },
  {
    permits: ["b-eu"],
    verdict: "yes",
    text: t(
      "If you move here to work for yourself, say so when you register at your commune; the migration office then deals with it. If your permit was given for a job, ask the migration office before you change.",
      "Wenn Sie dafür hierherziehen, geben Sie es bei der Anmeldung in der Gemeinde an; zuständig ist dann das Migrationsamt. Wurde Ihre Bewilligung für eine Stelle erteilt, fragen Sie vor dem Wechsel beim Migrationsamt nach.",
    ),
    links: [
      link(
        "Work by people from abroad",
        "Erwerbstätigkeit von Ausländer*innen",
        `${FOREIGN_WORK}.html`,
      ),
    ],
  },
  {
    permits: ["b"],
    verdict: "ask",
    text: t(
      "Only with permission. It must serve the economy as a whole, and you must have the money and the means to run it. The exception: if you are the husband, wife or child of someone who is Swiss or has a B or C permit, and your permit was given for that, you may start without asking.",
      "Nur mit Bewilligung. Es muss dem gesamtwirtschaftlichen Interesse entsprechen, und Sie müssen die finanziellen und betrieblichen Voraussetzungen erfüllen. Ausnahme: Wer als Ehegatte oder Kind einer Person mit Schweizer Pass, B- oder C-Ausweis hier ist, darf ohne Bewilligung beginnen.",
    ),
    law: federal("142.20", "19", "38", "46"),
    links: ASK_FOR_PERMIT,
  },
  {
    permits: ["b-refugee", "f", "s"],
    verdict: "report",
    text: t(
      "Report it to the canton first; you may start as soon as the report is in. It is free and needs no permission.",
      "Melden Sie es vorher dem Kanton; sobald die Meldung eingereicht ist, dürfen Sie beginnen. Das ist kostenlos und braucht keine Bewilligung.",
    ),
    law: [...federal("142.201", "65"), ...federal("142.31", "61")],
    links: REPORT,
  },
  {
    permits: ["l"],
    verdict: "ask",
    text: t(
      "Only if your permit was given for self-employment. For anything else you need a new permission first.",
      "Nur wenn Ihre Bewilligung für eine selbständige Tätigkeit erteilt wurde. Für alles andere brauchen Sie zuerst eine neue Bewilligung.",
    ),
    law: federal("142.20", "19", "38"),
    links: ASK_FOR_PERMIT,
  },
  {
    permits: ["n"],
    verdict: "no",
    text: t(
      "With an N permit the canton allows no self-employment, in any legal form. Running a company counts as work even if you pay yourself nothing. This changes if you are given asylum or temporary admission: then you only report it. Open to you now: a job for which an employer asks permission, and founding an association.",
      "Mit Ausweis N ist keine selbständige Erwerbstätigkeit möglich, in keiner Rechtsform. Eine Firma zu führen gilt als Arbeit, auch wenn Sie sich nichts auszahlen. Das ändert sich mit Asyl oder vorläufiger Aufnahme: Dann genügt eine Meldung. Offen sind Ihnen jetzt: eine Stelle, für die ein Arbeitgeber das Gesuch stellt, und die Gründung eines Vereins.",
    ),
    law: [...federal("142.20", "11"), ...federal("142.31", "43"), ...federal("142.201", "52")],
    links: [link("The canton's page", "Die Seite des Kantons", ASYLUM_WORK)],
    instead: ["association", "asylum-work"],
  },
];

/** Founding an association and helping to run it. */
export const OWN_ASSOCIATION: readonly PermitRule[] = [
  {
    permits: ["c", "b-eu", "b", "b-refugee", "l", "f", "s"],
    verdict: "yes",
    text: t(
      "The law asks for no nationality and no permit to found an association, join one or sit on its board. If the association pays you, the rules for any other job apply.",
      "Das Gesetz verlangt weder eine Staatsangehörigkeit noch eine Bewilligung, um einen Verein zu gründen, ihm beizutreten oder im Vorstand zu sitzen. Bezahlt Sie der Verein, gelten die Regeln wie für jede andere Stelle.",
    ),
    law: federal("210", "60"),
  },
  {
    permits: ["n"],
    verdict: "ask",
    text: t(
      "You may found one: the law asks for no nationality and no permit. But working for it usually needs permission, even unpaid. Unpaid work must serve a social, charitable or ideal purpose or the environment, and stay within six hours a week on average over the year. The canton wants to be asked in every case, so send this letter before you begin.",
      "Gründen dürfen Sie: Das Gesetz verlangt weder eine Staatsangehörigkeit noch eine Bewilligung. Aber die Mitarbeit braucht in der Regel eine Bewilligung, auch unbezahlt. Freiwillige Arbeit muss ideellen, sozialen oder wohltätigen Zwecken oder dem Umweltschutz dienen und darf im Jahresdurchschnitt sechs Stunden pro Woche nicht überschreiten. Der Kanton will in jedem Fall angefragt werden: Schicken Sie diesen Brief, bevor Sie beginnen.",
    ),
    law: [...federal("210", "60"), ...federal("142.20", "11"), ...federal("142.31", "43")],
    links: [link("The canton's page", "Die Seite des Kantons", ASYLUM_WORK)],
    letter: {
      ...WORK_DESK,
      subject: "Anfrage: Freiwilligenarbeit für einen Verein mit Ausweis N",
      text: "Ich habe den Ausweis N und möchte mit anderen einen Verein gründen und dort unbezahlt mitarbeiten, höchstens sechs Stunden pro Woche im Jahresdurchschnitt.\n\nName des Vereins: …\nZweck: …\nMeine Aufgaben: …\n\nBitte teilen Sie mir mit, ob ich dafür eine Bewilligung brauche und welche Unterlagen Sie für ein Gesuch benötigen.",
    },
  },
];

/** The rule for one permit; null where the process has none. */
export const ruleFor = (rules: readonly PermitRule[] | undefined, permit: Permit) =>
  rules?.find((r) => r.permits.includes(permit)) ?? null;
