/** Having a say: voting, and asking an authority for something. Pages read on 2026-12-26. */
import { CANTON, link, t, type Process } from "./shape";

const VOTING =
  "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/politik-und-recht/abstimmen-waehlen";

export const CIVIC: readonly Process[] = [
  {
    id: "vote",
    topic: "everyday",
    title: t("Voting and elections", "Abstimmen und wählen"),
    office: "Personenmeldeamt der Stadt Zürich",
    offices: ["bevoelkerungsamt"],
    body: t(
      "Nobody has to register: the papers come by post, normally in the fourth week before the vote. You vote by post or in person. There is no online voting in the canton at present.",
      "Eine Anmeldung braucht es nicht: Die Unterlagen kommen per Post, normalerweise in der vierten Woche vor dem Urnengang. Sie stimmen brieflich oder persönlich an der Urne ab. E-Voting gibt es im Kanton zurzeit nicht.",
    ),
    who: t(
      "Swiss citizens aged 18 or over who live in the city. Foreigners cannot vote here, whatever their residence permit; a petition is open to everyone.",
      "Schweizerinnen und Schweizer ab 18 Jahren mit Wohnsitz in der Stadt. Wer keinen Schweizer Pass hat, kann mit keinem Ausweis abstimmen; eine Petition steht allen offen.",
    ),
    bring: [
      t("The signed voting card (Stimmrechtsausweis)", "Den unterschriebenen Stimmrechtsausweis"),
      t("The filled-in ballot papers", "Die ausgefüllten Stimm- oder Wahlzettel"),
    ],
    steps: [
      t(
        "Fill in the ballot papers by hand, put them in the small envelope and close it.",
        "Die Stimmzettel von Hand ausfüllen, ins Stimmzettelkuvert legen und dieses verschliessen.",
      ),
      t(
        "Sign the voting card and put it with the small envelope into the reply envelope.",
        "Den Stimmrechtsausweis unterschreiben und mit dem Stimmzettelkuvert ins Antwortkuvert legen.",
      ),
      t(
        "Post it by the Tuesday before the vote, or drop it in the letterbox of the Stadthaus (Stadthausquai 17) by 7 on Sunday morning.",
        "Spätestens am Dienstag vor dem Urnengang der Post übergeben, oder bis Sonntagmorgen um 7 Uhr in den Briefkasten des Stadthauses (Stadthausquai 17) werfen.",
      ),
      t(
        "Or vote in person: in your district on Sunday from 10 to 12, or in the Stadthaus on Friday 8 to 16.30, Saturday 7 to 17 and Sunday 7 to 12.",
        "Oder persönlich: im Wahlkreis am Sonntag von 10 bis 12 Uhr, im Stadthaus am Freitag 8 bis 16.30, Samstag 7 bis 17 und Sonntag 7 bis 12 Uhr.",
      ),
    ],
    next: t(
      "Papers missing, damaged or lost? Call the Personenmeldeamt, +41 44 412 15 15; you get a duplicate.",
      "Unterlagen nicht erhalten, beschädigt oder verloren? Personenmeldeamt anrufen, +41 44 412 15 15; Sie erhalten ein Duplikat.",
    ),
    fee: t("Free", "Kostenlos"),
    time: t("By post: by the Tuesday before", "Brieflich: bis Dienstag davor"),
    permits: [
      {
        permits: ["c", "b-eu", "b", "b-refugee", "l", "f", "s", "n"],
        verdict: "no",
        text: t(
          "Voting takes Swiss citizenship. You can hand in a petition, or sign one, with any permit.",
          "Abstimmen setzt das Schweizer Bürgerrecht voraus. Eine Petition einreichen oder unterschreiben können Sie mit jedem Ausweis.",
        ),
        links: [
          link("Who may vote", "Wer stimmberechtigt ist", `${VOTING}/politische-rechte.html`),
        ],
        instead: ["petition", "naturalisation"],
      },
    ],
    links: [
      link("How and where to vote", "Wie und wo abstimmen", `${VOTING}/wie-wo.html`),
      link("Dates", "Termine", `${VOTING}/termine-abstimmungen-wahlen.html`),
      link(
        "The canton's guide",
        "Anleitung des Kantons",
        `${CANTON}/politik-staat/wahlen-abstimmungen/so-stimme-ich-ab.html`,
      ),
    ],
    words:
      "vote voting election ballot referendum polling abstimmen Abstimmung wählen Wahl Stimmrecht Stimmzettel",
    source: `${VOTING}/politische-rechte.html`,
  },
  {
    id: "petition",
    topic: "everyday",
    title: t("Handing in a petition", "Eine Petition einreichen"),
    office: "Die zuständige Behörde",
    offices: ["stadtkanzlei"],
    body: t(
      "A written request, suggestion or complaint to an authority. It must be taken in and answered; the authority does not have to do what you ask.",
      "Eine schriftliche Bitte, Anregung oder Beschwerde an eine Behörde. Sie muss entgegengenommen und beantwortet werden; umsetzen muss die Behörde sie nicht.",
    ),
    who: t(
      "Everyone who can judge what they sign, also without the right to vote, whatever their nationality or permit.",
      "Jede urteilsfähige Person, auch ohne Stimm- und Wahlrecht, unabhängig von Staatsangehörigkeit und Ausweis.",
    ),
    steps: [
      t(
        "Write what you ask for and why. No form is prescribed, and one signature is enough.",
        "Aufschreiben, was Sie verlangen und warum. Eine Form ist nicht vorgeschrieben, eine Unterschrift genügt.",
      ),
      t(
        "Collect more signatures if you want to show support.",
        "Weitere Unterschriften sammeln, wenn Sie Unterstützung zeigen möchten.",
      ),
      t(
        "Send it to the authority that decides on the matter.",
        "Direkt bei der zuständigen Behörde einreichen.",
      ),
    ],
    next: t(
      "The authority replies within six months.",
      "Die Behörde gibt innert sechs Monaten eine Rückmeldung.",
    ),
    fee: t("Free", "Kostenlos"),
    time: t("Answer within six months", "Antwort innert sechs Monaten"),
    links: [
      link("Political rights in the city", "Politische Rechte", `${VOTING}/politische-rechte.html`),
    ],
    words: "petition request complaint suggestion signatures Petition Unterschriften Anliegen",
    source: `${VOTING}/politische-rechte.html`,
  },
];
