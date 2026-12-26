/**
 * Standing up for yourself: rent, notice, defects, wages, debt. Pages read on
 * 2026-12-25; the rules are those of the articles each names.
 */
import { federal, link, RESIDENTS, t, TENANCY, type Process } from "./shape";

const BOARD = "Schlichtungsbehörde in Miet- und Pachtsachen Zürich";
const BOARD_SLUG = "schlichtungsbehoerde-in-miet-und-pachtsachen-zuerich";
const JUSTICES = ["1-und-2", "3-und-9", "4-und-5", "6-und-10", "7-und-8", "11-und-12"].map(
  (k) => `friedensrichteramt-kreise-${k}`,
);
const CONCILIATION = `${RESIDENTS}/rechtspflege/schlichtungsverfahren`;
const FREE = t("Free before the tenancy board", "Vor der Schlichtungsbehörde kostenlos");
const BOARD_NEXT = t(
  "The board invites both sides to a hearing and looks for an agreement. Come in person; you may bring someone.",
  "Die Schlichtungsbehörde lädt beide Seiten zur Verhandlung ein und sucht eine Einigung. Kommen Sie persönlich; Sie dürfen jemanden mitbringen.",
);

export const DISPUTES: readonly Process[] = [
  {
    id: "rent-increase",
    topic: "disputes",
    title: t("Contesting a rent increase", "Mietzinserhöhung anfechten"),
    office: BOARD,
    offices: [BOARD_SLUG],
    body: t(
      "You have 30 days from receiving the notice to contest it, free of charge. Until it is settled the old rent goes on.",
      "Sie haben nach Erhalt der Mitteilung 30 Tage Zeit, sie kostenlos anzufechten. Bis zur Klärung gilt der bisherige Mietzins.",
    ),
    who: t(
      "Tenants of homes and business premises in the city. An increase is only valid on the canton's official form, with reasons, and at least ten days before the notice period begins.",
      "Mieter*innen von Wohn- und Geschäftsräumen in der Stadt. Eine Erhöhung ist nur gültig auf dem amtlichen Formular, mit Begründung und mindestens zehn Tage vor Beginn der Kündigungsfrist.",
    ),
    bring: [
      t(
        "The notice of the increase and its envelope (for the date)",
        "Die Mitteilung der Erhöhung und der Umschlag (wegen des Datums)",
      ),
      t("The lease and earlier rent notices", "Mietvertrag und frühere Mietzinsmitteilungen"),
    ],
    steps: [
      t(
        "Write down the day you received the notice: 30 days run from then.",
        "Den Tag notieren, an dem Sie die Mitteilung erhalten haben: Ab dann laufen 30 Tage.",
      ),
      t(
        "Fill in the court's form online, print and sign it.",
        "Das Formular des Gerichts online ausfüllen, ausdrucken und unterschreiben.",
      ),
      t(
        "Send it by registered post to the tenancy board, Postfach, 8036 Zürich, before the 30 days are up.",
        "Vor Ablauf der 30 Tage eingeschrieben an die Schlichtungsbehörde, Postfach, 8036 Zürich schicken.",
      ),
      t("Go on paying the old rent.", "Den bisherigen Mietzins weiterzahlen."),
    ],
    fee: FREE,
    time: t("Within 30 days of receiving the notice", "Innert 30 Tagen nach Erhalt"),
    next: BOARD_NEXT,
    remedy: "tenancy",
    links: [
      link(
        "Form: contest the rent",
        "Formular Mietzinsanfechtung",
        `${TENANCY}/mietzinsanfechtung`,
      ),
    ],
    words:
      "landlord raised rent increase rent higher tenant Miete erhöht Vermieter teurer Mietzins",
    law: federal("220", "269d", "270b", "270e"),
    source: `${TENANCY}`,
  },
  {
    id: "rent-notice",
    topic: "disputes",
    title: t("Your landlord gives you notice", "Wohnung gekündigt: Kündigung anfechten"),
    office: BOARD,
    offices: [BOARD_SLUG],
    body: t(
      "You can contest notice given in bad faith, and ask for more time if moving out would be a hardship. Both within 30 days of receiving it.",
      "Sie können eine missbräuchliche Kündigung anfechten und eine Erstreckung verlangen, wenn der Auszug eine Härte wäre. Beides innert 30 Tagen nach Erhalt.",
    ),
    who: t(
      "Tenants of homes and business premises. Notice from the landlord is void unless it comes on the official form, and for a family home it must be sent to each spouse separately.",
      "Mieter*innen von Wohn- und Geschäftsräumen. Die Kündigung ist nichtig, wenn sie nicht auf dem amtlichen Formular kommt; bei der Familienwohnung muss sie beiden Ehegatten getrennt zugestellt werden.",
    ),
    bring: [
      t("The notice, its envelope and the lease", "Kündigung, Umschlag und Mietvertrag"),
      t(
        "Proof of your search for a new home, if you ask for more time",
        "Nachweise Ihrer Wohnungssuche, wenn Sie eine Erstreckung verlangen",
      ),
    ],
    steps: [
      t(
        "Write down the day you received it, and ask for the reasons in writing.",
        "Den Tag des Erhalts notieren und schriftlich eine Begründung verlangen.",
      ),
      t(
        "Fill in the court's form, print and sign it.",
        "Das Formular des Gerichts ausfüllen, ausdrucken und unterschreiben.",
      ),
      t(
        "Send it by registered post to the tenancy board within 30 days.",
        "Innert 30 Tagen eingeschrieben an die Schlichtungsbehörde schicken.",
      ),
      t(
        "Start looking for a new home and keep the replies.",
        "Eine neue Wohnung suchen und die Antworten aufbewahren.",
      ),
    ],
    fee: FREE,
    time: t("Within 30 days of receiving it", "Innert 30 Tagen nach Erhalt"),
    next: BOARD_NEXT,
    remedy: "tenancy",
    links: [
      link("Form: contest the notice", "Formular Kündigungsschutz", `${TENANCY}/kuendigungsschutz`),
      link(
        "Letter: ask for the reasons",
        "Musterbrief: Begründung verlangen",
        `${TENANCY}/begruendung-kuendigung`,
      ),
    ],
    words:
      "eviction evicted kicked landlord terminated lease notice kick out flat apartment Vermieter kündigt Wohnungskündigung Rauswurf chündigung gekündigt",
    law: federal("220", "266l", "266n", "271", "272", "273"),
    source: `${TENANCY}`,
  },
  {
    id: "home-defects",
    topic: "disputes",
    title: t("Something broken at home and the landlord does nothing", "Mängel in der Wohnung"),
    office: BOARD,
    offices: [BOARD_SLUG, "umwelt-und-gesundheitsschutz"],
    body: t(
      "Mould, no heating, noise from works: you may ask for repair and a lower rent. If the landlord does nothing, you can pay the rent into a deposit account instead.",
      "Schimmel, keine Heizung, Baulärm: Sie können Reparatur und weniger Miete verlangen. Tut die Vermieterschaft nichts, können Sie den Mietzins hinterlegen.",
    ),
    who: t(
      "Tenants who did not cause the defect. Small upkeep is the tenant's own.",
      "Mieter*innen, die den Mangel nicht verursacht haben. Kleiner Unterhalt ist Sache der Mieter*innen.",
    ),
    bring: [
      t(
        "Photos with dates, and your letters to the landlord",
        "Fotos mit Datum und Ihre Schreiben an die Vermieterschaft",
      ),
    ],
    steps: [
      t("Report the defect in writing, with photos.", "Den Mangel schriftlich mit Fotos melden."),
      t(
        "If nothing happens, set a reasonable deadline by registered letter and say that you will otherwise deposit the rent.",
        "Geschieht nichts, eingeschrieben eine angemessene Frist setzen und androhen, sonst den Mietzins zu hinterlegen.",
      ),
      t(
        "After it has passed, pay the next rent into the deposit office and tell the landlord in writing. Money deposited counts as paid.",
        "Nach Ablauf die nächste Miete bei der Hinterlegungsstelle einzahlen und dies schriftlich mitteilen. Hinterlegtes gilt als bezahlt.",
      ),
      t(
        "Within 30 days of the date that first deposited rent was due, file your claims with the tenancy board, or the money goes to the landlord.",
        "Innert 30 Tagen seit Fälligkeit des ersten hinterlegten Mietzinses die Ansprüche bei der Schlichtungsbehörde geltend machen, sonst geht das Geld an die Vermieterschaft.",
      ),
    ],
    fee: FREE,
    next: BOARD_NEXT,
    remedy: "tenancy",
    links: [
      link("Letter: report a defect", "Musterbrief: Mängel melden", `${TENANCY}/maengelmeldung`),
      link("Letter: set a deadline", "Musterbrief: Mängelrüge", `${TENANCY}/maengelruege`),
      link(
        "Form: deposit the rent",
        "Formular Mietzinshinterlegung",
        `${TENANCY}/mietzinses-hinterlegungsgesuch`,
      ),
    ],
    words:
      "mould mold heating broken repair landlord noise flat Schimmel Heizung kaputt Mangel Reparatur",
    law: federal("220", "259a", "259d", "259g", "259h"),
    source: `${TENANCY}`,
  },
  {
    id: "wage-claim",
    topic: "work",
    title: t(
      "Unpaid wages, or a dispute with your employer",
      "Lohn nicht bezahlt, Streit mit dem Arbeitgeber",
    ),
    office: "Friedensrichteramt",
    offices: [...JUSTICES, "arbeitsgericht-zuerich"],
    body: t(
      "Before the labour court comes a hearing at the justice of the peace, who looks for an agreement. You can go where the employer is based or where you usually worked.",
      "Vor dem Arbeitsgericht kommt die Verhandlung beim Friedensrichteramt, das eine Einigung sucht. Zuständig ist der Sitz des Arbeitgebers oder Ihr üblicher Arbeitsort.",
    ),
    who: t(
      "Employees and employers in a dispute over wages, dismissal, holidays or a reference.",
      "Angestellte und Arbeitgebende bei Streit um Lohn, Kündigung, Ferien oder Zeugnis.",
    ),
    bring: [
      t(
        "Work contract, last payslip, reference, letters and messages",
        "Arbeitsvertrag, letzte Lohnabrechnung, Zeugnis, Korrespondenz",
      ),
      t(
        "Everything at least twice: one set for the office, one for each opponent",
        "Alles mindestens zweifach: für das Amt und für jede Gegenpartei",
      ),
    ],
    steps: [
      t(
        "Ask your employer in writing first, with a deadline.",
        "Zuerst den Arbeitgeber schriftlich mit Frist auffordern.",
      ),
      t(
        "Unfair dismissal: object in writing before the notice period ends, and file within 180 days after the job ends.",
        "Missbräuchliche Kündigung: vor Ende der Kündigungsfrist schriftlich Einsprache erheben und innert 180 Tagen nach Ende des Arbeitsverhältnisses klagen.",
      ),
      t(
        "Fill in the request: who, against whom, what you want, with a few words of reasons. Sign it and send it.",
        "Das Schlichtungsgesuch ausfüllen: wer, gegen wen, was Sie verlangen, mit kurzer Begründung. Unterschreiben und einreichen.",
      ),
      t(
        "Go to the hearing in person. You may bring someone you trust.",
        "Persönlich zur Verhandlung erscheinen. Eine Vertrauensperson darf mitkommen.",
      ),
    ],
    fee: t("No court costs up to CHF 30,000", "Bis Fr. 30'000 keine Gerichtskosten"),
    remedy: "conciliation",
    links: [
      link(
        "The form and which office",
        "Formular und zuständiges Amt",
        `${CONCILIATION}/themenbereiche/arbeitsrecht.html`,
      ),
      link("How the hearing works", "So läuft die Verhandlung ab", `${CONCILIATION}/ablauf.html`),
    ],
    words:
      "salary not paid pay unpaid employer boss dismissed unfair dismissal reference Arbeitszeugnis Lohn Chef entlassen Kündigung",
    law: [...federal("220", "322", "336", "336b", "330a"), ...federal("272", "113")],
    source: `${CONCILIATION}/themenbereiche/arbeitsrecht.html`,
  },
  {
    id: "small-claim",
    topic: "disputes",
    title: t(
      "A dispute over money, a neighbour or an inheritance",
      "Streit um Geld, Nachbarn oder Erbe",
    ),
    office: "Friedensrichteramt",
    offices: JUSTICES,
    body: t(
      "Most lawsuits begin with a conciliation hearing at the justice of the peace. Up to CHF 2,000 they can decide themselves if you ask.",
      "Die meisten Klagen beginnen mit einer Schlichtung beim Friedensrichteramt. Bis Fr. 2000 kann es auf Antrag selbst entscheiden.",
    ),
    who: t(
      "Not for divorce, child maintenance, tenancy or insults: those go elsewhere.",
      "Nicht für Scheidung, Kindesunterhalt, Mietrecht oder Ehrverletzung: Dafür sind andere Stellen da.",
    ),
    steps: [
      t(
        "Fill in the form for your subject and sign it.",
        "Das Formular für Ihr Thema ausfüllen und unterschreiben.",
      ),
      t(
        "Go to the hearing in person. If you brought the case and stay away, it is closed.",
        "Persönlich zur Verhandlung erscheinen. Bleibt die klagende Partei weg, wird das Verfahren abgeschrieben.",
      ),
      t(
        "Up to CHF 10,000 you may get a proposed decision: refuse it in writing within 20 days if you disagree.",
        "Bis Fr. 10'000 gibt es vielleicht einen Entscheidvorschlag: Wer nicht einverstanden ist, lehnt ihn innert 20 Tagen schriftlich ab.",
      ),
    ],
    fee: t(
      "CHF 65 to 1,240 by amount; advice is free. Without means, ask the Bezirksgericht for legal aid",
      "Fr. 65 bis 1240 je nach Streitwert; Auskunft kostenlos. Ohne Mittel beim Bezirksgericht unentgeltliche Rechtspflege beantragen",
    ),
    remedy: "conciliation",
    links: [
      link("Forms by subject", "Formulare nach Thema", `${CONCILIATION}/themenbereiche.html`),
      link("How it works", "Ablauf", `${CONCILIATION}/ablauf.html`),
    ],
    words:
      "sue court claim neighbour neighbor inheritance owe owes lent borrowed money klagen Klage Nachbar Erbschaft Friedensrichter Schlichtung",
    law: federal("272", "197", "202", "212"),
    source: `${CONCILIATION}/ablauf.html`,
  },
  {
    id: "payment-order",
    topic: "disputes",
    title: t("You received a payment order", "Zahlungsbefehl erhalten: Rechtsvorschlag"),
    office: "Betreibungsamt Ihres Kreises",
    offices: Array.from(
      { length: 12 },
      (_, i) => `stadtammann-und-betreibungsamt-zuerich-kreis-${i + 1}`,
    ),
    body: t(
      "If you do not owe the money, say so within ten days. That stops the proceedings until the creditor proves the claim. You need no reasons.",
      "Schulden Sie das Geld nicht, sagen Sie es innert zehn Tagen. Das Verfahren steht dann still, bis die Gegenseite die Forderung belegt. Eine Begründung ist nicht nötig.",
    ),
    who: t(
      "Anyone served with a Zahlungsbefehl.",
      "Alle, die einen Zahlungsbefehl erhalten haben.",
    ),
    steps: [
      t(
        "Say “Rechtsvorschlag” to the person who hands it over, or tell the Betreibungsamt in person or in writing within ten days.",
        "«Rechtsvorschlag» gleich bei der Zustellung erklären oder dem Betreibungsamt innert zehn Tagen mündlich oder schriftlich mitteilen.",
      ),
      t(
        "You can dispute only part: name the amount.",
        "Sie können auch nur einen Teil bestreiten: den Betrag nennen.",
      ),
      t(
        "After a bankruptcy, for older debts, state expressly that you have no new assets.",
        "Nach einem Konkurs bei älteren Schulden ausdrücklich die Einrede des mangelnden neuen Vermögens erheben.",
      ),
      t(
        "Do owe it? Speak to the creditor early about instalments.",
        "Stimmt die Forderung? Früh mit der Gegenseite über Raten sprechen.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    time: t("Within ten days of receiving it", "Innert zehn Tagen nach Zustellung"),
    remedy: "debt",
    links: [
      link(
        "What to know",
        "Das müssen Sie wissen",
        `${RESIDENTS}/betreibungen/betreibung-zahlungsbefehl-erhalten/rechtsvorschlag-erheben.html`,
      ),
    ],
    words: "debt collection payment order pursued debts Betreibung Schulden Mahnung Inkasso",
    law: federal("281.1", "74", "75"),
    source: `${RESIDENTS}/betreibungen/betreibung-zahlungsbefehl-erhalten/rechtsvorschlag-erheben.html`,
  },
];
