/**
 * The eight tasks a place's page shows (../../zurich-city.ts) with what the
 * full card adds: the office in the directory, the steps and the words people
 * use. The facts of each are read from the same page as the task.
 */
import { ZURICH_CITY } from "../../zurich-city";
import { t, type Process } from "./shape";

const MORE: Record<
  string,
  Omit<Process, keyof (typeof ZURICH_CITY.tasks)[number]> & Partial<Process>
> = {
  "move-within": {
    topic: "home",
    offices: ["bevoelkerungsamt"],
    bring: [
      t("Your reference or AHV number", "Referenz- oder AHV-Nummer"),
      t("The new lease", "Den neuen Mietvertrag"),
      t("A card or TWINT", "Kreditkarte oder TWINT"),
    ],
    steps: [
      t(
        "Report the move online from 30 days before, or in person from the day you move in, with an appointment.",
        "Den Umzug online ab 30 Tagen vorher melden, oder vor Ort mit Termin ab dem Einzugstag.",
      ),
      t(
        "Order a provisional parking card at the same time if you have a car.",
        "Mit Auto gleich eine provisorische Parkkarte bestellen.",
      ),
    ],
    services: ["42"],
    words: "moving house relocate new address Umzug umziehen Adressänderung",
  },
  "move-in": {
    topic: "home",
    offices: ["bevoelkerungsamt"],
    bring: [
      t("Passport or identity card", "Pass oder Identitätskarte"),
      t("The lease", "Den Mietvertrag"),
      t("Health insurance card of everyone who moves", "Krankenkassenkarte aller, die umziehen"),
      t("Foreign nationals: foreigner's permit", "Ausländische Staatsangehörige: Ausländerausweis"),
    ],
    steps: [
      t("Deregister at your old commune.", "Bei der bisherigen Gemeinde abmelden."),
      t(
        "Register within 14 days, online through eUmzugCH or at the Personenmeldeamt.",
        "Innert 14 Tagen anmelden, über eUmzugCH oder beim Personenmeldeamt.",
      ),
      t(
        "No appointment free within 14 days? Book the next one and ask for more time with the contact form.",
        "Kein Termin innert 14 Tagen frei? Den nächsten buchen und mit dem Kontaktformular eine Fristverlängerung beantragen.",
      ),
    ],
    services: ["42"],
    words: "moving house relocate register arrive Umzug anmelden Zuzug",
  },
  "move-from-abroad": {
    topic: "home",
    offices: ["bevoelkerungsamt", "migrationsamt"],
    bring: [
      t(
        "Passport, or identity card for EU and EFTA citizens",
        "Pass, für EU/EFTA-Angehörige auch Identitätskarte",
      ),
      t("The lease", "Den Mietvertrag"),
      t("Work contract or proof of study", "Arbeitsvertrag oder Studienbestätigung"),
      t("Any assurance of a permit", "Eine allfällige Zusicherung der Bewilligung"),
    ],
    steps: [
      t(
        "Book the appointment as soon as you have an address.",
        "Den Termin buchen, sobald Sie eine Adresse haben.",
      ),
      t(
        "Come in person within 14 days of moving in.",
        "Innert 14 Tagen nach dem Einzug persönlich vorsprechen.",
      ),
      t(
        "Give your photo and signature at the Migrationsamt on the date you receive.",
        "Am erhaltenen Termin beim Migrationsamt Bild und Unterschrift erfassen lassen.",
      ),
    ],
    remedy: "authority",
    words: "moving to switzerland arrive immigrate expat register Zuzug Ausland anmelden Umzug",
  },
  "debt-extract": {
    topic: "home",
    offices: Array.from(
      { length: 12 },
      (_, i) => `stadtammann-und-betreibungsamt-zuerich-kreis-${i + 1}`,
    ),
    steps: [
      t(
        "Order online; the form finds the right office.",
        "Online bestellen; das Formular findet das zuständige Amt.",
      ),
      t(
        "Lived elsewhere in the last five years? Order one there too.",
        "In den letzten fünf Jahren anderswo gewohnt? Auch dort einen bestellen.",
      ),
    ],
    services: ["107"],
    words:
      "proof no debts renting flat application landlord credit check Wohnung Bewerbung Betreibungsauszug",
  },
  "tax-return": {
    topic: "money",
    offices: ["steueramt-finanzdepartement", "steueramt-finanzdirektion"],
    steps: [
      t(
        "Not ready by 31 March? Ask for more time before that day.",
        "Nicht fertig bis 31. März? Vorher eine Fristerstreckung beantragen.",
      ),
      t(
        "Fill in ZHprivateTax and send it online, or by post.",
        "ZHprivateTax ausfüllen und online oder per Post einreichen.",
      ),
      t(
        "Compare the assessment with your return when it comes.",
        "Den Einschätzungsentscheid mit Ihrer Erklärung vergleichen, wenn er kommt.",
      ),
    ],
    remedy: "tax",
    services: ["84"],
    words: "taxes tax declaration extension deadline Steuern",
  },
  "parking-card": {
    topic: "everyday",
    offices: ["dienstabteilung-verkehr"],
    steps: [
      t("Order with your plate number.", "Mit dem Kontrollschild bestellen."),
      t("Renew it each year, and after a move.", "Jährlich und nach einem Umzug erneuern."),
    ],
    services: ["12"],
    words: "parking permit car blue zone parkieren Parkbewilligung Blaue Zone",
  },
  waste: {
    topic: "everyday",
    offices: ["entsorgung-recycling-zuerich"],
    steps: [
      t("Buy the bags at a shop.", "Die Säcke im Laden kaufen."),
      t(
        "Look up your collection days in the disposal calendar.",
        "Die Abholtage im Entsorgungskalender nachsehen.",
      ),
    ],
    services: ["10", "115"],
    words: "rubbish garbage trash bin bags recycling Abfall Müll",
  },
  passport: {
    topic: "everyday",
    offices: ["passbuero"],
    steps: [
      t(
        "Lost or stolen? First report it at a police station in Switzerland. Take the loss report they give you to the passport office.",
        "Verloren oder gestohlen? Zuerst auf einer Polizeistelle in der Schweiz melden. Die Verlustanzeige von dort im Passbüro vorweisen.",
      ),
      t("Apply online.", "Online beantragen."),
      t(
        "Go to the passport office with your old document; photo and fingerprints are taken there.",
        "Mit dem alten Ausweis ins Passbüro gehen; Foto und Fingerabdrücke entstehen dort.",
      ),
    ],
    answerDays: 14,
    words: "passport lost stolen id card travel document Reisepass ID Ausweis",
  },
};

export const CITY: readonly Process[] = ZURICH_CITY.tasks.flatMap((task) => {
  const more = MORE[task.id];
  return more ? [{ ...task, ...more } as Process] : [];
});
