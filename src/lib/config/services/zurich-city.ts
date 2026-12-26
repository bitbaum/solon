/**
 * The City of Zürich: what its residents most often need from the authorities.
 * Every fact from the office's own page on stadt-zuerich.ch or zh.ch, read on
 * 2026-12-01 (each task's `source`). Places inside the city (Witikon, every
 * Kreis and quarter) show this list too.
 */
import type { PlaceTasks } from "./types";

const SZ = "https://www.stadt-zuerich.ch/de";

export const ZURICH_CITY: PlaceTasks = {
  path: "switzerland/zurich/bezirk-zurich/zurich",
  readOn: "2026-12-01",
  tasks: [
    {
      id: "move-within",
      title: { en: "Moving within the city", de: "Umzug innerhalb der Stadt melden" },
      office: "Personenmeldeamt der Stadt Zürich",
      body: {
        en: "Report the new address within 14 days of moving in. Online at the earliest 30 days before, with your reference or AHV number, the lease, and a card or TWINT; in person only by appointment and from the day you move in. You can get a provisional parking card at the same time.",
        de: "Den Wohnungswechsel innerhalb von 14 Tagen nach dem Einzug melden. Online frühestens 30 Tage vorher, mit Referenz- oder AHV-Nummer, Mietvertrag und Kreditkarte oder TWINT; vor Ort nur mit Termin und erst ab dem Einzugstag. Eine provisorische Parkkarte gibt es gleich dazu.",
      },
      fee: {
        en: "Free; foreign nationals CHF 30 (migration office); provisional parking card CHF 15 (45 days)",
        de: "Kostenlos; ausländische Staatsangehörige Fr. 30 (Migrationsamt); provisorische Parkkarte Fr. 15 (45 Tage)",
      },
      time: { en: "Within 14 days of moving in", de: "Innerhalb von 14 Tagen nach dem Einzug" },
      links: [
        {
          label: { en: "Report the move online", de: "Umzug online melden" },
          url: "https://www.stadt-zuerich.ch/appl/euzwww/eumzug/identifikation",
        },
        {
          label: { en: "Book an appointment", de: "Termin buchen" },
          url: "https://termin.eportier.ch/75e607ad-156d-4522-a55c-83833c6fe665/termin-pma",
        },
      ],
      source: `${SZ}/lebenslagen/einwohner-services/umziehen-melden/umzug.html`,
    },
    {
      id: "move-in",
      title: {
        en: "Moving to Zürich from elsewhere in Switzerland",
        de: "Zuzug aus einer anderen Schweizer Gemeinde",
      },
      office: "Personenmeldeamt der Stadt Zürich",
      body: {
        en: "Register within 14 days. Online through eUmzugCH when both communes take part and you are an adult moving your main residence; nationals of countries outside the EU and EFTA must come in person. Deregister at your old commune first.",
        de: "Innerhalb von 14 Tagen anmelden. Online über eUmzugCH, wenn beide Gemeinden teilnehmen und Sie als volljährige Person Ihren Hauptwohnsitz verlegen; Drittstaatsangehörige müssen persönlich vorsprechen. Zuerst bei der bisherigen Gemeinde abmelden.",
      },
      time: { en: "Within 14 days", de: "Innerhalb von 14 Tagen" },
      fee: { en: "CHF 40 per adult", de: "Fr. 40 pro erwachsene Person" },
      links: [{ label: { en: "eUmzugCH", de: "eUmzugCH" }, url: "https://www.eumzug.swiss" }],
      source: `${SZ}/lebenslagen/einwohner-services/umziehen-melden/zuzug-schweiz.html`,
    },
    {
      id: "move-from-abroad",
      title: { en: "Moving to Zürich from abroad", de: "Zuzug aus dem Ausland" },
      office: "Personenmeldeamt Zürich Süd",
      body: {
        en: "Register in person, by appointment, within 14 days, and only once you live in the city. Bring your passport or ID (a passport for non-EU/EFTA nationals), the lease, any permit assurance, and your work contract or proof of study. If no appointment is free within 14 days, book the next one and ask for an extension.",
        de: "Persönlich und mit Termin innerhalb von 14 Tagen anmelden, erst wenn Sie bereits in der Stadt wohnen. Mitbringen: Pass oder ID (Drittstaatsangehörige: Pass), Mietvertrag, allfällige Zusicherung der Aufenthaltsbewilligung, Arbeitsvertrag oder Studienbestätigung. Ist kein Termin innert 14 Tagen frei, den nächsten buchen und eine Fristverlängerung beantragen.",
      },
      fee: {
        en: "CHF 40 per adult; migration office fees by permit type",
        de: "Fr. 40 pro erwachsene Person; Migrationsgebühren je nach Bewilligung",
      },
      time: { en: "Within 14 days", de: "Innerhalb von 14 Tagen" },
      links: [
        {
          label: { en: "What to bring and how to book", de: "Unterlagen und Termin" },
          url: `${SZ}/lebenslagen/einwohner-services/umziehen-melden/zuzug.html`,
        },
      ],
      source: `${SZ}/lebenslagen/einwohner-services/umziehen-melden/zuzug.html`,
    },
    {
      id: "debt-extract",
      title: {
        en: "Debt-register extract (for renting a flat)",
        de: "Betreibungsregisterauszug bestellen",
      },
      office: "Betreibungsämter der Stadt Zürich",
      body: {
        en: "Shows whether someone was pursued for debt at an address in the last five years. Order it online (the form finds the right office of the city's twelve, and covers all your city addresses of the last five years), by post with a copy of your ID, or at the counter of the office for your Kreis.",
        de: "Zeigt, ob jemand an einer Adresse in den letzten fünf Jahren betrieben wurde. Online bestellen (das Formular findet das zuständige der zwölf städtischen Ämter und deckt alle Stadtzürcher Adressen der letzten fünf Jahre ab), per Post mit Ausweiskopie oder am Schalter des Amtes Ihres Kreises.",
      },
      fee: { en: "CHF 17 plus postage", de: "Fr. 17 plus Porto" },
      links: [
        {
          label: { en: "Order online", de: "Online bestellen" },
          url: "https://www.stadt-zuerich.ch/appl/basta/",
        },
      ],
      source: `${SZ}/lebenslagen/einwohner-services/betreibungen/betreibungsregisterauszug-bestellen.html`,
    },
    {
      id: "tax-return",
      title: { en: "Tax return, and more time for it", de: "Steuererklärung und Fristerstreckung" },
      office: "Steueramt der Stadt Zürich",
      body: {
        en: "One return covers the canton, the city and the federal tax. File online with ZHprivateTax, with third-party software or on paper. An extension must be asked for before the deadline (online with the code on your return, or in writing); a further one can run to 30 November.",
        de: "Eine Erklärung für Staats-, Gemeinde- und direkte Bundessteuer. Online mit ZHprivateTax, mit Software von Drittanbietern oder auf Papier. Eine Fristerstreckung vor Ablauf der Frist beantragen (online mit dem Code auf der Steuererklärung oder schriftlich); eine weitere ist bis 30. November möglich.",
      },
      time: { en: "Due 31 March of the following year", de: "Fällig am 31. März des Folgejahres" },
      links: [
        {
          label: { en: "File online (ZHprivateTax)", de: "Online einreichen (ZHprivateTax)" },
          url: "https://zhp.services.zh.ch/app/ZHprivateTax/",
        },
        {
          label: { en: "Ask for more time", de: "Fristerstreckung beantragen" },
          url: `${SZ}/lebenslagen/steuern/natuerliche-personen/fristerstreckung.html`,
        },
      ],
      source: `${SZ}/lebenslagen/steuern/natuerliche-personen/steuererklaerung.html`,
    },
    {
      id: "parking-card",
      title: { en: "Residents' parking card", de: "Anwohnerparkkarte" },
      office: "Bewilligungsstelle der Stadt Zürich",
      body: {
        en: "Lets a light vehicle park without limit in the blue zone of your postcode area. Holders of Zürich plates order it online, by phone or in writing; others apply in writing. It does not guarantee a space.",
        de: "Erlaubt, leichte Motorwagen unbeschränkt in der Blauen Zone des eigenen Postleitzahlkreises abzustellen. Mit Zürcher Nummernschild online, telefonisch oder schriftlich bestellen, sonst schriftlich. Kein Anspruch auf einen Parkplatz.",
      },
      fee: { en: "CHF 300 a year", de: "Fr. 300 pro Jahr" },
      links: [
        {
          label: { en: "Order the card", de: "Parkkarte bestellen" },
          url: `${SZ}/mobilitaet/parkieren/parkbewilligungen/anwohnerparkkarte.html`,
        },
      ],
      source: `${SZ}/mobilitaet/parkieren/parkbewilligungen/anwohnerparkkarte.html`,
    },
    {
      id: "waste",
      title: { en: "Household waste: the Züri-Sack", de: "Kehricht: der Züri-Sack" },
      office: "Entsorgung + Recycling Zürich (ERZ)",
      body: {
        en: "Waste goes out in the official blue Züri-Sack, sold by most shops. Its price includes the city's waste fee; the shops set the rest of the price.",
        de: "Kehricht kommt in den offiziellen blauen Züri-Sack, erhältlich bei den meisten Detailhändlern. Im Preis steckt die städtische Abfallgebühr; den übrigen Preis legen die Verkaufsstellen fest.",
      },
      fee: {
        en: "City fee CHF 0.63 per 17-litre bag, CHF 1.30 per 35-litre bag (excl. VAT)",
        de: "Gebühr Fr. 0.63 pro 17-Liter-Sack, Fr. 1.30 pro 35-Liter-Sack (exkl. MwSt.)",
      },
      links: [
        {
          label: { en: "Züri-Sack", de: "Züri-Sack" },
          url: `${SZ}/umwelt-und-energie/entsorgung/zueri-sack.html`,
        },
      ],
      source: `${SZ}/umwelt-und-energie/entsorgung/zueri-sack.html`,
    },
    {
      id: "passport",
      title: { en: "Passport or identity card", de: "Pass oder Identitätskarte" },
      office: "Passbüro des Kantons Zürich",
      body: {
        en: "Swiss citizens apply online at schweizerpass.ch and are then seen at the passport office, Sihlquai 253. It takes about ten working days, then comes by registered mail. Pay by card, TWINT or cash.",
        de: "Schweizer Bürger*innen beantragen online auf schweizerpass.ch und erscheinen danach im Passbüro, Sihlquai 253. Rund zehn Arbeitstage, Zustellung eingeschrieben. Bezahlung mit Karte, TWINT oder bar.",
      },
      fee: {
        en: "Adults: passport CHF 145, ID CHF 70, both CHF 158 (10 years)",
        de: "Erwachsene: Pass Fr. 145, ID Fr. 70, beides Fr. 158 (10 Jahre)",
      },
      time: { en: "About ten working days", de: "Rund zehn Arbeitstage" },
      links: [
        {
          label: { en: "Apply (schweizerpass.ch)", de: "Beantragen (schweizerpass.ch)" },
          url: "https://www.schweizerpass.ch",
        },
      ],
      source: "https://www.zh.ch/de/mobilitaet/pass-identitaetskarte.html",
    },
  ],
};
