/** Help after violence, the same number in the whole country since 1 May. */
import { link, t, type Process } from "../process";

const HELP = "https://www.opferhilfe-schweiz.ch/de/";

export const VIOLENCE: Process = {
  id: "ch-violence",
  topic: "everyday",
  title: t(
    "Help after violence",
    "Hilfe nach Gewalt",
    "Aide après des violences",
    "Aiuto dopo una violenza",
  ),
  office: "Opferhilfe Schweiz",
  offices: [],
  body: t(
    "Call 142 from anywhere in Switzerland. In danger now: police, 117. The advice is free, confidential and anonymous.",
    "Rufen Sie 142 an, in der ganzen Schweiz. Bei akuter Gefahr: Polizei, 117. Die Beratung ist kostenlos, vertraulich und anonym.",
    "Appelez le 142, partout en Suisse. En danger immédiat : police, 117. Le conseil est gratuit, confidentiel et anonyme.",
    "Chiami il 142, in tutta la Svizzera. In pericolo immediato: polizia, 117. La consulenza è gratuita, confidenziale e anonima.",
  ),
  who: t(
    "Anyone hurt in body, mind or sexually by a crime in Switzerland, and the people close to them.",
    "Alle, die in der Schweiz durch eine Straftat körperlich, psychisch oder sexuell verletzt wurden, und ihnen nahestehende Personen.",
    "Toute personne blessée physiquement, psychiquement ou sexuellement par une infraction en Suisse, et ses proches.",
    "Chiunque sia stato ferito nel corpo, nella psiche o sessualmente da un reato in Svizzera, e le persone vicine.",
  ),
  steps: [
    t(
      "In danger now, call the police, 117. 142 is not an emergency number.",
      "Bei akuter Gefahr die Polizei rufen, 117. Die 142 ist keine Notrufnummer.",
      "En danger immédiat, appelez la police, 117. Le 142 n’est pas un numéro d’urgence.",
      "In pericolo immediato chiami la polizia, 117. Il 142 non è un numero d’emergenza.",
    ),
    t(
      "Call 142 and say what happened.",
      "142 anrufen und sagen, was passiert ist.",
      "Appelez le 142 et dites ce qui s’est passé.",
      "Chiami il 142 e racconti che cosa è successo.",
    ),
    t(
      "They explain your rights, help find a safe place for you and your children, and tell you what costs can be covered.",
      "Sie erklären Ihre Rechte, helfen einen geschützten Ort für Sie und Ihre Kinder zu finden und sagen, welche Kosten übernommen werden können.",
      "On vous explique vos droits, on vous aide à trouver un lieu sûr pour vous et vos enfants, et on vous dit quels frais peuvent être pris en charge.",
      "Le spiegano i Suoi diritti, aiutano a trovare un luogo sicuro per Lei e i Suoi figli e dicono quali costi possono essere coperti.",
    ),
  ],
  fee: t("Free", "Kostenlos", "Gratuit", "Gratuito"),
  links: [
    link(
      "Find help in your canton",
      "Hilfe in Ihrem Kanton finden",
      HELP,
      "Trouver de l’aide dans votre canton",
      "Trovare aiuto nel proprio Cantone",
    ),
  ],
  words:
    "violence victim abuse assault domestic violence hits me beats me threatens me häusliche Gewalt Opfer schlägt mich bedroht victime violences conjugale vittima violenza domestica",
  source: HELP,
  readOn: "2026-12-26",
};
