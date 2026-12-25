/**
 * What to do when the answer is no. The periods are those of the law named;
 * the letter you receive must state who reviews it and by when, and that is
 * what counts for the reader's own case.
 */
import type { TaskText } from "../../types";
import { federal, t, type Remedy } from "./shape";

export interface RemedyText {
  text: TaskText;
  /** The rule, by name, where no text of it can be opened here. */
  rule?: TaskText;
  law?: ReturnType<typeof federal>;
}

export const REMEDIES: Record<Remedy, RemedyText> = {
  authority: {
    text: t(
      "Ask for a written decision with reasons. It must say who reviews it and by when, usually within 30 days of the day you receive it. Write to that body, say what you want changed and why, sign it, enclose the decision and send it by registered post.",
      "Verlangen Sie einen schriftlichen, begründeten Entscheid. Darin muss stehen, wer ihn überprüft und bis wann, meist innert 30 Tagen nach Erhalt. Schreiben Sie dieser Stelle, was geändert werden soll und warum, unterschreiben Sie, legen Sie den Entscheid bei und schicken Sie alles eingeschrieben.",
    ),
    rule: t(
      "Administrative procedure act of the canton (VRG, LS 175.2), §§ 10 and 22; communes act (LS 131.1), §§ 170 and 171",
      "Verwaltungsrechtspflegegesetz (VRG, LS 175.2), §§ 10 und 22; Gemeindegesetz (LS 131.1), §§ 170 und 171",
    ),
  },
  insurance: {
    text: t(
      "Object within 30 days to the office that decided (Einsprache). It is free, and it must look at the case again. After that you can go to the Sozialversicherungsgericht, again within 30 days.",
      "Erheben Sie innert 30 Tagen Einsprache bei der Stelle, die entschieden hat. Das ist kostenlos, und sie muss den Fall neu prüfen. Danach können Sie innert 30 Tagen ans Sozialversicherungsgericht gelangen.",
    ),
    law: federal("830.1", "52", "60"),
  },
  tax: {
    text: t(
      "Object in writing within 30 days of receiving the assessment (Einsprache), and say which figure is wrong. It is free as a rule. The next step is the Steuerrekursgericht.",
      "Erheben Sie innert 30 Tagen nach Erhalt schriftlich Einsprache und nennen Sie, welche Zahl falsch ist. In der Regel ist das kostenlos. Danach ist das Steuerrekursgericht zuständig.",
    ),
    law: federal("642.11", "132", "140"),
  },
  building: {
    text: t(
      "Appeal to the Baurekursgericht within 30 days of receiving the decision. Neighbours who may want to contest a project must ask for the decision in writing within 20 days of the public notice, or they lose the right.",
      "Erheben Sie innert 30 Tagen nach Erhalt Rekurs beim Baurekursgericht. Nachbar*innen, die ein Projekt anfechten wollen, müssen innert 20 Tagen seit der Ausschreibung schriftlich den Bauentscheid verlangen, sonst verlieren sie das Recht.",
    ),
    rule: t(
      "Planning and building act of the canton (PBG, LS 700.1), §§ 315 and 316; VRG, § 22",
      "Planungs- und Baugesetz (PBG, LS 700.1), §§ 315 und 316; VRG, § 22",
    ),
  },
  tenancy: {
    text: t(
      "If there is no agreement, the board makes a proposal or gives you permission to sue. Refuse a proposal in writing within 20 days if you disagree; with permission to sue, go to the Mietgericht within 30 days.",
      "Gibt es keine Einigung, macht die Schlichtungsbehörde einen Vorschlag oder stellt die Klagebewilligung aus. Einen Vorschlag lehnen Sie innert 20 Tagen schriftlich ab; mit der Klagebewilligung gehen Sie innert 30 Tagen ans Mietgericht.",
    ),
    law: federal("272", "209", "210", "211"),
  },
  conciliation: {
    text: t(
      "If there is no agreement, you get permission to sue and have 90 days, from the day you receive it, to go to the court it names.",
      "Gibt es keine Einigung, erhalten Sie die Klagebewilligung und haben ab Erhalt 90 Tage Zeit, ans genannte Gericht zu gelangen.",
    ),
    law: federal("272", "209"),
  },
  debt: {
    text: t(
      "If the office itself made a mistake, complain to the supervisory authority within ten days. If the creditor goes to court to lift your objection, you are asked for your side: answer in time.",
      "Hat das Amt selbst einen Fehler gemacht, erheben Sie innert zehn Tagen Beschwerde bei der Aufsichtsbehörde. Verlangt die Gegenseite vor Gericht die Rechtsöffnung, werden Sie angehört: Antworten Sie rechtzeitig.",
    ),
    law: federal("281.1", "17", "80", "82"),
  },
};
