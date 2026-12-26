/** Births, children, marriage, names and deaths. Pages read on 2026-12-25. */
import {
  CANTON,
  CIVIL_REGISTRY,
  federal,
  LIFE,
  link,
  RESIDENTS,
  SCHOOL,
  SVA,
  SVA_SLUG,
  t,
  type Process,
} from "./shape";

const CHILDCARE = `${LIFE}/jugend-und-familie/fruehe-kindheit/familienergaenzende-kinderbetreuung`;

export const FAMILY: readonly Process[] = [
  {
    id: "birth",
    topic: "family",
    title: t("Registering a birth", "Geburt anmelden"),
    office: CIVIL_REGISTRY,
    offices: ["bevoelkerungsamt"],
    body: t(
      "The hospital or birth centre reports the birth for you. You fill in the name form there within 24 hours; the birth certificate can be ordered afterwards.",
      "Das Spital oder Geburtshaus meldet die Geburt. Sie füllen dort innerhalb von 24 Stunden das Formular «Namensgebung» aus; danach können Sie die Geburtsurkunde bestellen.",
    ),
    who: t(
      "Parents of a child born in the city of Zürich.",
      "Eltern eines Kindes, das in der Stadt Zürich geboren wird.",
    ),
    bring: [
      t(
        "Both parents Swiss: nothing in advance.",
        "Beide Eltern mit Schweizer Pass: vorab nichts.",
      ),
      t(
        "A parent without a Swiss passport: possibly documents from the home country. The registry tells you which.",
        "Ein Elternteil ohne Schweizer Pass: möglicherweise Dokumente aus dem Heimatland. Das Zivilstandsamt sagt Ihnen, welche.",
      ),
    ],
    steps: [
      t(
        "Without a Swiss passport: send the registry's contact form as early as you can, best before the birth.",
        "Ohne Schweizer Pass: so früh wie möglich, am besten vor der Geburt, das Kontaktformular des Zivilstandsamts ausfüllen.",
      ),
      t(
        "Fill in the form “Namensgebung” in the hospital or birth centre and hand it in there within 24 hours. No name yet? Leave the field empty; a new form comes by post.",
        "Das Formular «Namensgebung» im Spital oder Geburtshaus ausfüllen und innerhalb von 24 Stunden dort abgeben. Noch kein Name? Feld leer lassen; ein neues Formular kommt per Post.",
      ),
      t("Order the birth certificate online.", "Die Geburtsurkunde online bestellen."),
    ],
    next: t(
      "The registry enters the child, then sends the certificate. It can take longer while documents from abroad are missing.",
      "Das Zivilstandsamt trägt das Kind ein und schickt danach die Urkunde. Fehlen Dokumente aus dem Ausland, dauert es länger.",
    ),
    remedy: "authority",
    links: [
      link(
        "Order the birth certificate",
        "Geburtsurkunde bestellen",
        `${RESIDENTS}/geburt/geburtsurkunde-bestellen.html`,
      ),
      link(
        "Parents with a foreign passport: contact form",
        "Eltern mit ausländischem Pass: Kontaktformular",
        `${RESIDENTS}/geburt/werdende-eltern-mit-auslaendischem-pass.html`,
      ),
    ],
    services: ["89"],
    words: "baby newborn child certificate Kind Geburtsurkunde Namensgebung",
    source: `${RESIDENTS}/geburt/werdende-eltern-mit-schweizer-pass.html`,
  },
  {
    id: "paternity",
    topic: "family",
    title: t("Recognising a child as the father", "Vaterschaft anerkennen"),
    office: CIVIL_REGISTRY,
    offices: ["bevoelkerungsamt"],
    body: t(
      "Unmarried parents recognise the father at the registry's counter, and can sign for joint custody at the same time. For married parents it happens by itself.",
      "Nicht verheiratete Eltern lassen die Vaterschaft am Schalter anerkennen und können gleich das gemeinsame Sorgerecht unterschreiben. Bei verheirateten Eltern geschieht es von selbst.",
    ),
    who: t(
      "The biological father, not married to the mother, when she is not married to someone else. It can be done before the birth.",
      "Der biologische Vater, der nicht mit der Mutter verheiratet ist, wenn auch sie mit niemand anderem verheiratet ist. Schon vor der Geburt möglich.",
    ),
    bring: [
      t("Both Swiss: no further documents.", "Beide mit Schweizer Pass: keine weiteren Dokumente."),
      t(
        "One or both foreign nationals: the registry writes which documents it needs.",
        "Ein oder beide Elternteile mit ausländischem Pass: Das Zivilstandsamt schreibt, welche Dokumente nötig sind.",
      ),
    ],
    steps: [
      t("Send the contact form.", "Das Kontaktformular ausfüllen."),
      t(
        "The registry checks it and writes to you to arrange an appointment.",
        "Das Zivilstandsamt prüft die Angaben und meldet sich per E-Mail für den Termin.",
      ),
      t(
        "Recognise the child at the counter; sign for joint custody if you both want it.",
        "Das Kind am Schalter anerkennen und auf Wunsch das gemeinsame Sorgerecht unterschreiben.",
      ),
    ],
    links: [link("Contact form", "Kontaktformular", `${RESIDENTS}/geburt/vaterschaft.html`)],
    words: "father custody unmarried parents Vater Sorgerecht Kindesanerkennung",
    law: federal("210", "260", "298a"),
    source: `${RESIDENTS}/geburt/vaterschaft.html`,
  },
  {
    id: "maternity-pay",
    topic: "family",
    title: t(
      "Maternity pay, and pay for the other parent",
      "Entschädigung für Mutter und anderen Elternteil",
    ),
    office: "Ausgleichskasse des Arbeitgebers, sonst SVA Zürich",
    offices: [SVA_SLUG],
    body: t(
      "80 per cent of what you earned, at most CHF 220 a day. Employees claim it through the employer after the birth; the self-employed from their compensation office.",
      "80 Prozent des Erwerbseinkommens, höchstens Fr. 220 pro Tag. Angestellte melden sich nach der Geburt über den Arbeitgeber an, Selbständige direkt bei ihrer Ausgleichskasse.",
    ),
    who: t(
      "Mothers who worked before the birth: 14 weeks. The other parent: two weeks, taken within six months of the birth, at once or day by day.",
      "Mütter, die vor der Geburt erwerbstätig waren: 14 Wochen. Der andere Elternteil: zwei Wochen innerhalb von sechs Monaten nach der Geburt, am Stück oder tageweise.",
    ),
    bring: [
      t(
        "Copy of the birth certificate or family record book",
        "Kopie des Geburtsscheins oder des Familienbüchleins",
      ),
      t(
        "Self-employed: last year's tax return as proof of income",
        "Selbständige: Steuererklärung des Vorjahres als Einkommensnachweis",
      ),
    ],
    steps: [
      t("Fill in the claim form after the birth.", "Nach der Geburt die Anmeldung ausfüllen."),
      t(
        "Employees give it to the employer; the self-employed send it to their compensation office.",
        "Angestellte geben sie dem Arbeitgeber; Selbständige schicken sie ihrer Ausgleichskasse.",
      ),
      t(
        "With several employers, each further one fills in the supplementary sheet.",
        "Bei mehreren Arbeitgebenden füllen alle weiteren das Ergänzungsblatt aus.",
      ),
    ],
    remedy: "insurance",
    links: [
      link(
        "Maternity pay",
        "Mutterschaftsentschädigung",
        `${SVA}/weitere-kundenanliegen/mutterschaftsentschaedigung-beantragen.html`,
      ),
      link(
        "Pay for the other parent",
        "Entschädigung des andern Elternteils",
        `${SVA}/weitere-kundenanliegen/vaterschaftsentschaedigung-beantragen.html`,
      ),
    ],
    words: "maternity paternity leave baby Mutterschaft Vaterschaftsurlaub",
    law: federal("834.1", "16b", "16d"),
    source: `${SVA}/weitere-kundenanliegen/mutterschaftsentschaedigung-beantragen.html`,
  },
  {
    id: "child-allowance",
    topic: "family",
    title: t("Child and education allowance", "Kinder- und Ausbildungszulagen"),
    office: "Familienausgleichskasse des Arbeitgebers, sonst SVA Zürich",
    offices: [SVA_SLUG],
    body: t(
      "CHF 215 a month until the child turns 12, then CHF 268; during education up to 25, CHF 268. Employees ask the employer, people without work the SVA.",
      "Fr. 215 pro Monat bis zum 12. Geburtstag, danach Fr. 268; in Ausbildung bis höchstens 25 Jahre Fr. 268. Angestellte fragen den Arbeitgeber, Nichterwerbstätige die SVA.",
    ),
    who: t(
      "Every parent, whatever their work or personal situation. Paid from birth.",
      "Alle Eltern, unabhängig von der persönlichen oder beruflichen Situation. Ab der Geburt.",
    ),
    steps: [
      t(
        "Employed: apply through your employer, who passes it to their family allowance office.",
        "Angestellt: über den Arbeitgeber beantragen, der es seiner Familienausgleichskasse weitergibt.",
      ),
      t(
        "Not working: apply to the SVA Zürich.",
        "Nicht erwerbstätig: bei der SVA Zürich beantragen.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    remedy: "insurance",
    links: [
      link(
        "Apply at the SVA",
        "Bei der SVA beantragen",
        `${SVA}/weitere-kundenanliegen/familienzulagen-beantragen.html`,
      ),
    ],
    words:
      "child benefit family allowance Kindergeld Kinderzulage Kinderzulagen Familienzulagen baby",
    law: federal("836.2", "3", "5"),
    source: `${CANTON}/soziales/familienzulagen.html`,
  },
  {
    id: "childcare-subsidy",
    topic: "family",
    title: t("Help with childcare costs", "Subvention für Kita und Tagesfamilie"),
    office: "Sozialdepartement, Team Elternbeiträge",
    offices: ["sozialdepartement", "schul-und-sportdepartement"],
    body: t(
      "The city pays part of the cost of a nursery or a childminder for children up to 4. You need two confirmations: how many days are subsidised, and how much of the price you pay yourself.",
      "Die Stadt zahlt einen Teil der Kosten für Kita oder Tagesfamilie bis 4 Jahre. Sie brauchen zwei Bestätigungen: für wie viele Tage es Geld gibt und welchen Anteil Sie selbst zahlen.",
    ),
    who: t(
      "Parents who need care because of work, training, job search, volunteering or health, or for the child's language or social integration, with a place in a nursery or childminder's home in the city that has subsidised places.",
      "Eltern, die wegen Arbeit, Ausbildung, Stellensuche, Freiwilligenarbeit oder Gesundheit Betreuung brauchen, oder für die sprachliche oder soziale Integration des Kindes, mit einem subventionierten Platz in einer Kita oder Tagesfamilie in der Stadt.",
    ),
    steps: [
      t(
        "Ask the nursery or childminder whether they have subsidised places.",
        "Kita oder Tagesfamilie fragen, ob sie subventionierte Plätze hat.",
      ),
      t(
        "Apply for the confirmation of the subsidised days (SBU) in the online service “Meine Kinder”. For language or social integration, speak to your social worker or call 044 412 76 00.",
        "Die Bestätigung des subventionsberechtigten Betreuungsumfangs (SBU) über «Meine Kinder» beantragen. Bei sprachlicher oder sozialer Integration mit der Sozialarbeiterin oder dem Sozialarbeiter sprechen oder 044 412 76 00 anrufen.",
      ),
      t(
        "Apply online for the confirmation of the contribution factor (Beitragsfaktor); it depends on income and wealth.",
        "Die Beitragsfaktorbestätigung online beantragen; sie hängt von Einkommen und Vermögen ab.",
      ),
      t(
        "Give both confirmations to the nursery or childminder.",
        "Beide Bestätigungen der Kita oder Tagesfamilie geben.",
      ),
    ],
    next: t(
      "The city pays the nursery directly and your bill becomes smaller, but only while the child is really in care. If you leave before your notice period ends, the nursery may charge the full price.",
      "Die Stadt zahlt direkt an die Kita, Ihre Rechnung wird kleiner, aber nur solange das Kind wirklich betreut wird. Gehen Sie vor Ende der Kündigungsfrist, kann die Kita den vollen Preis verlangen.",
    ),
    remedy: "authority",
    links: [
      link(
        "Apply in “Meine Kinder”",
        "Über «Meine Kinder» beantragen",
        "https://www.stadt-zuerich.ch/ssd-portal/subventions",
      ),
      link(
        "How it is worked out, with calculator",
        "Berechnung und Rechner",
        `${CHILDCARE}/betreuungskosten-und-subventionen.html`,
      ),
      link("Find a nursery", "Kitaplatz finden", `${CHILDCARE}/kitaplatz-finden.html`),
    ],
    services: ["161", "160", "159", "62"],
    words: "childcare subsidy nursery creche daycare Kinderbetreuung Krippe Kitaplatz Hort",
    source: `${CHILDCARE}/betreuungskosten-und-subventionen.html`,
  },
  {
    id: "kindergarten",
    topic: "family",
    title: t("Starting kindergarten", "Kindergarten: Einschulung"),
    office: "Kreisschulbehörde Ihres Schulkreises",
    offices: ["schulamt"],
    body: t(
      "Children who turn 4 by 31 July start kindergarten that summer. In November you get a letter inviting you to register in “Meine Kinder”.",
      "Kinder, die bis zum 31. Juli vier Jahre alt werden, kommen in den Kindergarten. Im November erhalten Sie einen Brief mit der Einladung, das Kind über «Meine Kinder» zu registrieren.",
    ),
    who: t(
      "All children living in the city. School is compulsory for 11 years, kindergarten included.",
      "Alle Kinder, die in der Stadt wohnen. Die Volksschule dauert mit dem Kindergarten 11 Jahre.",
    ),
    steps: [
      t(
        "A year and a half before, a questionnaire on your child's German comes by post. Answer it on paper or online.",
        "Eineinhalb Jahre vorher kommt per Post ein Fragebogen zu den Deutschkenntnissen. Auf Papier oder online ausfüllen.",
      ),
      t(
        "If your child may need special support, speak to the paediatrician early.",
        "Braucht Ihr Kind vielleicht besondere Förderung, früh mit der Kinderärztin oder dem Kinderarzt sprechen.",
      ),
      t(
        "Register in “Meine Kinder” when the November letter comes. A private kindergarten is reported there too.",
        "Nach dem Brief im November über «Meine Kinder» registrieren. Auch einen privaten Kindergarten dort melden.",
      ),
      t(
        "Want to wait a year? Ask your school district for a deferral.",
        "Ein Jahr warten? Bei der Kreisschulbehörde eine Rückstellung beantragen.",
      ),
    ],
    fee: t("Free", "Kostenlos"),
    remedy: "authority",
    links: [
      link(
        "Find your school district and start date",
        "Schulkreis und Eintrittsdatum finden",
        `${SCHOOL}/schullaufbahn/einschulung.html`,
      ),
    ],
    services: ["113", "57"],
    words: "school enrol child Schule Schulbeginn anmelden",
    source: `${SCHOOL}/schullaufbahn/einschulung.html`,
  },
  {
    id: "school-care",
    topic: "family",
    title: t("Care outside school hours", "Schulische Betreuung"),
    office: "Schulamt der Stadt Zürich",
    offices: ["schulamt"],
    body: t(
      "Lunch, afternoon and holiday care for schoolchildren. Changes are possible with 30 days' notice to the first of a month.",
      "Mittag, Nachmittag und Ferien für Schulkinder. Änderungen sind mit 30 Tagen Frist auf den Ersten eines Monats möglich.",
    ),
    who: t("Children in the city's public schools.", "Kinder in der Volksschule der Stadt Zürich."),
    steps: [
      t(
        "Register and change days in “Meine Kinder”.",
        "Über «Meine Kinder» anmelden und Tage ändern.",
      ),
      t(
        "For the start of a school year, change or cancel by 2 July.",
        "Auf Anfang Schuljahr bis spätestens 2. Juli ändern oder kündigen.",
      ),
      t(
        "Holiday care has its own closing dates, about a month before; switch on the reminders in “Meine Kinder”.",
        "Ferienbetreuung hat eigene Anmeldefristen, rund einen Monat vorher; in «Meine Kinder» die Erinnerungen einschalten.",
      ),
    ],
    time: t("30 days' notice for changes", "30 Tage Frist für Änderungen"),
    links: [link("All deadlines", "Alle Fristen", `${SCHOOL}/betreuung/fristen.html`)],
    services: ["61", "113"],
    words: "after school care lunch holiday Hort Mittagstisch Ferienbetreuung",
    source: `${SCHOOL}/betreuung/fristen.html`,
  },
  {
    id: "marry",
    topic: "family",
    title: t("Getting married", "Heiraten"),
    office: CIVIL_REGISTRY,
    offices: ["bevoelkerungsamt"],
    body: t(
      "Reserve place and date online, at most 12 months ahead. The marriage preparation at the counter must be finished a month before the wedding.",
      "Ort und Datum online reservieren, frühestens 12 Monate im Voraus. Die Ehevorbereitung am Schalter muss einen Monat vor der Hochzeit abgeschlossen sein.",
    ),
    who: t(
      "Couples who want to marry in the city. There are separate routes for two Swiss passports and for couples where one or both have a foreign one.",
      "Paare, die in der Stadt heiraten wollen. Es gibt eigene Wege für zwei Schweizer Pässe und für Paare, bei denen eine oder beide Personen einen ausländischen Pass haben.",
    ),
    bring: [
      t(
        "The papers the registry lists for your nationality",
        "Die Papiere, die das Zivilstandsamt für Ihre Staatsangehörigkeit nennt",
      ),
      t("Two adult witnesses on the day", "Zwei volljährige Trauzeug*innen am Tag der Hochzeit"),
    ],
    steps: [
      t("Choose the place and the date online.", "Ort und Datum online auswählen."),
      t(
        "From three months before, an email invites you to book the marriage preparation.",
        "Frühestens drei Monate vorher kommt per E-Mail die Einladung zur Ehevorbereitung.",
      ),
      t(
        "Do the marriage preparation together at the Stadthaus, at the latest a month before. Otherwise the reservation is cancelled.",
        "Die Ehevorbereitung gemeinsam im Stadthaus machen, spätestens einen Monat vorher. Sonst wird die Reservation storniert.",
      ),
      t(
        "Decide on your surname: new rules apply from 1 January 2027.",
        "Den Nachnamen wählen: Ab 1. Januar 2027 gilt neues Namensrecht.",
      ),
    ],
    next: t(
      "You get the family record and marriage certificate at the wedding. A religious ceremony can follow.",
      "Familienausweis und Eheurkunde erhalten Sie bei der Hochzeit. Eine religiöse Feier ist danach möglich.",
    ),
    remedy: "authority",
    links: [
      link(
        "Reserve: both with a Swiss passport",
        "Reservieren: beide mit Schweizer Pass",
        `${RESIDENTS}/heiraten/hochzeitstermin-schweizer-pass.html`,
      ),
      link(
        "Reserve: one or both without",
        "Reservieren: ohne Schweizer Pass",
        `${RESIDENTS}/heiraten/hochzeitstermin-ohne-schweizer-pass.html`,
      ),
      link("Documents you need", "Benötigte Dokumente", `${RESIDENTS}/heiraten/dokumente.html`),
    ],
    services: ["86", "91"],
    words: "marriage wedding marry spouse Hochzeit Ehe Trauung Trautermin",
    law: federal("210", "97", "98"),
    source: `${RESIDENTS}/heiraten/hochzeitstermin-schweizer-pass/hochzeitstermin-schweizer-wohnort-zuerich.html`,
  },
  {
    id: "name-change",
    topic: "family",
    title: t("Changing your name", "Namensänderung"),
    office: "Gemeindeamt des Kantons Zürich, Namensänderungen",
    offices: ["namensaenderungen"],
    body: t(
      "Adults send a request with their reasons to the canton. Changing your name because you marry goes through the registry office instead.",
      "Erwachsene schicken dem Kanton ein begründetes Gesuch. Den Namen wegen einer Heirat ändern Sie dagegen beim Zivilstandsamt.",
    ),
    who: t(
      "Adults living in the canton, or living abroad with Zürich cantonal citizenship.",
      "Erwachsene mit Wohnsitz im Kanton, oder im Ausland mit Zürcher Kantonsbürgerrecht.",
    ),
    bring: [
      t(
        "The signed form, with your reasons in full",
        "Das unterschriebene Formular mit ausführlicher Begründung",
      ),
      t("The civil status document the leaflet names", "Das Zivilstandsdokument gemäss Merkblatt"),
      t(
        "Proof, for example that you already use the name",
        "Belege, zum Beispiel dass Sie den Namen bereits führen",
      ),
      t(
        "Copy of passport and residence permit where needed",
        "Kopie von Pass und Ausländerausweis, sofern nötig",
      ),
    ],
    steps: [
      t(
        "Fill in the form and gather the documents.",
        "Formular ausfüllen und Unterlagen zusammenstellen.",
      ),
      t(
        "Send it by post to Gemeindeamt, Namensänderung, Wilhelmstrasse 10, Postfach, 8090 Zürich.",
        "Per Post an Gemeindeamt, Namensänderung, Wilhelmstrasse 10, Postfach, 8090 Zürich schicken.",
      ),
      t(
        "Too expensive? Ask for the fee to be waived with the same request.",
        "Zu teuer? Gleichzeitig um Gebührenerlass ersuchen.",
      ),
    ],
    time: t("A few weeks to about three months", "Wenige Wochen bis rund drei Monate"),
    answerDays: 90,
    remedy: "authority",
    links: [
      link(
        "Form and leaflet",
        "Formular und Merkblatt",
        `${CANTON}/familie/lebensereignisse/namensaenderung/namensaenderung-erwachsene-beantragen.html`,
      ),
    ],
    words: "surname first name Vorname Nachname",
    law: federal("210", "30"),
    source: `${CANTON}/familie/lebensereignisse/namensaenderung/namensaenderung-erwachsene-beantragen.html`,
  },
  {
    id: "death",
    topic: "family",
    title: t("When someone dies", "Todesfall melden"),
    office: "Bestattungs- und Friedhofamt",
    offices: ["bevoelkerungsamt"],
    body: t(
      "A death in the city must be reported to the Bestattungsamt within 48 hours. In a hospital or home the staff start this; at home, call a doctor first.",
      "Ein Todesfall in der Stadt muss innerhalb von 48 Stunden dem Bestattungsamt gemeldet werden. Im Spital oder Heim beginnt das Personal damit; zu Hause zuerst eine Ärztin oder einen Arzt rufen.",
    ),
    who: t(
      "Relatives, or a person they authorise.",
      "Angehörige oder eine von ihnen bevollmächtigte Person.",
    ),
    bring: [
      t(
        "Death at home: the original medical death certificate",
        "Tod zu Hause: das Original der Todesbescheinigung",
      ),
      t(
        "What you know of the person's wishes: burial or cremation, place, ceremony",
        "Was Sie über die Wünsche der Person wissen: Erdbestattung oder Einäscherung, Ort, Feier",
      ),
    ],
    steps: [
      t(
        "At home: call a doctor, who certifies the death. After an accident, suicide or violence: call the police, 117.",
        "Zu Hause: Ärztin oder Arzt rufen, die Fachperson bestätigt den Tod. Bei Unfall, Suizid oder Gewalt: Polizei, 117.",
      ),
      t(
        "Arrange the transfer: 044 412 40 00 or 044 412 06 50, day and night.",
        "Die Überführung organisieren: 044 412 40 00 oder 044 412 06 50, rund um die Uhr.",
      ),
      t(
        "Book the funeral meeting by phone or online. After a death at home you must come to the Stadthaus in person; after one in hospital a phone call is usually enough.",
        "Das Bestattungsgespräch telefonisch oder online vereinbaren. Nach einem Tod zu Hause persönlich ins Stadthaus kommen; nach einem Tod im Spital genügt meist das Telefon.",
      ),
    ],
    time: t("Within 48 hours", "Innerhalb von 48 Stunden"),
    links: [
      link(
        "What to do, by place of death",
        "Vorgehen je nach Sterbeort",
        `${LIFE}/tod/vorgehen-todesfall.html`,
      ),
      link(
        "The next steps, in several languages",
        "Die nächsten Schritte, in mehreren Sprachen",
        `${LIFE}/tod/orientierung-bei-einem-todesfall.html`,
      ),
    ],
    services: ["85", "90"],
    words:
      "died dead passed away death funeral burial cremation Tod gestorben Bestattung Beerdigung",
    source: `${LIFE}/tod/vorgehen-todesfall.html`,
  },
  {
    id: "care-directive",
    topic: "family",
    title: t("Naming who decides for you if you cannot", "Vorsorgeauftrag eintragen lassen"),
    office: CIVIL_REGISTRY,
    offices: ["bevoelkerungsamt"],
    body: t(
      "In an advance care mandate you name who looks after you, your money and your contracts if you lose the capacity to judge. The registry can record that it exists and where it is kept.",
      "Im Vorsorgeauftrag bestimmen Sie, wer sich um Sie, Ihr Geld und Ihre Verträge kümmert, wenn Sie urteilsunfähig werden. Das Zivilstandsamt kann eintragen, dass es ihn gibt und wo er liegt.",
    ),
    who: t("Any adult capable of judgement.", "Jede volljährige, urteilsfähige Person."),
    steps: [
      t(
        "Write the whole mandate by hand, with date and signature, or have it notarised.",
        "Den ganzen Auftrag von Hand schreiben, datieren und unterschreiben, oder öffentlich beurkunden lassen.",
      ),
      t(
        "Tell the person you name, and where the original is.",
        "Der beauftragten Person sagen, dass sie genannt ist und wo das Original liegt.",
      ),
      t(
        "If you like, have the registry record it. It does not advise on the content.",
        "Auf Wunsch beim Zivilstandsamt eintragen lassen. Zum Inhalt berät es nicht.",
      ),
    ],
    fee: t(
      "Entry CHF 75; a change or deletion CHF 75; confirmation CHF 30",
      "Eintragung Fr. 75; Änderung oder Löschung Fr. 75; Bestätigung Fr. 30",
    ),
    links: [
      link(
        "How to have it recorded",
        "So lassen Sie ihn eintragen",
        `${RESIDENTS}/dokumente-und-bestaetigungen/vorsorgeauftrag.html`,
      ),
    ],
    words: "power of attorney living will advance care old age Vollmacht Patientenverfügung KESB",
    law: federal("210", "360", "361"),
    source: `${RESIDENTS}/dokumente-und-bestaetigungen/vorsorgeauftrag.html`,
  },
];
