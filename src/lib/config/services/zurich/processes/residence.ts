/** Permits, family from abroad, becoming Swiss, proof of residence. Pages read on 2026-12-25. */
import { CANTON, federal, link, RESIDENTS, t, type Process } from "./shape";

const STAY = `${CANTON}/migration-integration/aufenthalt`;
const SWISS = `${CANTON}/migration-integration/einbuergerung/ordentliche-einbuergerung`;

export const RESIDENCE: readonly Process[] = [
  {
    id: "residence-permit",
    topic: "residence",
    title: t(
      "Residence permit: first one or renewal",
      "Aufenthaltsbewilligung beantragen oder verlängern",
    ),
    office: "Migrationsamt des Kantons Zürich",
    offices: ["migrationsamt", "bevoelkerungsamt"],
    body: t(
      "You hand in the request in person at your commune's residents' office (in the city: Personenmeldeamt), which passes it to the Migrationsamt. The Migrationsamt then takes your photo and signature and sends the card by post.",
      "Das Gesuch geben Sie persönlich bei der Einwohnerkontrolle Ihrer Gemeinde ab (in der Stadt: Personenmeldeamt), die es ans Migrationsamt weiterleitet. Dieses erfasst Bild und Unterschrift und schickt den Ausweis per Post.",
    ),
    who: t(
      "Foreign nationals staying longer than three months. EU and EFTA citizens may move here at any time; everyone else needs approval before coming to work.",
      "Ausländische Staatsangehörige, die länger als drei Monate bleiben. EU/EFTA-Angehörige können jederzeit zuziehen; alle anderen brauchen vor der Arbeit eine Zusage.",
    ),
    bring: [
      t(
        "Passport, or identity card for EU and EFTA citizens",
        "Pass, für EU/EFTA-Angehörige auch Identitätskarte",
      ),
      t(
        "Proof of why you are staying: work contract, study place, family",
        "Nachweis des Aufenthaltszwecks: Arbeitsvertrag, Studienplatz, Familie",
      ),
    ],
    steps: [
      t(
        "Citizens of other countries who come to work: the employer first asks the canton's Amt für Wirtschaft for the work permit, online through EasyGov.",
        "Drittstaatsangehörige, die hier arbeiten wollen: Der Arbeitgeber beantragt zuerst beim Amt für Wirtschaft die Arbeitsbewilligung, online über EasyGov.",
      ),
      t(
        "Go to that office in person with your papers and pay the fee there.",
        "Persönlich mit den Unterlagen dort vorsprechen und die Gebühr bezahlen.",
      ),
      t(
        "Go to the Migrationsamt, Berninastrasse 45, on the date you are given. Children come with a parent. You can move the date online with the code in your invitation.",
        "Am erhaltenen Termin ins Migrationsamt, Berninastrasse 45. Kinder kommen mit einem Elternteil. Mit dem Code auf der Einladung lässt sich der Termin online verschieben.",
      ),
    ],
    fee: t(
      "By the canton's fee schedule, depending on the permit",
      "Gemäss kantonaler Gebührenverordnung, je nach Bewilligung",
    ),
    remedy: "authority",
    links: [
      link(
        "How to apply",
        "So beantragen Sie",
        `${STAY}/aufenthalt-fuer-euefta-staatsangehoerige/auslaenderausweis-beantragen.html`,
      ),
      link(
        "EU and EFTA citizens",
        "EU/EFTA-Staatsangehörige",
        `${STAY}/aufenthalt-fuer-euefta-staatsangehoerige.html`,
      ),
      link(
        "Citizens of other countries who work",
        "Drittstaatsangehörige mit Erwerbstätigkeit",
        `${STAY}/aufenthalt-mit-erwerbstaetigkeit-fuer-drittstaatsangehoerige.html`,
      ),
    ],
    words:
      "extend visa residence permit B permit L permit foreigner work permit renew Ausländerausweis B-Bewilligung verlängern",
    law: federal("142.20", "10", "33"),
    source: `${STAY}/aufenthalt-fuer-euefta-staatsangehoerige/auslaenderausweis-beantragen.html`,
  },
  {
    id: "family-reunion",
    topic: "residence",
    title: t("Bringing your family to Zürich", "Familiennachzug"),
    office: "Migrationsamt des Kantons Zürich",
    offices: ["migrationsamt"],
    body: t(
      "Husband, wife or registered partner and children under 18 may join you if you ask in time and there is a suitable home for all.",
      "Ehegatten, eingetragene Partner*innen und Kinder unter 18 dürfen nachkommen, wenn Sie das Gesuch rechtzeitig stellen und eine angemessene Wohnung da ist.",
    ),
    who: t(
      "Swiss citizens, EU and EFTA citizens, and holders of a B or C permit. If you hold a B or C permit and come from a country outside the EU and EFTA, you may not depend on social assistance or annual supplementary benefits, and your spouse needs German at level A1 or a place on a course.",
      "Schweizer*innen, EU/EFTA-Angehörige und Personen mit B- oder C-Bewilligung. Bei B oder C aus Drittstaaten: keine Sozialhilfe, keine jährlichen Ergänzungsleistungen, und die Ehegattin oder der Ehegatte braucht Deutsch A1 oder eine Kursanmeldung.",
    ),
    steps: [
      t(
        "Watch the period: five years for a spouse and for children under 12, only 12 months for children over 12. It runs from the marriage or birth.",
        "Frist beachten: fünf Jahre für Ehegatten und Kinder unter 12, nur 12 Monate für Kinder über 12. Sie beginnt mit Heirat oder Geburt.",
      ),
      t(
        "Gather proof of the family tie, the home and your income.",
        "Nachweise zu Familie, Wohnung und Einkommen zusammenstellen.",
      ),
      t(
        "Send the request. Relatives who need a visa must have the approval before they travel.",
        "Das Gesuch einreichen. Visumspflichtige Angehörige brauchen die Bewilligung vor der Einreise.",
      ),
    ],
    time: t(
      "Within five years, 12 months for children over 12",
      "Innert fünf Jahren, für Kinder über 12 innert 12 Monaten",
    ),
    remedy: "authority",
    links: [
      link(
        "Conditions and request",
        "Voraussetzungen und Gesuch",
        `${STAY}/familiennachzug-von-drittstaatsangehoerigen.html`,
      ),
    ],
    words:
      "family reunification spouse wife husband children mother father parents live with me visa Ehefrau Ehemann nachziehen",
    law: federal("142.20", "42", "43", "44", "47"),
    source: `${STAY}/familiennachzug-von-drittstaatsangehoerigen.html`,
  },
  {
    id: "settlement-permit",
    topic: "residence",
    title: t("Settlement permit (C)", "Niederlassungsbewilligung (C)"),
    office: "Migrationsamt des Kantons Zürich",
    offices: ["migrationsamt"],
    body: t(
      "After ten years in Switzerland you can ask for the C permit, which has no conditions attached. Some people can after five.",
      "Nach zehn Jahren in der Schweiz können Sie die C-Bewilligung beantragen, die an keine Bedingungen geknüpft ist. Manche schon nach fünf.",
    ),
    who: t(
      "Ten years here without a break, the last five always with a residence permit, and well integrated. Five years for spouses of Swiss citizens and C-permit holders, and for citizens of countries with an agreement, among them Germany, Austria, France, Italy, Spain and Portugal.",
      "Zehn Jahre ohne Unterbruch hier, die letzten fünf immer mit Aufenthaltsbewilligung, und gut integriert. Fünf Jahre für Ehegatten von Schweizer*innen und Personen mit C-Bewilligung sowie für Staatsangehörige von Ländern mit Vereinbarung, darunter Deutschland, Österreich, Frankreich, Italien, Spanien und Portugal.",
    ),
    steps: [
      t(
        "Check which rule fits you: time here for training or an internship usually does not count.",
        "Prüfen, welche Regel für Sie gilt: Aufenthalte für Ausbildung oder Praktikum zählen in der Regel nicht.",
      ),
      t(
        "Send the request with the proof of integration.",
        "Das Gesuch mit den Nachweisen zur Integration einreichen.",
      ),
    ],
    remedy: "authority",
    links: [
      link(
        "Conditions and request",
        "Voraussetzungen und Gesuch",
        `${CANTON}/migration-integration/niederlassungsbewilligung.html`,
      ),
    ],
    words: "C permit cpermit permanent residence settlement C-Bewilligung",
    law: federal("142.20", "34"),
    source: `${CANTON}/migration-integration/niederlassungsbewilligung.html`,
  },
  {
    id: "naturalisation",
    topic: "residence",
    title: t("Becoming Swiss", "Einbürgerung"),
    office: "Gemeindeamt des Kantons Zürich; Stadtkanzlei, Einbürgerungen",
    offices: ["einbuergerungen", "stadtkanzlei"],
    body: t(
      "You apply online to the canton; then the city, the canton and the Confederation each check. It takes about two years. Husbands and wives of Swiss citizens often have a simpler route.",
      "Sie reichen das Gesuch online beim Kanton ein; danach prüfen Stadt, Kanton und Bund. Es dauert ungefähr zwei Jahre. Für Ehegatten von Schweizer*innen gibt es oft einen einfacheren Weg.",
    ),
    who: t(
      "With a C permit, ten years in Switzerland (three of the last five) and two in the city. Years between the ages of 8 and 18 count double; years with an F permit count half. No unpaid debt entries in five years and no social assistance in three, with exceptions.",
      "Mit C-Bewilligung, zehn Jahren in der Schweiz (drei davon in den letzten fünf) und zwei in der Stadt. Jahre zwischen dem 8. und 18. Geburtstag zählen doppelt, mit F-Bewilligung halb. Keine offenen Betreibungen in fünf und keine Sozialhilfe in drei Jahren, mit Ausnahmen.",
    ),
    bring: [
      t(
        "Extract from the civil register, no older than six months",
        "Auszug aus dem Zivilstandsregister, höchstens sechs Monate alt",
      ),
      t(
        "Proof of what you do now: employer's confirmation, school report, tax return",
        "Nachweis der aktuellen Tätigkeit: Arbeitgeberbestätigung, Schulzeugnis, Steuererklärung",
      ),
      t(
        "The signed form; children from 12 fill in their own declaration",
        "Das unterschriebene Formular; Kinder ab 12 füllen eine eigene Selbstdeklaration aus",
      ),
    ],
    steps: [
      t("Take the canton's self-check.", "Den Self-Check des Kantons machen."),
      t(
        "Order the civil register extract; if you are not in the register yet, have the Zivilstandsamt enter you first.",
        "Den Auszug bestellen; sind Sie noch nicht im Zivilstandsregister, zuerst beim Zivilstandsamt eintragen lassen.",
      ),
      t("Send everything online to the Gemeindeamt.", "Alles online beim Gemeindeamt einreichen."),
      t(
        "The city checks your German, basic knowledge and integration, and may invite you to a talk.",
        "Die Stadt prüft Deutsch, Grundkenntnisse und Integration und lädt vielleicht zum Gespräch ein.",
      ),
    ],
    fee: t(
      "From 25: canton CHF 500, Confederation CHF 100 (couples 150), plus the city's fee. Under 25 half or less; under 20 free at city and canton",
      "Ab 25: Kanton Fr. 500, Bund Fr. 100 (Ehepaar 150), dazu die Gebühr der Stadt. Unter 25 die Hälfte oder weniger; unter 20 bei Stadt und Kanton kostenlos",
    ),
    time: t("About two years", "Ungefähr zwei Jahre"),
    answerDays: 730,
    next: t(
      "You are told each time a step is finished. Report a move; within the city the request goes on.",
      "Sie werden informiert, wenn ein Schritt abgeschlossen ist. Melden Sie einen Umzug; innerhalb der Stadt läuft das Gesuch weiter.",
    ),
    remedy: "authority",
    links: [
      link("Apply, with self-check", "Gesuch einreichen, mit Self-Check", `${SWISS}.html`),
      link(
        "The documents, one by one",
        "Die Unterlagen im Einzelnen",
        `${SWISS}/einbuergerungsgesuch-einreichen.html`,
      ),
      link(
        "The simpler route (facilitated)",
        "Erleichterte Einbürgerung",
        `${RESIDENTS}/einbuergerung/erleichterte-einbuergerung.html`,
      ),
    ],
    words: "citizenship naturalization swiss passport Schweizer werden Bürgerrecht",
    law: federal("141.0", "9", "11", "12", "21"),
    source: `${RESIDENTS}/einbuergerung/ordentliche-einbuergerung.html`,
  },
  {
    id: "residence-confirmation",
    topic: "residence",
    title: t("Proof that you live in Zürich", "Wohnsitzbestätigung"),
    office: "Personenmeldeamt der Stadt Zürich",
    offices: ["bevoelkerungsamt"],
    body: t(
      "Ordered online in German, English, French or Italian, for yourself, your spouse or, with a power of attorney, someone else.",
      "Online bestellen auf Deutsch, Englisch, Französisch oder Italienisch, für sich, die Ehepartnerin oder den Ehepartner oder mit Vollmacht für andere.",
    ),
    steps: [
      t("Order it online.", "Online bestellen."),
      t(
        "If that does not work, go to the Personenmeldeamt Süd, Stadthausquai 17, without an appointment. The SBB form for GA family cards is handed in there too.",
        "Geht das nicht, ohne Termin ins Personenmeldeamt Süd, Stadthausquai 17. Dort auch das SBB-Formular für GA-Plus abgeben.",
      ),
    ],
    fee: t(
      "German CHF 20, other languages CHF 30; children free",
      "Deutsch Fr. 20, andere Sprachen Fr. 30; Kinder gebührenfrei",
    ),
    links: [
      link(
        "Order",
        "Bestellen",
        `${RESIDENTS}/dokumente-und-bestaetigungen/wohnsitzbestaetigung.html`,
      ),
    ],
    services: ["92", "94"],
    words: "certificate of residence proof of address Meldebestätigung Wohnsitz",
    source: `${RESIDENTS}/dokumente-und-bestaetigungen/wohnsitzbestaetigung.html`,
  },
];
