/** Founding an association (Verein), and a job with an N permit. Pages and articles read on 2026-12-25. */
import { ASYLUM_WORK, OWN_ASSOCIATION, WORK_PERMIT } from "./permits";
import { CANTON, federal, link, t, type Process } from "./shape";

const VEREIN = `${CANTON}/wirtschaft-arbeit/handelsregister/verein/neu-eintragen.html`;

export const ASSOCIATION: readonly Process[] = [
  {
    id: "association",
    topic: "business",
    title: t("Founding an association (Verein)", "Verein gründen"),
    office: "Keine Bewilligung nötig; für den freiwilligen Eintrag: Handelsregisteramt",
    offices: ["handelsregisteramt-kanton-zuerich"],
    body: t(
      "For any purpose that is not making money. It exists as soon as you have adopted written statutes. No office has to approve it.",
      "Für jeden Zweck, der nicht wirtschaftlich ist. Er besteht, sobald Sie schriftliche Statuten angenommen haben. Keine Behörde muss ihn bewilligen.",
    ),
    who: t(
      "People who want to do something together: culture, sport, help, politics, religion, science. Not for running a business for its members' profit.",
      "Menschen, die gemeinsam etwas tun wollen: Kultur, Sport, Hilfe, Politik, Religion, Wissenschaft. Nicht für ein Geschäft zum Gewinn der Mitglieder.",
    ),
    permits: OWN_ASSOCIATION,
    maker: "association",
    bring: [
      t(
        "The people who found it with you: it is a body of members",
        "Die Menschen, die mit Ihnen gründen: Ein Verein besteht aus Mitgliedern",
      ),
      t(
        "A name, a purpose, and how it will be paid for",
        "Einen Namen, einen Zweck und wie er sich finanziert",
      ),
    ],
    steps: [
      t(
        "Write the statutes. They must state the purpose, the means and the organisation. This page writes them with you, below.",
        "Statuten schreiben. Sie müssen Zweck, Mittel und Organisation nennen. Diese Seite schreibt sie unten mit Ihnen.",
      ),
      t(
        "Meet, adopt the statutes, elect the board and write minutes. From then on the association exists.",
        "Sich versammeln, die Statuten annehmen, den Vorstand wählen und ein Protokoll schreiben. Ab dann besteht der Verein.",
      ),
      t(
        "Open a bank or postal account. Ask the bank first which papers and which identity document it accepts.",
        "Ein Bank- oder Postkonto eröffnen. Fragen Sie die Bank vorher, welche Papiere und welchen Ausweis sie akzeptiert.",
      ),
      t(
        "The commercial register is voluntary. It is compulsory only if the association runs a commercial business, must be audited, or mainly collects or distributes money abroad.",
        "Der Eintrag ins Handelsregister ist freiwillig. Pflicht ist er nur, wenn der Verein ein kaufmännisches Gewerbe betreibt, revisionspflichtig ist oder hauptsächlich Geld im Ausland sammelt oder verteilt.",
      ),
      t(
        "If it is to be tax-exempt as a charity, speak to the cantonal tax office before you found it: the statutes need extra clauses.",
        "Soll er als gemeinnützig von den Steuern befreit werden, sprechen Sie vor der Gründung mit dem kantonalen Steueramt: Die Statuten brauchen zusätzliche Bestimmungen.",
      ),
    ],
    fee: t(
      "Nothing to found it; the register charges a fee",
      "Die Gründung kostet nichts; der Registereintrag ist gebührenpflichtig",
    ),
    time: t("One meeting", "Eine Versammlung"),
    next: t(
      "The board runs the association and keeps its accounts. Members decide at the general meeting, one vote each. Only the association's own money answers for its debts, unless the statutes say otherwise.",
      "Der Vorstand führt den Verein und seine Bücher. Die Mitglieder entscheiden an der Versammlung, mit je einer Stimme. Für Schulden haftet nur das Vereinsvermögen, wenn die Statuten nichts anderes sagen.",
    ),
    links: [
      link(
        "The canton's templates and the register",
        "Vorlagen des Kantons und Handelsregister",
        VEREIN,
      ),
    ],
    words:
      "association club society nonprofit non-profit NGO charity verein open found start gründen association loi",
    law: federal("210", "60", "61", "64", "69", "75a"),
    source: VEREIN,
  },
  {
    id: "asylum-work",
    topic: "work",
    title: t("A job with an N permit (asylum seekers)", "Arbeiten mit Ausweis N (Asylsuchende)"),
    office: "Amt für Wirtschaft des Kantons Zürich, Arbeitsbewilligungen",
    offices: ["arbeitsbewilligungen"],
    body: t(
      "Possible as an employee, with permission that the employer asks for. There is no right to it, and it ends if asylum is refused and the date for leaving has passed.",
      "Möglich als Angestellte*r, mit einer Bewilligung, die der Arbeitgeber beantragt. Einen Anspruch gibt es nicht, und sie erlischt, wenn das Asylgesuch abgelehnt ist und die Ausreisefrist abläuft.",
    ),
    who: t(
      "Asylum seekers who no longer live in a federal asylum centre. While you live in one, work is not allowed.",
      "Asylsuchende, die nicht mehr in einem Bundesasylzentrum wohnen. Solange Sie dort wohnen, ist Arbeit nicht erlaubt.",
    ),
    bring: [
      t(
        "The employment contract, dated and signed by both sides",
        "Den Arbeitsvertrag, datiert und von beiden Seiten unterschrieben",
      ),
      t(
        "Proof that nobody already admitted to the labour market was found: the advertisement, the notice to the job centre (RAV), the list of applicants",
        "Belege, dass niemand mit Zugang zum Arbeitsmarkt gefunden wurde: Inserat, Meldung beim RAV, Liste der Bewerbungen",
      ),
    ],
    steps: [
      t(
        "Find an employer. A trial of up to half a day needs no permission.",
        "Einen Arbeitgeber finden. Probearbeit bis zu einem halben Tag braucht keine Bewilligung.",
      ),
      t(
        "Agree a contract with the usual pay and hours for the place and the trade.",
        "Einen Vertrag mit orts- und branchenüblichem Lohn und Pensum abschliessen.",
      ),
      t(
        "The employer sends the application to the canton. You cannot send it yourself.",
        "Der Arbeitgeber reicht das Gesuch beim Kanton ein. Selbst können Sie das nicht.",
      ),
      t(
        "Start only when the permission is there. A new job needs a new one.",
        "Erst beginnen, wenn die Bewilligung da ist. Eine neue Stelle braucht eine neue.",
      ),
    ],
    next: t(
      "If you are given asylum or temporary admission, you may take any job, and the employer only reports it.",
      "Mit Asyl oder vorläufiger Aufnahme dürfen Sie jede Stelle annehmen; der Arbeitgeber meldet sie nur noch.",
    ),
    remedy: "authority",
    links: [
      link("Apply (for the employer)", "Gesuch stellen (Arbeitgeber)", WORK_PERMIT),
      link("The canton's rules", "Die Regeln des Kantons", ASYLUM_WORK),
    ],
    words:
      "work permit N status asylum seeker refugee job employment Ausweis Asyl Arbeitsbewilligung",
    law: [...federal("142.31", "43"), ...federal("142.201", "52", "64")],
    source: ASYLUM_WORK,
  },
];
