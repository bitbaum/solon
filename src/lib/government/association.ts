/**
 * The two papers that make an association: its statutes and the minutes of
 * the meeting that adopts them. Built from plain data in the founders' own
 * browser. In German, as banks and offices in Zürich read them. Each clause
 * is one the Civil Code asks for (Art. 60) or its own rule said out loud
 * (Art. 64 to 77), so nothing in them surprises a member.
 */
import { longDate } from "@/lib/law/amend/letter";
import type { Paper } from "@/lib/law/amend/letter-pdf";

export interface AssociationInput {
  name: string;
  /** What it is for, as the end of "Der Verein bezweckt …". */
  purpose: string;
  /** The commune it belongs to. */
  seat: string;
  /** Yearly fee in francs; empty leaves it to the members. */
  fee: string;
  /** Who presides, and who writes the minutes: the first two on the board. */
  president: string;
  secretary: string;
  /** ISO yyyy-mm-dd of the meeting. */
  day: string;
}

const line = (s: string) => s.replace(/\s+/g, " ").trim();
const p = (text: string) => ({ kind: "paragraph" as const, text });
const h = (text: string) => ({ kind: "heading" as const, text });
const board = (a: AssociationInput) => [
  [line(a.president), "Präsidium"],
  [line(a.secretary), "Protokoll"],
];

export function isComplete(a: AssociationInput): boolean {
  return [a.name, a.purpose, a.seat, a.president, a.secretary, a.day].every((v) => line(v) !== "");
}

export function statutes(a: AssociationInput): Paper {
  const purpose = line(a.purpose).replace(/\.$/, "");
  const fee = Number(a.fee);
  const articles: [string, string[]][] = [
    [
      "Name und Sitz",
      [
        `Unter dem Namen «${line(a.name)}» besteht ein Verein im Sinne von Art. 60 ff. des Schweizerischen Zivilgesetzbuches mit Sitz in ${line(a.seat)}.`,
      ],
    ],
    [
      "Zweck",
      [
        `Der Verein bezweckt: ${purpose}.`,
        "Er verfolgt keine wirtschaftlichen Zwecke und verteilt keinen Gewinn an seine Mitglieder.",
      ],
    ],
    [
      "Mittel",
      [
        "Der Verein finanziert sich aus Mitgliederbeiträgen, Spenden, Beiträgen Dritter und Erträgen seiner Tätigkeit.",
        fee > 0
          ? `Der Mitgliederbeitrag beträgt Fr. ${fee} pro Jahr. Die Mitgliederversammlung kann ihn ändern.`
          : "Die Mitgliederversammlung bestimmt, ob und welche Mitgliederbeiträge erhoben werden.",
      ],
    ],
    [
      "Mitgliedschaft",
      [
        "Mitglied kann werden, wer den Zweck des Vereins unterstützt. Der Vorstand entscheidet über die Aufnahme.",
        "Der Austritt ist jederzeit durch schriftliche Mitteilung an den Vorstand möglich. Der Beitrag für das laufende Jahr bleibt geschuldet.",
        "Der Vorstand kann ein Mitglied aus wichtigen Gründen ausschliessen. Das Mitglied wird vorher angehört und kann den Entscheid an die Mitgliederversammlung weiterziehen.",
      ],
    ],
    [
      "Mitgliederversammlung",
      [
        "Die Mitgliederversammlung ist das oberste Organ. Sie findet jedes Jahr statt; der Vorstand lädt mindestens zwanzig Tage vorher mit der Traktandenliste ein, schriftlich oder per E-Mail. Ein Fünftel der Mitglieder kann jederzeit eine Versammlung verlangen.",
        "Sie wählt den Vorstand, genehmigt die Jahresrechnung, entlastet den Vorstand, legt die Beiträge fest und ändert die Statuten.",
        "Jedes Mitglied hat eine Stimme. Es entscheidet die Mehrheit der Stimmen der anwesenden Mitglieder.",
      ],
    ],
    [
      "Vorstand",
      [
        "Der Vorstand besteht aus mindestens zwei Mitgliedern und wird für ein Jahr gewählt. Wiederwahl ist möglich.",
        "Er führt die Geschäfte, vertritt den Verein nach aussen und führt die Bücher. Je zwei Vorstandsmitglieder zeichnen gemeinsam.",
        "Der Vorstand arbeitet ehrenamtlich; Auslagen werden ersetzt.",
      ],
    ],
    [
      "Haftung",
      [
        "Für die Verbindlichkeiten des Vereins haftet ausschliesslich das Vereinsvermögen. Eine persönliche Haftung der Mitglieder ist ausgeschlossen.",
      ],
    ],
    [
      "Auflösung",
      [
        "Die Mitgliederversammlung kann den Verein mit zwei Dritteln der Stimmen der anwesenden Mitglieder auflösen. Das Vermögen geht an eine Organisation mit ähnlichem Zweck; eine Verteilung an die Mitglieder ist ausgeschlossen.",
      ],
    ],
    [
      "Inkrafttreten",
      [
        `Diese Statuten wurden an der Gründungsversammlung vom ${longDate(a.day, "de")} angenommen und treten sofort in Kraft.`,
      ],
    ],
  ];
  return {
    title: `Statuten ${line(a.name)}`,
    body: articles.flatMap(([title, text], i) => [h(`Art. ${i + 1} ${title}`), ...text.map(p)]),
    signatures: board(a),
  };
}

export function minutes(a: AssociationInput): Paper {
  const name = line(a.name);
  return {
    title: `Protokoll der Gründungsversammlung ${name}`,
    body: [
      p(`Datum: ${longDate(a.day, "de")}\nOrt: ${line(a.seat)}`),
      p(
        `Anwesend: ${line(a.president)}, ${line(a.secretary)}\nWeitere Anwesende: ____________________________________________`,
      ),
      h("1. Eröffnung"),
      p(
        `${line(a.president)} leitet die Versammlung, ${line(a.secretary)} führt das Protokoll. Die Anwesenden wollen einen Verein mit dem Namen «${name}» gründen.`,
      ),
      h("2. Statuten"),
      p("Die Statuten werden beraten und einstimmig angenommen. Damit ist der Verein gegründet."),
      h("3. Wahl des Vorstands"),
      p(
        `Einstimmig in den Vorstand gewählt werden ${line(a.president)} (Präsidium) und ${line(a.secretary)}. Beide nehmen die Wahl an. Sie zeichnen gemeinsam.`,
      ),
      h("4. Revision"),
      p(
        "Der Verein ist nicht revisionspflichtig. Die Versammlung verzichtet auf eine Revisionsstelle.",
      ),
      h("5. Verschiedenes"),
      p("Der Vorstand wird beauftragt, für den Verein ein Konto zu eröffnen."),
    ],
    signatures: board(a),
  };
}
