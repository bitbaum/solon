/**
 * What a dealing takes out of a person, and every demand in it questioned: what
 * it is for, whether it is needed for that, and what would do instead. The
 * counts are of the easiest way that is open today, read off the dealing's own
 * steps; nothing here is an estimate, so there are no minutes. `could` and the
 * answers to `needed` are this site's view, and the page says so.
 */
import type { ProvisionRef } from "@/lib/law/ask/refs";
import { federal, t } from "./process";
import type { TaskText } from "./types";

/** Times to an office, papers to find and bring or send, things to sign on paper. */
export interface Load {
  trips: number;
  papers: number;
  signatures: number;
}
export interface Asked {
  what: TaskText;
  why: TaskText;
  needed: "yes" | "partly" | "no";
  instead: TaskText;
  law?: readonly ProvisionRef[];
}
export interface Effort {
  now: Load;
  could: Load;
  asked: readonly Asked[];
  /** Something that spares a person the whole thing, or part of it. */
  spare?: TaskText;
  /** The change to ask for, as the start of a proposal; under it, whose law it is. */
  change: TaskText;
  in: string;
}

export const EFFORT: Readonly<Record<string, Effort>> = {
  passport: {
    now: { trips: 1, papers: 1, signatures: 1 },
    could: { trips: 0, papers: 0, signatures: 1 },
    asked: [
      {
        what: t(
          "Come in person, for a photo, fingerprints and a signature",
          "Persönlich kommen, für Foto, Fingerabdrücke und Unterschrift",
        ),
        why: t(
          "So that nobody gets a passport in your name.",
          "Damit niemand einen Pass auf Ihren Namen bekommt.",
        ),
        needed: "partly",
        instead: t(
          "For a first passport somebody has to see you once. For a new one, the federal system already holds what your old one says. A new photo, checked against the old one, could do. The law also lets the Federal Council name other places than the offices, so it could be your post office.",
          "Beim ersten Pass muss Sie einmal jemand sehen. Beim nächsten steht im System des Bundes schon, was im alten Pass steht. Ein neues Foto, mit dem alten verglichen, könnte genügen. Der Bundesrat darf laut Gesetz auch andere Stellen als die Ämter bestimmen, also zum Beispiel die Post.",
        ),
        law: federal("143.1", "4", "5", "11"),
      },
      {
        what: t("Bring the old document", "Den alten Ausweis mitbringen"),
        why: t(
          "So that two valid ones are not in use at once.",
          "Damit nicht zwei gültige zugleich im Umlauf sind.",
        ),
        needed: "no",
        instead: t(
          "The office can make the old number invalid in the system, as it does after a loss.",
          "Das Amt kann die alte Nummer im System ungültig machen, wie nach einem Verlust.",
        ),
      },
    ],
    change: t(
      "Renew a passport without going to an office",
      "Den Pass erneuern, ohne auf ein Amt zu gehen",
    ),
    in: "switzerland",
  },
  "move-in": {
    now: { trips: 0, papers: 3, signatures: 0 },
    could: { trips: 0, papers: 0, signatures: 0 },
    asked: [
      {
        what: t(
          "Report twice: that you leave, and that you arrive",
          "Zweimal melden: dass Sie gehen und dass Sie kommen",
        ),
        why: t(
          "Each commune keeps its own list of who lives there, for taxes, votes and schools.",
          "Jede Gemeinde führt ihr eigenes Verzeichnis, für Steuern, Abstimmungen und Schulen.",
        ),
        needed: "no",
        instead: t(
          "Federal law already has the communes exchange your data when you move. One report, where you arrive, could do both.",
          "Nach Bundesrecht tauschen die Gemeinden Ihre Daten beim Umzug schon aus. Eine einzige Meldung am neuen Ort könnte genügen.",
        ),
        law: federal("431.02", "10", "11"),
      },
      {
        what: t("Show the lease", "Den Mietvertrag zeigen"),
        why: t(
          "So that nobody registers at an address where they do not live.",
          "Damit sich niemand an einer Adresse anmeldet, wo er nicht wohnt.",
        ),
        needed: "partly",
        instead: t(
          "A letter with a code to the new address would show it, or one press by the landlord.",
          "Ein Brief mit einem Code an die neue Adresse würde es zeigen, oder ein Klick der Vermieterschaft.",
        ),
      },
      {
        what: t("Show the health insurance card", "Die Krankenkassenkarte zeigen"),
        why: t(
          "Everybody who lives here must be insured, and the commune checks it.",
          "Wer hier wohnt, muss versichert sein, und die Gemeinde prüft es.",
        ),
        needed: "partly",
        instead: t(
          "Moving within Switzerland changes nothing about it. The last commune has checked already.",
          "Ein Umzug innerhalb der Schweiz ändert daran nichts. Die letzte Gemeinde hat es schon geprüft.",
        ),
      },
    ],
    change: t("Report a move once instead of twice", "Einen Umzug nur einmal melden statt zweimal"),
    in: "switzerland",
  },
  "residence-confirmation": {
    now: { trips: 0, papers: 0, signatures: 0 },
    could: { trips: 0, papers: 0, signatures: 0 },
    asked: [
      {
        what: t(
          "Pay CHF 20 for a paper that says what the city already knows",
          "CHF 20 zahlen für ein Papier, das sagt, was die Stadt schon weiss",
        ),
        why: t(
          "Whoever wants to see it cannot look into the city's list.",
          "Wer es sehen will, kann nicht ins Verzeichnis der Stadt schauen.",
        ),
        needed: "partly",
        instead: t(
          "An office could ask the other office itself. For a shop, a club or a bank, a bill or the lease with your address may do.",
          "Ein Amt könnte das andere selbst fragen. Für ein Geschäft, einen Verein oder eine Bank genügt vielleicht eine Rechnung oder der Mietvertrag mit Ihrer Adresse.",
        ),
      },
    ],
    spare: t(
      "Ask first whether a bill or your lease will do. If yes, you need no paper from the city.",
      "Fragen Sie zuerst, ob eine Rechnung oder der Mietvertrag genügt. Wenn ja, brauchen Sie kein Papier der Stadt.",
    ),
    change: t(
      "Offices ask each other for an address instead of asking the person for a paper",
      "Ämter fragen einander nach einer Adresse, statt von der Person ein Papier zu verlangen",
    ),
    in: "switzerland/zurich/bezirk-zurich/zurich",
  },
  "debt-extract": {
    now: { trips: 0, papers: 0, signatures: 0 },
    could: { trips: 0, papers: 0, signatures: 0 },
    asked: [
      {
        what: t(
          "An extract of your own for every flat you want to see",
          "Ein eigener Auszug für jede Wohnung, die Sie wollen",
        ),
        why: t(
          "The landlord wants to know whether the rent will come.",
          "Die Vermieterschaft will wissen, ob die Miete kommt.",
        ),
        needed: "partly",
        instead: t(
          "It covers only the office that gives it, so debts from elsewhere are missing, and it says nothing about your income. A word from your last landlord, or somebody who vouches for you, says more. One extract can be shown to several landlords.",
          "Er gilt nur für das Amt, das ihn ausstellt: Schulden von anderswo fehlen, und über Ihr Einkommen sagt er nichts. Ein Wort der letzten Vermieterschaft oder jemand, der für Sie bürgt, sagt mehr. Ein Auszug lässt sich mehreren zeigen.",
        ),
        law: federal("281.1", "8a"),
      },
    ],
    spare: t(
      "Order it only once a landlord is about to choose you. Until then, say that you will bring it.",
      "Bestellen Sie ihn erst, wenn Sie in der engeren Wahl sind. Bis dahin sagen Sie, dass Sie ihn bringen.",
    ),
    change: t(
      "One debt extract that covers every office in the country",
      "Ein Betreibungsauszug, der für alle Ämter im Land gilt",
    ),
    in: "switzerland",
  },
  "lost-licence": {
    now: { trips: 0, papers: 1, signatures: 1 },
    could: { trips: 0, papers: 0, signatures: 0 },
    asked: [
      {
        what: t(
          "A new photo on photo paper, and a form signed by hand",
          "Ein neues Foto auf Fotopapier und ein von Hand unterschriebenes Formular",
        ),
        why: t(
          "The card must show you, and nobody else should order it.",
          "Die Karte muss Sie zeigen, und niemand sonst soll sie bestellen.",
        ),
        needed: "partly",
        instead: t(
          "You passed the test already, and the office made the last card with a photo of you. It could print the same one again once you confirm who you are.",
          "Die Prüfung haben Sie bestanden, und die letzte Karte hat das Amt mit Ihrem Foto gemacht. Es könnte sie noch einmal drucken, sobald Sie bestätigen, wer Sie sind.",
        ),
      },
    ],
    change: t(
      "Replace a lost driving licence without a new photo and a paper form",
      "Einen verlorenen Führerausweis ersetzen, ohne neues Foto und Papierformular",
    ),
    in: "switzerland/zurich",
  },
};
