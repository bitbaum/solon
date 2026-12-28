/**
 * Liechtenstein: moving in, papers, family, the car, building, school, voting
 * and help in an emergency. Liechtenstein's own offices and law only; pages
 * read on 2026-12-26.
 */
import { link, t, type Process } from "../process";
import type { Office } from "../zurich/parse";

const LLV = "https://www.llv.li/de";
const APA = `${LLV}/landesverwaltung/auslaender-und-passamt`;
const APA_FORM = "https://formulare.llv.li/formserver_APA/start.do?generalid=";
const ID_PAGES = `${LLV}/privatpersonen/identitaet-und-recht/identitaetsausweis`;
const EID = `${LLV}/eid.li-ihre-identitaet-im-digitalen-leben`;
const ZSA = `${LLV}/landesverwaltung/zivilstandsamt`;
const ASV = `${LLV}/landesverwaltung/amt-fuer-strassenverkehr`;
const SCHOOL = `${LLV}/privatpersonen/bildung/schule-und-studium`;
const POLITICS = `${LLV}/privatpersonen/engagement-und-kultur/politik/wahlen-und-abstimmungen`;
const MARRIAGE = `${LLV}/privatpersonen/familie-ehe-partnerschaft/ehe-und-lebensgemeinschaften/heirat-trauung-eheschliessung`;
const LAW = "https://www.gesetze.li/konso";

const APA_NAME = "Ausländer- und Passamt";
const ZSA_NAME = "Zivilstandsamt";
const ASV_NAME = "Amt für Strassenverkehr";

export const LIFE: readonly Process[] = [
  {
    id: "li-civil-papers",
    topic: "family",
    title: t(
      "Birth, marriage, family and death certificates",
      "Geburtsschein, Eheschein, Todesschein, Familienregisterauszug, Heimatschein",
    ),
    office: ZSA_NAME,
    offices: ["li-zivilstandsamt"],
    body: t(
      "Order them online from the Zivilstandsamt. A birth, marriage or death abroad has to be recognised there first.",
      "Bestellen Sie sie online beim Zivilstandsamt. Eine Geburt, Heirat oder ein Todesfall im Ausland muss dort zuerst anerkannt werden.",
    ),
    steps: [
      t("Choose the paper on the ordering page.", "Auf der Bestellseite das Dokument wählen."),
      t(
        "It happened abroad? Ask there for the recognition of the foreign event.",
        "Im Ausland geschehen? Dort die Anerkennung des ausländischen Zivilstandsereignisses beantragen.",
      ),
      t(
        "Questions: info.zsa@llv.li or +423 236 69 29.",
        "Fragen: info.zsa@llv.li oder +423 236 69 29.",
      ),
    ],
    links: [link("Order a paper", "Dokumente bestellen", `${ZSA}/dokumente-bestellen`)],
    words:
      "birth certificate marriage certificate death certificate family register extract certificate of origin civil status Geburtsschein Geburtsurkunde Eheschein Todesschein Familienregisterauszug Heimatschein Zivilstandsamt Urkunde",
    source: `${ZSA}/dokumente-bestellen`,
    readOn: "2026-12-28",
  },
  {
    id: "li-land-register",
    topic: "home",
    title: t(
      "Land register: extract, and transferring a plot",
      "Grundbuch: Auszug und Übertragung",
    ),
    office: "Amt für Justiz, Grundbuch",
    offices: ["li-amt-fuer-justiz"],
    body: t(
      "Order an extract online from the Amt für Justiz. Giving or selling a plot needs a written contract, certified signatures, the land-transfer authority's approval and the entry in the register.",
      "Bestellen Sie den Auszug online beim Amt für Justiz. Wer ein Grundstück schenkt oder verkauft, braucht einen schriftlichen Vertrag, beglaubigte Unterschriften, die Genehmigung der Grundverkehrsbehörde und den Eintrag im Grundbuch.",
    ),
    steps: [
      t(
        "Only an extract: use the order form on the land register's page.",
        "Nur ein Auszug: das Bestellformular auf der Seite des Grundbuchs nutzen.",
      ),
      t(
        "A transfer: have the contract drawn up, best by a lawyer, and the signatures certified by a notary, the commune, the Landgericht or the Amt für Justiz.",
        "Eine Übertragung: den Vertrag aufsetzen lassen, am besten durch eine Anwältin oder einen Anwalt, und die Unterschriften beglaubigen lassen: Notariat, Gemeinde, Landgericht oder Amt für Justiz.",
      ),
      t(
        "Send it with the application to the Grundverkehrsbehörde. Once it agrees, the land register makes the entry.",
        "Mit dem Antragsformular der Grundverkehrsbehörde vorlegen. Nach der Genehmigung trägt das Grundbuch die Änderung ein.",
      ),
    ],
    links: [
      link(
        "Land register: order an extract",
        "Grundbuch: Auszug bestellen",
        `${LLV}/landesverwaltung/amt-fuer-justiz/grundbuch-gb-`,
      ),
      link(
        "Questions and answers",
        "Fragen und Antworten",
        `${LLV}/landesverwaltung/amt-fuer-justiz/grundbuch-gb-/fragen-und-antworten`,
      ),
    ],
    words:
      "land register extract owner property plot house gift sale mortgage notary Grundbuchauszug Grundbuch Eigentümer Grundstück Schenkung Verkauf Grundverkehr",
    source: `${LLV}/landesverwaltung/amt-fuer-justiz/grundbuch-gb-/fragen-und-antworten`,
    readOn: "2026-12-28",
  },
  {
    id: "li-residence",
    topic: "residence",
    title: t(
      "Moving to Liechtenstein: residence permit",
      "Nach Liechtenstein ziehen: Aufenthaltsbewilligung",
    ),
    office: APA_NAME,
    offices: ["li-auslaender-und-passamt"],
    body: t(
      "You need a permit before you move here or start work. Apply to the Ausländer- und Passamt and wait for the written promise of a permit (Zusicherung) or the visa. EEA citizens can also enter the permit lottery, twice a year.",
      "Sie brauchen eine Bewilligung, bevor Sie herziehen oder die Arbeit beginnen. Stellen Sie das Gesuch beim Ausländer- und Passamt und warten Sie auf die Zusicherung oder das Visum. EWR-Staatsangehörige können zudem zweimal im Jahr an der Auslosung teilnehmen.",
    ),
    who: t(
      "EEA and Swiss citizens, and people from other countries. Other countries (not EEA, not Swiss): a work permit only for managers, specialists and qualified workers with a completed apprenticeship or long experience. Lottery: EEA citizens only; Swiss and British citizens cannot take part.",
      "EWR- und Schweizer Staatsangehörige sowie Personen aus anderen Ländern. Drittstaaten (nicht EWR, nicht Schweiz): eine Bewilligung zur Arbeit nur für Führungskräfte, Spezialisten und qualifizierte Personen mit Berufslehre oder langer Erfahrung. Auslosung: nur EWR-Staatsangehörige; Schweizer und Briten sind ausgeschlossen.",
    ),
    steps: [
      t(
        "With a job: send the application for residence with work and the papers on the office's checklist. A B permit (more than 12 months) is for people who cannot reasonably commute across the border.",
        "Mit Stelle: das Gesuch um Wohnsitz zur Erwerbstätigkeit mit den Unterlagen der Checkliste einreichen. Die B-Bewilligung (mehr als 12 Monate) ist für Personen, denen das Pendeln als Grenzgänger nicht möglich ist.",
      ),
      t(
        "Without work: show enough money to live without social assistance and full health insurance. The government decides these applications once a quarter.",
        "Ohne Erwerbstätigkeit: genug Geld für den Lebensunterhalt ohne Sozialhilfe und eine umfassende Krankenversicherung nachweisen. Die Regierung entscheidet einmal pro Quartal.",
      ),
      t(
        "Lottery: apply from 1 to 28 February or from 1 to 31 August and pay CHF 100. If you are drawn, send the further papers and pay CHF 500 for the final draw.",
        "Auslosung: vom 1. bis 28. Februar oder vom 1. bis 31. August bewerben und Fr. 100 zahlen. Wer gezogen wird, reicht die weiteren Unterlagen ein und zahlt Fr. 500 für die Schlussauslosung.",
      ),
      t(
        "Winners in the lottery must use the permit within six months, or it is lost.",
        "Wer in der Auslosung gewinnt, muss die Bewilligung innert sechs Monaten nutzen, sonst verfällt sie.",
      ),
      t(
        "Family: EEA and Swiss permit holders can bring family at any time. Others usually have three years to apply, need a suitable flat and secure income, and the spouse abroad needs simple German; short-stay holders and students cannot.",
        "Familie: EWR- und Schweizer Staatsangehörige können die Familie jederzeit nachziehen. Andere haben in der Regel drei Jahre Zeit, brauchen eine passende Wohnung und ein gesichertes Einkommen, und der Ehegatte im Ausland braucht einfache Deutschkenntnisse; mit Kurzaufenthalt oder als Student geht es nicht.",
      ),
    ],
    fee: t(
      "B permit decided by the government: CHF 1060 if approved, CHF 80 if refused. For work permits of citizens from outside the EEA and Switzerland, the employer pays. Lottery: CHF 100, then CHF 500.",
      "B-Bewilligung durch die Regierung: Fr. 1060 bei Zusage, Fr. 80 bei Ablehnung. Bei Arbeitsbewilligungen für Drittstaatsangehörige zahlt der Arbeitgeber. Auslosung: Fr. 100, dann Fr. 500.",
    ),
    time: t(
      "Complete B applications with work: usually four weeks for EEA and Swiss citizens, three months for others.",
      "Vollständige B-Gesuche zur Arbeit: in der Regel vier Wochen für EWR- und Schweizer Staatsangehörige, drei Monate für andere.",
    ),
    next: t(
      "A permit won in the lottery: 28 a year go to EEA citizens with work, 8 to those without. The online lottery form opens again in February 2027. Against a refusal by the office, EEA and Swiss citizens have 14 days to appeal.",
      "In der Auslosung werden jährlich 28 Bewilligungen an erwerbstätige und 8 an nicht erwerbstätige EWR-Staatsangehörige vergeben. Das Online-Formular gibt es wieder ab Februar 2027. Gegen eine Ablehnung des Amts haben EWR- und Schweizer Staatsangehörige 14 Tage Zeit.",
    ),
    links: [
      link(
        "Residence with work",
        "Wohnsitz zur Erwerbstätigkeit",
        `${APA}/wohnsitz-in-liechtenstein-zur-erwerbstaetigkeit/vergabe-aufenthaltsbewilligung-b-`,
      ),
      link(
        "Residence without work",
        "Wohnsitz ohne Erwerbstätigkeit",
        `${APA}/wohnsitz-in-liechtenstein-ohne-erwerbstaetigkeit/vergabe-aufenthaltsbewilligung-b-`,
      ),
      link(
        "The lottery",
        "Die Auslosung",
        `${APA}/wohnsitz-in-liechtenstein-zur-erwerbstaetigkeit/auslosung-aufenthaltsbewilligung-b-`,
      ),
      link(
        "Family reunion",
        "Familiennachzug",
        `${APA}/familiennachzug/familiennachzug-fuer-angehoerige-eines-drittstaats`,
      ),
      link(
        "Lottery dates in the law (PFZV)",
        "Fristen der Auslosung im Gesetz (PFZV)",
        `${LAW}/pdf/2009350000`,
      ),
    ],
    words:
      "immigration visa residence permit lottery Zuzug Einwanderung Aufenthalt Auslosung Verlosung Ausländer expat Familiennachzug",
    source: `${APA}/wohnsitz-in-liechtenstein-zur-erwerbstaetigkeit/auslosung-aufenthaltsbewilligung-b-`,
    readOn: "2026-12-26",
  },
  {
    id: "li-move",
    topic: "residence",
    title: t("Registering, moving, leaving", "Anmelden, umziehen, wegziehen"),
    office: "Einwohnerkontrolle der Gemeinde, Ausländer- und Passamt",
    offices: ["li-auslaender-und-passamt"],
    body: t(
      "Tell the Einwohnerkontrolle (residents' office) of your commune when you arrive, move or leave. Foreign citizens: within eight days after arriving or moving, and at least eight days before leaving the country.",
      "Melden Sie Zuzug, Umzug und Wegzug der Einwohnerkontrolle Ihrer Gemeinde. Ausländische Staatsangehörige: innert acht Tagen nach Einreise oder Umzug, und mindestens acht Tage vor dem Wegzug ins Ausland.",
    ),
    who: t(
      "Everyone living in Liechtenstein. The eight days for arriving and moving are the rule for foreign citizens.",
      "Alle, die in Liechtenstein wohnen. Die acht Tage bei Zuzug und Umzug gelten für ausländische Staatsangehörige.",
    ),
    steps: [
      t(
        "Arriving from abroad: within eight days, register in person at the commune, then at the Ausländer- und Passamt.",
        "Zuzug aus dem Ausland: innert acht Tagen persönlich bei der Gemeinde anmelden, danach beim Ausländer- und Passamt.",
      ),
      t(
        "Moving to another commune or another address: report it to the Einwohnerkontrolle of the commune where you now live.",
        "Umzug in eine andere Gemeinde oder an eine andere Adresse: bei der Einwohnerkontrolle der neuen Wohngemeinde melden.",
      ),
      t(
        "Leaving the country: deregister at your commune at least eight days before. Foreign citizens go in person and hand in their residence card.",
        "Wegzug ins Ausland: mindestens acht Tage vorher bei der Gemeinde abmelden. Ausländische Staatsangehörige kommen persönlich und geben den Aufenthaltsausweis ab.",
      ),
      t(
        "With school children: also sign them off from the old school and on at the new one.",
        "Mit Schulkindern: auch bei der bisherigen Schule ab- und bei der neuen anmelden.",
      ),
    ],
    time: t(
      "Within eight days; before leaving, at least eight days ahead",
      "Innert acht Tagen; vor dem Wegzug mindestens acht Tage früher",
    ),
    next: t(
      "A foreign citizen who does not hand in the residence card when leaving can have a later application to return rejected.",
      "Wer beim Wegzug den Aufenthaltsausweis nicht abgibt, riskiert, dass ein späteres Gesuch um Rückkehr abgewiesen wird.",
    ),
    links: [
      link(
        "Arriving and moving",
        "Zuzug und Ummeldung",
        `${APA}/dienstleistungen/meldepflichten/bei-zuzug-aus-dem-ausland-und-ummeldung-im-inland`,
      ),
      link(
        "Leaving the country",
        "Wegzug ins Ausland",
        `${APA}/dienstleistungen/meldepflichten/bei-wegzug-ins-ausland`,
      ),
      link(
        "Vaduz residents' office",
        "Einwohnerkontrolle Vaduz",
        "https://www.vaduz.li/politik-verwaltung/verwaltung/abteilungen/einwohnerkontrolle",
      ),
      link(
        "School when you move",
        "Schule beim Umzug",
        `${SCHOOL}/schuelerinnen-und-schueler/vorgehen-bei-wohnortswechsel`,
      ),
    ],
    words:
      "moving house change of address register deregister Umzug Anmeldung Abmeldung Zügeln Adressänderung Wegzug Einwohnerkontrolle",
    source: `${APA}/dienstleistungen/meldepflichten/bei-zuzug-aus-dem-ausland-und-ummeldung-im-inland`,
    readOn: "2026-12-26",
  },
  {
    id: "li-permit-renewal",
    topic: "residence",
    title: t("Extending or changing your permit", "Bewilligung verlängern oder ändern"),
    office: APA_NAME,
    offices: ["li-auslaender-und-passamt"],
    body: t(
      "Send the application to extend a B, C or D permit, or to get a D or C permit, at least 14 days before your permit ends. You can extend at most three months early.",
      "Reichen Sie das Gesuch zur Verlängerung der Bewilligung B, C oder D, oder für D oder C, spätestens 14 Tage vor Ablauf ein. Verlängern können Sie höchstens drei Monate im Voraus.",
    ),
    who: t(
      "Holders of an L, B, C or D permit. After five years: EEA citizens can get permanent residence (D); Swiss and other citizens a settlement permit (C).",
      "Personen mit Bewilligung L, B, C oder D. Nach fünf Jahren: EWR-Staatsangehörige können den Daueraufenthalt (D) erhalten, Schweizer und andere die Niederlassung (C).",
    ),
    steps: [
      t(
        "B, C, D: the office reminds you about one month before the end. Fill in the extension form and add the papers on the checklist.",
        "B, C, D: Das Amt erinnert Sie etwa einen Monat vor Ablauf. Das Verlängerungsformular ausfüllen und die Unterlagen der Checkliste beilegen.",
      ),
      t(
        "After five years, apply for D or C with the separate form.",
        "Nach fünf Jahren D oder C mit dem eigenen Formular beantragen.",
      ),
      t(
        "L permit: it lasts at most 12 months. The office says that when it ends you must leave. Apply for a new job at least 14 days before you start.",
        "Bewilligung L: sie gilt höchstens 12 Monate. Laut Amt müssen Sie bei Ablauf ausreisen. Ein Gesuch für eine Stelle mindestens 14 Tage vor Stellenantritt stellen.",
      ),
      t(
        "Abroad most of the time for more than six months: apply to keep your permit at least four weeks before you go.",
        "Mehr als sechs Monate überwiegend im Ausland: mindestens vier Wochen vorher den Beibehalt der Bewilligung beantragen.",
      ),
    ],
    fee: t(
      "Extension CHF 60; granting C or D CHF 120; charges for the card can be added",
      "Verlängerung Fr. 60; Erteilung C oder D Fr. 120; dazu können Gebühren für den Ausweis kommen",
    ),
    time: t("At least 14 days before the permit ends", "Spätestens 14 Tage vor Ablauf"),
    links: [
      link("Form: extend B, C, D", "Formular: B, C, D verlängern", `${APA_FORM}APA_VERL`),
      link("Form: get D or C", "Formular: D oder C beantragen", `${APA_FORM}APA_DAUER`),
      link(
        "Form: keep the permit while abroad",
        "Formular: Beibehalt der Bewilligung",
        `${APA_FORM}APA_BB`,
      ),
      link(
        "Extending a permit",
        "Verlängerung des Aufenthalts",
        `${APA}/verlaengerung-des-aufenthalts`,
      ),
      link("Fees in the law", "Gebühren im Gesetz", `${LAW}/pdf/2011440000`),
    ],
    words:
      "renew permit extension settlement Niederlassung Daueraufenthalt Verlängerung Ausländerausweis B-Ausweis C-Ausweis permanent residence",
    source: `${APA}/verlaengerung-des-aufenthalts`,
    readOn: "2026-12-26",
  },
  {
    id: "li-passport",
    topic: "everyday",
    title: t("Passport and identity card", "Reisepass und Identitätskarte"),
    office: APA_NAME,
    offices: ["li-auslaender-und-passamt", "li-landespolizei"],
    body: t(
      "Apply in person at the Ausländer- und Passamt in Vaduz; photo, fingerprints and signature are taken there. The card or passport is usually handed over right away. Report a lost or stolen one first.",
      "Stellen Sie den Antrag persönlich beim Ausländer- und Passamt in Vaduz; Foto, Fingerabdrücke und Unterschrift werden dort erfasst. Ausweis oder Pass gibt es in der Regel sofort. Verlust oder Diebstahl zuerst melden.",
    ),
    who: t(
      "Liechtenstein citizens. Children and people under guardianship come with their legal representative.",
      "Liechtensteinische Staatsangehörige. Kinder und Bevormundete kommen mit dem gesetzlichen Vertreter.",
    ),
    bring: [
      t("Your old passport or identity card", "Den alten Pass oder die alte Identitätskarte"),
      t("After a loss: the original loss report", "Nach Verlust: die Verlustanzeige im Original"),
      t(
        "No photo needed; for a child under 2 you can send one online",
        "Kein Foto nötig; für Kinder unter 2 Jahren kann eines online eingereicht werden",
      ),
    ],
    steps: [
      t(
        "Lost: file a loss report, free with the online form, or for CHF 20 at the Ausländer- und Passamt or the Landespolizei.",
        "Verloren: Verlustanzeige erstatten, gratis mit dem Online-Formular oder für Fr. 20 beim Ausländer- und Passamt oder bei der Landespolizei.",
      ),
      t(
        "Stolen: you must report it to the Landespolizei. Abroad, report it to the local police first.",
        "Gestohlen: zwingend Anzeige bei der Landespolizei erstatten. Im Ausland zuerst bei der Polizei vor Ort.",
      ),
      t(
        "Go to the counter in Vaduz with your papers.",
        "Mit den Unterlagen zum Schalter in Vaduz gehen.",
      ),
    ],
    fee: t(
      "Passport: adults CHF 140, children CHF 60. Identity card: adults CHF 65, children CHF 30. Both: CHF 150 and CHF 70. Outside opening hours: CHF 100 more under 18, CHF 200 more from 18.",
      "Pass: Erwachsene Fr. 140, Kinder Fr. 60. Identitätskarte: Erwachsene Fr. 65, Kinder Fr. 30. Beides: Fr. 150 und Fr. 70. Ausserhalb der Öffnungszeiten: unter 18 Fr. 100 mehr, ab 18 Fr. 200 mehr.",
    ),
    time: t(
      "Valid 10 years; 5 years for children under 12",
      "10 Jahre gültig; für Kinder unter 12 Jahren 5 Jahre",
    ),
    links: [
      link("Passport", "Reisepass", `${ID_PAGES}/reisepass/ausstellungsprozess`),
      link("Identity card", "Identitätskarte", `${ID_PAGES}/identitaetskarte/ausstellungsprozess`),
      link(
        "Report a loss online",
        "Verlust online melden",
        "https://formulare.llv.li/formserver_LP/start.do?generalid=LP_VA",
      ),
      link(
        "Report a theft online",
        "Diebstahl online anzeigen",
        "https://formulare.llv.li/formserver_LP/start.do?generalid=LP_DS",
      ),
      link(
        "Passport: prices and validity",
        "Reisepass: Preise und Gültigkeit",
        `${ID_PAGES}/reisepass/preis-und-gueltigkeit`,
      ),
      link(
        "Identity card: prices and validity",
        "Identitätskarte: Preise und Gültigkeit",
        `${ID_PAGES}/identitaetskarte/preis-und-gueltigkeit`,
      ),
    ],
    words:
      "passport ID card lost stolen travel document Pass Ausweis ID verloren gestohlen erneuern Passbüro",
    source: `${ID_PAGES}/reisepass/preis-und-gueltigkeit`,
    readOn: "2026-12-26",
  },
  {
    id: "li-eid",
    topic: "everyday",
    title: t("Electronic identity eID.li", "Elektronische Identität eID.li"),
    office: APA_NAME,
    offices: ["li-auslaender-und-passamt"],
    body: t(
      "Install the eID.li app and register once at the Ausländer- und Passamt, in person or by video. With it you sign in to the national administration's online services, for example at my.llv.li.",
      "Installieren Sie die eID.li-App und registrieren Sie sich einmal beim Ausländer- und Passamt, persönlich oder per Video. Damit melden Sie sich bei den Online-Diensten der Landesverwaltung an, etwa auf my.llv.li.",
    ),
    who: t(
      "Anyone, in Liechtenstein or abroad, with no minimum age. Under 18 and people with a guardian: only in person in Vaduz, with the legal representative.",
      "Alle, im In- und Ausland, ohne Mindestalter. Unter 18 und Personen mit Beistand: nur persönlich in Vaduz mit dem gesetzlichen Vertreter.",
    ),
    bring: [
      t(
        "Your phone with the eID.li app (iOS 16 or Android 11 and later)",
        "Das Handy mit der eID.li-App (ab iOS 16 oder Android 11)",
      ),
      t(
        "Identity card or passport. By video, Liechtenstein and Swiss citizens need the passport.",
        "Identitätskarte oder Pass. Per Video brauchen Liechtensteiner und Schweizer den Pass.",
      ),
    ],
    steps: [
      t(
        "Download the app from the Apple Store or Google Play.",
        "Die App im Apple Store oder bei Google Play herunterladen.",
      ),
      t(
        "Go to the counter in Vaduz, or do the video check at eid.li/videoid (18 and over).",
        "Zum Schalter in Vaduz gehen oder die Video-Identifikation auf eid.li/videoid machen (ab 18).",
      ),
      t(
        "After video: it is usually active the next day, at the latest after 5 days.",
        "Nach dem Video: meist am nächsten Tag aktiv, spätestens nach 5 Tagen.",
      ),
      t(
        "Phone lost: register again. Suspected misuse: have it blocked by phone or at the counter, free.",
        "Handy verloren: neu registrieren. Verdacht auf Missbrauch: telefonisch oder am Schalter gratis sperren lassen.",
      ),
    ],
    fee: t("Free; video check CHF 15", "Gratis; Video-Identifikation Fr. 15"),
    links: [
      link("How to register", "Registrierung", `${EID}/registrierung`),
      link("Video registration", "Video-Identifikation", "https://eid.li/videoid"),
      link("my.llv.li", "my.llv.li", "https://my.llv.li"),
      link("Questions and answers", "Fragen und Antworten", `${EID}/fragen-und-antworten`),
    ],
    words:
      "eID digital identity login online signature app lilog elektronische Identität anmelden Handy",
    source: `${EID}/registrierung`,
    readOn: "2026-12-26",
  },
  {
    id: "li-citizenship",
    topic: "residence",
    title: t("Becoming a Liechtenstein citizen", "Liechtensteiner werden (Einbürgerung)"),
    office: ZSA_NAME,
    offices: ["li-zivilstandsamt"],
    body: t(
      "Start by sending the enquiry form to the Zivilstandsamt (civil registry office). It tells you whether naturalisation is possible and which way, and only then you file the application.",
      "Schicken Sie zuerst das Anfrageformular an das Zivilstandsamt. Es sagt Ihnen, ob und auf welchem Weg eine Einbürgerung möglich ist; erst dann stellen Sie den Antrag.",
    ),
    who: t(
      "Foreign and stateless people who live here with a permit. If you have Liechtenstein ancestors, ask the office: a registration may be possible instead.",
      "Ausländische und staatenlose Personen, die mit Bewilligung hier wohnen. Bei liechtensteinischen Vorfahren beim Amt nachfragen: allenfalls ist eine Registratur möglich.",
    ),
    steps: [
      t(
        "Check your way. Marriage or registered partnership with a citizen: 10 years living here (years after the wedding count double), married 5 years. Long residence: 30 years (years up to age 20 count double). Stateless: 5 years. Ordinary way: 10 years and acceptance by the commune.",
        "Den Weg prüfen. Ehe oder eingetragene Partnerschaft mit einer liechtensteinischen Person: 10 Jahre Wohnsitz (Jahre nach der Heirat zählen doppelt), 5 Jahre verheiratet. Längerer Wohnsitz: 30 Jahre (Jahre bis 20 zählen doppelt). Staatenlose: 5 Jahre. Ordentlich: 10 Jahre und Aufnahme durch die Gemeinde.",
      ),
      t(
        "Meet the general conditions: good conduct and enough means, German, and basic knowledge of the law and the state.",
        "Die allgemeinen Voraussetzungen erfüllen: Leumund und wirtschaftliche Leistungsfähigkeit, Deutsch und Staatskunde.",
      ),
      t(
        "Except for stateless people, be ready to give up your former citizenship.",
        "Ausser bei Staatenlosen: bereit sein, die bisherige Staatsbürgerschaft aufzugeben.",
      ),
      t(
        "Send the enquiry, wait for the answer, then file the application with the papers it lists.",
        "Anfrage senden, Antwort abwarten, dann den Antrag mit den genannten Beilagen einreichen.",
      ),
    ],
    fee: t(
      "A fee set by the government, payable before you get the citizenship certificate",
      "Eine von der Regierung festgesetzte Gebühr, zahlbar vor Aushändigung der Bürgerurkunde",
    ),
    next: t(
      "The office checks the application with other bodies; in the ordinary way the commune, the government, the Landtag (parliament) and the Prince decide. It gives no news on the progress; it contacts you.",
      "Das Amt klärt den Antrag mit weiteren Stellen ab; im ordentlichen Verfahren entscheiden Gemeinde, Regierung, Landtag und Landesfürst. Über den Stand gibt es keine Auskunft; das Amt meldet sich.",
    ),
    links: [
      link("Naturalisation and forms", "Einbürgerung und Formulare", `${ZSA}/einbuergerung`),
      link(
        "Conditions at a glance (PDF)",
        "Voraussetzungen im Überblick (PDF)",
        "https://www.llv.li/serviceportal2/amtsstellen/zivilstandsamt/einbuergerungsverfahrenvoraussetzungenausschlussgruende.pdf",
      ),
      link("Citizenship Act", "Bürgerrechtsgesetz", `${LAW}/pdf/1960023000`),
    ],
    words:
      "naturalisation citizenship nationality passport Einbürgerung Staatsbürgerschaft Bürgerrecht Liechtensteiner werden Staatsangehörigkeit",
    source: `${ZSA}/einbuergerung`,
    readOn: "2026-12-26",
  },
  {
    id: "li-birth",
    topic: "family",
    title: t(
      "A birth: registration, name, recognising a child",
      "Geburt: Meldung, Name, Vaterschaft anerkennen",
    ),
    office: "Zivilstandsamt, Amt für Soziale Dienste",
    offices: ["li-zivilstandsamt", "li-amt-fuer-soziale-dienste"],
    body: t(
      "The law says a birth is reported within three days; in a hospital the hospital must report it. If you are not married, the father recognises the child at the Amt für Soziale Dienste (social services office).",
      "Laut Gesetz wird eine Geburt innert drei Tagen angezeigt; im Spital muss das Spital sie melden. Sind die Eltern nicht verheiratet, anerkennt der Vater das Kind beim Amt für Soziale Dienste.",
    ),
    who: t(
      "Parents of a child born in Liechtenstein, or abroad if they are from or live in Liechtenstein.",
      "Eltern eines Kindes, das in Liechtenstein geboren ist, oder im Ausland, wenn sie aus Liechtenstein sind oder dort wohnen.",
    ),
    steps: [
      t(
        "Home birth: hand in the birth notice, signed by the midwife and the parents, at the Zivilstandsamt.",
        "Hausgeburt: die Geburtsanzeige, von Hebamme und Eltern unterschrieben, beim Zivilstandsamt abgeben.",
      ),
      t(
        "Born abroad (except Chur, Walenstadt, Grabs, Feldkirch): report it in person with the original birth certificate.",
        "Im Ausland geboren (ausser Chur, Walenstadt, Grabs, Feldkirch): persönlich melden, mit der Geburtsurkunde im Original.",
      ),
      t(
        "Give the first name with the notice, at the latest within one month. Married parents choose together; otherwise the mother.",
        "Den Vornamen mit der Anzeige mitteilen, spätestens innert einem Monat. Verheiratete wählen gemeinsam, sonst die Mutter.",
      ),
      t(
        "Not married: the father declares paternity with passport or ID. You can also ask there for joint custody after the birth and for a maintenance agreement.",
        "Nicht verheiratet: der Vater erklärt die Vaterschaft mit Pass oder ID. Dort kann nach der Geburt auch die gemeinsame Obsorge und eine Unterhaltsregelung beantragt werden.",
      ),
      t(
        "Register the child with your health insurer and apply for family allowances.",
        "Das Kind bei der Krankenkasse anmelden und die Familienzulagen beantragen.",
      ),
    ],
    fee: t("Recognising paternity is free", "Die Vaterschaftsanerkennung ist gebührenfrei"),
    next: t(
      "The Landgericht (court) approves the recognition, in about 10 days. The mother can object in court within two years.",
      "Das Landgericht genehmigt das Anerkenntnis, in etwa 10 Tagen. Die Mutter kann innert zwei Jahren bei Gericht Widerspruch einlegen.",
    ),
    links: [
      link(
        "Reporting a birth",
        "Geburt anzeigen",
        `${LLV}/privatpersonen/schwangerschaft-und-geburt/geburt/anzeigepflicht-und-anzeigerecht`,
      ),
      link(
        "Recognising paternity",
        "Vaterschaft anerkennen",
        `${LLV}/privatpersonen/familie-ehe-partnerschaft/trennung-mit-kind/anerkennung-der-vaterschaft`,
      ),
      link(
        "The child's family name",
        "Familienname des Kindes",
        `${LLV}/privatpersonen/schwangerschaft-und-geburt/geburt/familienname-des-kindes`,
      ),
      link(
        "Law on reporting (PGR Art. 90)",
        "Meldefrist im Gesetz (PGR Art. 90)",
        `${LAW}/pdf/1926004000`,
      ),
    ],
    words:
      "birth baby newborn paternity father name Geburt Baby Vaterschaft Anerkennung Vorname Obsorge Geburtsurkunde",
    source: `${LLV}/privatpersonen/schwangerschaft-und-geburt/geburt/anzeigepflicht-und-anzeigerecht`,
    readOn: "2026-12-26",
  },
  {
    id: "li-marry",
    topic: "family",
    title: t("Getting married", "Heiraten"),
    office: ZSA_NAME,
    offices: ["li-zivilstandsamt"],
    body: t(
      "Make an appointment at the Zivilstandsamt in Vaduz and hand in the original papers at the earliest 6 months and at the latest 3 weeks before the wedding date. The wedding date is fixed at the appointment for the public notice (Eheverkündigung).",
      "Vereinbaren Sie einen Termin beim Zivilstandsamt in Vaduz und reichen Sie die Originaldokumente frühestens 6 Monate und spätestens 3 Wochen vor dem Heiratstermin ein. Der Trauungstermin wird beim Termin zur Eheverkündigung festgelegt.",
    ),
    who: t(
      "Both at least 18 (a court can make exceptions), and at least one must be a Liechtenstein citizen or live here. Two foreigners living abroad cannot marry here. Same-sex couples can marry.",
      "Beide mindestens 18 (das Gericht kann Ausnahmen bewilligen), und mindestens eine Person ist liechtensteinisch oder wohnt hier. Zwei Ausländer mit Wohnsitz im Ausland können hier nicht heiraten. Gleichgeschlechtliche Paare können heiraten.",
    ),
    bring: [
      t(
        "Liechtenstein citizens: the original confirmation of residence from the commune",
        "Liechtensteiner: die Wohnsitzbestätigung der Gemeinde im Original",
      ),
      t(
        "Foreign papers (EU/EEA and others): not older than 6 months; if not in German or English, translated into German by a recognised office",
        "Ausländische Dokumente (EU/EWR und andere): nicht älter als 6 Monate; wenn nicht deutsch oder englisch, von einem anerkannten Büro ins Deutsche übersetzt",
      ),
      t(
        "Which papers you need depends on your citizenship and civil status: ask early",
        "Welche Dokumente nötig sind, hängt von Staatsangehörigkeit und Zivilstand ab: früh nachfragen",
      ),
    ],
    steps: [
      t(
        "Ask the office which papers you need. Third-country citizens must first make a marriage promise at a Swiss representation abroad.",
        "Beim Amt fragen, welche Dokumente nötig sind. Drittstaatsangehörige geben zuerst bei einer Schweizer Vertretung im Ausland ein Eheversprechen ab.",
      ),
      t(
        "Sign the request for the public notice. It is posted for 14 days.",
        "Das Verkündungsgesuch unterschreiben. Die Verkündung hängt 14 Tage aus.",
      ),
      t(
        "Marry at the office in Vaduz, usually Wednesday or Friday, with two adult witnesses. The ceremony is in German; bring an interpreter if needed.",
        "Im Zivilstandsamt Vaduz heiraten, in der Regel mittwochs oder freitags, mit zwei volljährigen Trauzeugen. Die Trauung ist auf Deutsch; bei Bedarf einen Dolmetscher beiziehen.",
      ),
      t(
        "A church wedding comes after the civil one.",
        "Die kirchliche Trauung kommt erst nach der zivilen.",
      ),
    ],
    time: t(
      "Extra wedding days in 2027: 27 April, 27 July, 27 September",
      "Sondertage 2027: 27. April, 27. Juli, 27. September",
    ),
    links: [
      link("Book an appointment", "Termin buchen", "https://book.calenso.com/llv-zsa"),
      link("Marriage", "Heirat", `${ZSA}/heirat`),
      link("Papers needed", "Erforderliche Dokumente", `${MARRIAGE}/erforderliche-dokumente`),
      link("The ceremony", "Die Trauung", `${MARRIAGE}/trauung`),
    ],
    words:
      "marriage wedding marry partnership spouse Heirat Hochzeit Trauung Eheschliessung Standesamt Partnerschaft",
    source: `${MARRIAGE}/erforderliche-dokumente`,
    readOn: "2026-12-26",
  },
  {
    id: "li-divorce",
    topic: "family",
    title: t("Separation and divorce", "Trennung und Scheidung"),
    office: "Fürstliches Landgericht",
    offices: ["li-landgericht"],
    body: t(
      "Divorce and legal separation go to the Landgericht (court) in Vaduz. If you both agree, you can file together once you have been married for one year.",
      "Scheidung und Trennung laufen beim Landgericht in Vaduz. Sind Sie sich einig, können Sie nach einem Jahr Ehe gemeinsam das Begehren stellen.",
    ),
    who: t(
      "Married people. Either spouse, or both together.",
      "Verheiratete, einzeln oder gemeinsam.",
    ),
    steps: [
      t(
        "Get information: the court trainees explain the law and procedure free in simple cases.",
        "Sich informieren: Die Gerichtspraktikanten erklären in einfachen Fällen kostenlos das Recht und den Ablauf.",
      ),
      t(
        "Both agree: file together, ideally with a full agreement on maintenance, the home, household goods, money, pensions and children, plus proof. The court hears you.",
        "Beide einig: gemeinsam einreichen, am besten mit vollständiger Vereinbarung über Unterhalt, Wohnung, Hausrat, Vermögen, Vorsorge und Kinder samt Belegen. Das Gericht hört Sie an.",
      ),
      t(
        "Only one wants it: you can sue after three years of living apart, or earlier if staying married cannot be expected of you for serious reasons mainly caused by the other.",
        "Nur eine Person will: Klage nach drei Jahren Getrenntleben, oder früher, wenn die Fortsetzung der Ehe aus erheblichen, überwiegend vom anderen verursachten Gründen unzumutbar ist.",
      ),
      t(
        "Separation (the marriage stays) has the same conditions and procedure.",
        "Die Trennung (die Ehe bleibt bestehen) hat dieselben Voraussetzungen und dasselbe Verfahren.",
      ),
    ],
    links: [
      link(
        "Separation and divorce",
        "Trennung und Scheidung",
        `${LLV}/privatpersonen/familie-ehe-partnerschaft/scheidung-und-aufhebung/trennung-scheidung`,
      ),
      link(
        "Court contact and hours",
        "Kontakt und Öffnungszeiten des Gerichts",
        "https://www.gerichte.li/kontakt-oeffnungszeiten",
      ),
      link("Marriage Act", "Ehegesetz", `${LAW}/pdf/1974020000`),
    ],
    words:
      "divorce separation split up custody alimony Scheidung Trennung Unterhalt Obsorge Ehe Auflösung",
    source: `${LAW}/pdf/1974020000`,
    readOn: "2026-12-26",
  },
  {
    id: "li-death",
    topic: "family",
    title: t("When someone dies", "Todesfall"),
    office: "Zivilstandsamt, Gemeinde, Landgericht",
    offices: ["li-zivilstandsamt", "li-landgericht"],
    body: t(
      "Get the doctor to write the death certificate and report the death to the Zivilstandsamt: the law gives one day. Arrange the funeral with the parish and the commune.",
      "Lassen Sie den Arzt den Todesschein ausstellen und melden Sie den Tod dem Zivilstandsamt: Das Gesetz gibt dafür einen Tag. Die Bestattung regeln Sie mit Pfarramt und Gemeinde.",
    ),
    who: t(
      "The family: the head of the family first, then the spouse or registered partner, then the nearest relative on the spot.",
      "Die Angehörigen: zuerst das Familienhaupt, dann Ehegatte oder eingetragene Partnerperson, dann die nächstverwandte Person vor Ort.",
    ),
    steps: [
      t(
        "Call a doctor, then report to the Zivilstandsamt.",
        "Einen Arzt rufen, dann beim Zivilstandsamt melden.",
      ),
      t(
        "Contact a funeral service, and the parish office to set the funeral. Other faiths also contact their own community.",
        "Ein Bestattungsinstitut beauftragen und beim Pfarramt die Bestattung festlegen. Andere Glaubensgemeinschaften wenden sich zusätzlich an ihre Stellen.",
      ),
      t(
        "For the grave, contact the commune (in Vaduz: the Werkbetrieb).",
        "Für das Grab die Gemeinde kontaktieren (in Vaduz: den Werkbetrieb).",
      ),
      t(
        "Estate (Verlassenschaft): the commune records the death for the court. Have any will, inheritance contracts, a list of assets and debts and the funeral bills ready.",
        "Verlassenschaft: Die Gemeinde nimmt den Todesfall für das Gericht auf. Testament, Erbverträge, Vermögen und Schulden sowie die Begräbnisrechnungen bereithalten.",
      ),
      t(
        "Death abroad: send the original death certificate to the Zivilstandsamt.",
        "Tod im Ausland: den Todesschein im Original an das Zivilstandsamt schicken.",
      ),
    ],
    time: t(
      "Report within one day (the day of death does not count)",
      "Meldung innert einem Tag (der Todestag zählt nicht)",
    ),
    next: t(
      "The Landgericht opens the estate proceedings on its own; you do not need to apply.",
      "Das Landgericht leitet das Verlassenschaftsverfahren von Amts wegen ein; ein Gesuch ist nicht nötig.",
    ),
    links: [
      link(
        "What to do in Vaduz",
        "Ablauf in Vaduz",
        "https://www.vaduz.li/soziales-wirtschaft/todesfall",
      ),
      link(
        "Funeral",
        "Beerdigung",
        `${LLV}/privatpersonen/sterbefall-und-nachlass/sterbefall/beerdigung`,
      ),
      link(
        "Death abroad",
        "Todesfall im Ausland",
        `${LLV}/privatpersonen/sterbefall-und-nachlass/sterbefall/todesfall-im-ausland`,
      ),
      link(
        "Estate proceedings in the law",
        "Verlassenschaftsverfahren im Gesetz",
        `${LAW}/pdf/2010454000`,
      ),
      link("Reporting period (PGR Art. 97)", "Meldefrist (PGR Art. 97)", `${LAW}/pdf/1926004000`),
    ],
    words:
      "death died funeral burial inheritance will heirs Todesfall Tod Beerdigung Erbe Nachlass Verlassenschaft Testament",
    source: `${LAW}/pdf/1926004000`,
    readOn: "2026-12-26",
  },
  {
    id: "li-driving-licence",
    topic: "everyday",
    title: t(
      "Driving licence: exchange, learning, checks",
      "Führerausweis: umtauschen, lernen, Kontrolle",
    ),
    office: ASV_NAME,
    offices: ["li-strassenverkehr"],
    body: t(
      "EU and EEA licences stay valid; hand in a copy. A Swiss licence must be exchanged within 14 days of moving here; other foreign licences no longer count after 12 months of living here.",
      "Ausweise aus EU und EWR bleiben gültig; geben Sie eine Kopie ab. Ein Schweizer Ausweis muss innert 14 Tagen ab Wohnsitznahme umgetauscht werden; andere ausländische gelten nach 12 Monaten Wohnsitz nicht mehr.",
    ),
    who: t(
      "Everyone who lives here and drives. Professional drivers with a non-EEA, non-Swiss licence may need a Liechtenstein one at once.",
      "Alle, die hier wohnen und fahren. Berufsfahrer mit einem Ausweis von ausserhalb EWR und Schweiz brauchen allenfalls sofort einen liechtensteinischen.",
    ),
    steps: [
      t(
        "Exchange: send the form with the eye test and your original licence; licences from some countries need a German translation and a test drive.",
        "Umtausch: Gesuch mit Sehtest und den Ausweis im Original einreichen; aus manchen Ländern braucht es eine deutsche Übersetzung und eine Kontrollfahrt.",
      ),
      t(
        "Learning: take the first-aid course (valid 6 years) and the eye test, then send the learner's permit form by post, at the earliest one month before the minimum age.",
        "Lernen: Nothelferkurs (6 Jahre gültig) und Sehtest machen, dann das Gesuch um Lernfahrausweis per Post senden, frühestens einen Monat vor dem Mindestalter.",
      ),
      t(
        "Pass the theory test, then the practical test. From 1 January 2027 the traffic course (VKU) must be done before the theory test, and first aid and eye test are recorded digitally.",
        "Theorieprüfung, dann praktische Prüfung bestehen. Ab 1. Januar 2027 kommt der Verkehrskundeunterricht vor der Theorieprüfung; Nothilfekurs und Sehtest werden digital erfasst.",
      ),
      t(
        "From age 75, and after a serious illness or accident: a medical check by an approved doctor.",
        "Ab 75 und nach schwerer Krankheit oder Unfall: Untersuchung bei einem Vertrauensarzt.",
      ),
      t(
        "Lost licence: report the loss to the office before asking for a new one.",
        "Ausweis verloren: zuerst Verlustanzeige beim Amt, dann neuen beantragen.",
      ),
    ],
    fee: t(
      "Medical check CHF 120, paid to the doctor",
      "Kontrolluntersuchung Fr. 120, direkt an den Arzt",
    ),
    links: [
      link("Forms", "Formulare", `${ASV}/fuehrerschein/formulare`),
      link(
        "Exchange a foreign licence",
        "Ausländischen Ausweis umschreiben",
        `${ASV}/fuehrerschein/umschreibung-auslaendischer-fuehrerschein`,
      ),
      link("Learner's permit", "Lernfahrausweis", `${ASV}/fuehrerschein/lernfahrausweis`),
      link(
        "Theory test and 2027 changes",
        "Theorieprüfung und Neuerungen 2027",
        `${ASV}/fuehrerschein/theoriepruefung`,
      ),
      link("12-month rule (VZV)", "12-Monats-Regel (VZV)", `${LAW}/pdf/1978020000`),
    ],
    words:
      "driving licence driver's license exchange learner Führerschein Fahrausweis Lernfahrausweis Fahrprüfung Theorie umtauschen",
    source: `${ASV}/fuehrerschein/umschreibung-auslaendischer-fuehrerschein`,
    readOn: "2026-12-26",
  },
  {
    id: "li-car",
    topic: "everyday",
    title: t(
      "Registering a car, plates, inspection, tax",
      "Fahrzeug einlösen, Kontrollschilder, Prüfung, Steuer",
    ),
    office: ASV_NAME,
    offices: ["li-strassenverkehr"],
    body: t(
      "Send the papers to the Amt für Strassenverkehr by post or go to the counter. By post they are processed the day they arrive; you usually get everything back the next working day.",
      "Schicken Sie die Unterlagen per Post ans Amt für Strassenverkehr oder gehen Sie an den Schalter. Per Post werden sie am Eingangstag bearbeitet; in der Regel haben Sie alles am nächsten Arbeitstag zurück.",
    ),
    who: t(
      "Anyone registering a vehicle. L permit holders, and third-country citizens who have had their B permit for less than two years, get time-limited plates.",
      "Alle, die ein Fahrzeug einlösen. Mit Bewilligung L und als Drittstaatsangehörige mit B seit weniger als zwei Jahren gibt es befristete Schilder.",
    ),
    bring: [
      t(
        "Vehicle registration document (new car: form 13.20)",
        "Fahrzeugausweis (Neuwagen: Formular 13.20)",
      ),
      t(
        "Electronic insurance proof (eVn) from your insurer",
        "Elektronischen Versicherungsnachweis (eVn)",
      ),
      t(
        "Other papers if needed, for example for wheels or a tow bar",
        "Weitere Unterlagen, etwa für Felgen oder Anhängekupplung",
      ),
    ],
    steps: [
      t(
        "Imported car: read the import leaflet and clear customs (Swiss customs office BAZG).",
        "Importiertes Fahrzeug: Merkblatt Fahrzeugimport lesen und beim Bundesamt für Zoll (BAZG) verzollen.",
      ),
      t(
        "Send the form with the papers, or go to the counter. You get an invoice.",
        "Versandformular mit den Unterlagen schicken oder zum Schalter. Die Gebühr kommt per Rechnung.",
      ),
      t(
        "Changing cars with your plates: you may drive the new one from the day you post the papers, in Liechtenstein and Switzerland, for at most 30 days, with the temporary permission in the car.",
        "Fahrzeugwechsel mit eigenen Schildern: Ab dem Tag der Postaufgabe darf man in Liechtenstein und der Schweiz höchstens 30 Tage fahren, mit der vorläufigen Verkehrsberechtigung im Fahrzeug.",
      ),
      t(
        "Inspection (cars): first 4 years after first registration, then every 2 years.",
        "Prüfung (Personenwagen): erstmals 4 Jahre nach der ersten Inverkehrsetzung, dann alle 2 Jahre.",
      ),
      t(
        "Not driving: hand in the plates to stop tax and insurance, for up to one year.",
        "Nicht in Gebrauch: Schilder deponieren, dann ruhen Steuer und Versicherung, höchstens ein Jahr.",
      ),
    ],
    fee: t(
      "Storing plates CHF 50 (motorcycle, trailer CHF 30); new plate CHF 25, pair CHF 40. Tax depends on total weight; motorcycles on engine size.",
      "Schilder deponieren Fr. 50 (Motorrad, Anhänger Fr. 30); neues Schild Fr. 25, Paar Fr. 40. Die Steuer richtet sich nach dem Gesamtgewicht, bei Motorrädern nach dem Hubraum.",
    ),
    links: [
      link("Online counter", "Online-Schalter", `${ASV}/online-schalter`),
      link("Registering a vehicle", "Fahrzeugzulassung", `${ASV}/fahrzeuge/fahrzeugzulassung`),
      link("Vehicle tax", "Motorfahrzeugsteuer", `${ASV}/fahrzeuge/steuern`),
      link(
        "Inspection intervals",
        "Prüfintervalle",
        `${ASV}/fahrzeuge/fahrzeugpruefung-technik/periodische-fahrzeugpruefung`,
      ),
      link("Importing a car", "Direktimport", `${ASV}/fahrzeuge/direktimporte`),
    ],
    words:
      "car motorbike number plates MOT inspection road tax register vehicle Auto Kontrollschild Nummernschild einlösen MFK Fahrzeugsteuer",
    source: `${ASV}/fahrzeuge/fahrzeugzulassung`,
    readOn: "2026-12-26",
  },
  {
    id: "li-building-permit",
    topic: "home",
    title: t("Building or converting: permit", "Bauen oder umbauen: Baubewilligung"),
    office: "Amt für Hochbau und Raumplanung",
    offices: ["li-amt-fuer-hochbau-und-raumplanung"],
    body: t(
      "New buildings, conversions, demolition and changes of use need a building permit (Baubewilligung); some small works only need a notice (Bauanzeige). Submit it before you start, online through eBaugesuchLI with your eID.li.",
      "Neubau, Umbau, Abbruch und Nutzungsänderungen brauchen eine Baubewilligung; für manche kleinen Arbeiten genügt eine Bauanzeige. Reichen Sie vor Baubeginn ein, online über eBaugesuchLI mit der eID.li.",
    ),
    who: t(
      "Owners and builders, or the architect they give access to.",
      "Bauherrschaft oder die Architekten, denen sie Zugriff gibt.",
    ),
    steps: [
      t(
        "Check which you need. A notice is enough, for example, for small outbuildings over 6 and up to 25 m² (at most 3 m high if new), solar panels and renovating the outside.",
        "Klären, was nötig ist. Eine Anzeige genügt etwa für Klein- und Anbauten über 6 bis 25 m² (Neubauten höchstens 3 m hoch), Solaranlagen und Renovationen der Aussenhülle.",
      ),
      t(
        "For a large or complex project you can first ask for a preliminary ruling.",
        "Bei grösseren oder komplexen Vorhaben zuerst eine Vorprüfung beantragen.",
      ),
      t(
        "Submit on eBaugesuchLI. Private persons without eID can hand in the signed paper form plus a PDF.",
        "Auf eBaugesuchLI einreichen. Privatpersonen ohne eID reichen das unterschriebene Papierformular und ein PDF ein.",
      ),
      t(
        "The authority tells the neighbours, who have 14 days to object in writing.",
        "Die Baubehörde benachrichtigt die Nachbarn; sie haben 14 Tage für eine schriftliche Einsprache.",
      ),
    ],
    links: [
      link("eBaugesuchLI", "eBaugesuchLI", "https://www.ebaugesuch.li/"),
      link(
        "Building permit",
        "Baubewilligung",
        `${LLV}/privatpersonen/bauen-und-wohnen/baubewilligung-ebaugesuch`,
      ),
      link(
        "Paper application",
        "Gesuch auf Papier",
        `${LLV}/landesverwaltung/amt-fuer-hochbau-und-raumplanung/baurecht-und-brandschutz/baubewilligung-allgemein`,
      ),
      link("Building Act", "Baugesetz", `${LAW}/pdf/2009044000`),
    ],
    words:
      "building permit planning construction renovation extension demolition house Baugesuch Baubewilligung Umbau Anbau Abbruch Solaranlage",
    source: `${LLV}/privatpersonen/bauen-und-wohnen/baubewilligung-ebaugesuch`,
    readOn: "2026-12-26",
  },
  {
    id: "li-school",
    topic: "family",
    title: t("Kindergarten, school and childcare", "Kindergarten, Schule und Kinderbetreuung"),
    office: "Schulamt, Schulleitung der Wohngemeinde, Amt für Soziale Dienste",
    offices: ["li-schulamt", "li-amt-fuer-soziale-dienste"],
    body: t(
      "Children can start kindergarten at four; parents get a letter with the enrolment form at the end of February. Return it to the school head of your commune by the enrolment date.",
      "Kinder können mit vier Jahren in den Kindergarten; Ende Februar erhalten die Eltern einen Brief mit dem Einschreibungsformular. Senden Sie es bis zum Termin an die Schulleitung der Wohngemeinde.",
    ),
    who: t(
      "Children living here with a valid residence permit. Kindergarten usually lasts two years; the second is compulsory for children whose mother tongue is not German. Primary school takes children who are six by the end of June.",
      "Kinder mit gültiger Aufenthaltsbewilligung. Der Kindergarten dauert in der Regel zwei Jahre; das zweite ist für Kinder mit nichtdeutscher Muttersprache obligatorisch. In die Primarschule kommt, wer bis Ende Juni sechs ist.",
    ),
    steps: [
      t(
        "Fill in the enrolment form and return it in time.",
        "Das Einschreibungsformular ausfüllen und rechtzeitig abgeben.",
      ),
      t(
        "Coming from abroad: German-speaking children register with the school head (secondary level: ask the Schulamt); others register at the Schulamt.",
        "Zuzug aus dem Ausland: deutschsprachige Kinder bei der Schulleitung anmelden (Sekundarstufe: beim Schulamt melden), fremdsprachige beim Schulamt.",
      ),
      t(
        "Working parents who need daycare or a childminder: ask the Amt für Soziale Dienste for help with the costs.",
        "Berufstätige Eltern mit Tagesstätte oder Tagesmutter: beim Amt für Soziale Dienste Unterstützung an die Kosten beantragen.",
      ),
    ],
    fee: t(
      "Public kindergarten and primary school are free. With childcare support, you pay by income, from CHF 150 per child and month.",
      "Öffentlicher Kindergarten und Primarschule sind unentgeltlich. Mit Unterstützung zahlen Sie für die Betreuung je nach Einkommen ab Fr. 150 pro Kind und Monat.",
    ),
    next: t(
      "From 1 January 2027 to 31 December 2029 a pilot, Kita für Alle, lets daycare centres ask for extra money for children who need more support.",
      "Vom 1. Januar 2027 bis 31. Dezember 2029 läuft das Pilotprojekt Kita für Alle: Kitas können für Kinder mit erhöhtem Unterstützungsbedarf Sonderbeiträge beantragen.",
    ),
    links: [
      link("Kindergarten", "Kindergarten", `${SCHOOL}/bildungswesen-schularten/kindergarten`),
      link("Primary school", "Primarschule", `${SCHOOL}/bildungswesen-schularten/primarschule`),
      link(
        "Moving and school",
        "Schule beim Wohnortwechsel",
        `${SCHOOL}/schuelerinnen-und-schueler/vorgehen-bei-wohnortswechsel`,
      ),
      link(
        "Help with childcare costs",
        "Finanzierung der Kinderbetreuung",
        `${LLV}/privatpersonen/kinder-und-jugendliche/finanzierung-der-kinderbetreuung`,
      ),
    ],
    words:
      "school kindergarten daycare nursery enrol childminder Schule Kita Tagesmutter Einschulung Betreuung Kinderbetreuung",
    source: `${SCHOOL}/bildungswesen-schularten/kindergarten`,
    readOn: "2026-12-26",
  },
  {
    id: "li-vote",
    topic: "everyday",
    title: t("Voting, elections and petitions", "Wahlen, Abstimmungen und Petitionen"),
    office: "Gemeinde, Regierungskanzlei",
    offices: ["li-regierungskanzlei"],
    body: t(
      "You get the voting papers by post and can vote at the polling station or by post. A postal vote must reach the commune before the polling station opens on the first voting day (Friday).",
      "Die Stimmunterlagen kommen per Post; Sie stimmen an der Urne oder brieflich ab. Briefliche Stimmen müssen vor Öffnung des Lokals am ersten Abstimmungstag (Freitag) bei der Gemeinde sein.",
    ),
    who: t(
      "National matters: Liechtenstein citizens aged 18 or over who live in the country and have not been excluded from voting.",
      "Landesangelegenheiten: liechtensteinische Staatsangehörige ab 18 mit Wohnsitz im Land, die nicht vom Stimmrecht ausgeschlossen sind.",
    ),
    steps: [
      t(
        "Put the ballot in the voting envelope and close it.",
        "Den Stimmzettel in das Stimmkuvert legen und verschliessen.",
      ),
      t(
        "Sign the declaration on the back of the voting card.",
        "Die Erklärung auf der Rückseite der Stimmkarte unterschreiben.",
      ),
      t(
        "Send both back in the window envelope it came in: stamp it and post it, or hand it in at the commune office.",
        "Beides im Fensterkuvert zurücksenden: frankiert per Post oder bei der Gemeindekanzlei abgeben.",
      ),
      t(
        "Temporarily abroad: ask your commune in writing, at the latest three weeks before, to send the papers there.",
        "Vorübergehend im Ausland: spätestens drei Wochen vorher schriftlich bei der Gemeinde die Zustellung verlangen.",
      ),
      t(
        "Petition to the Landtag: write and sign it and give it to the parliament's office (Parlamentsdienst) seven days before the sitting. It is only discussed further if a member raises it.",
        "Petition an den Landtag: schriftlich und unterzeichnet sieben Tage vor der Sitzung beim Parlamentsdienst einreichen. Weiter behandelt wird sie nur, wenn ein Mitglied sie vorbringt.",
      ),
    ],
    time: t(
      "Next elections: commune elections on 14 March 2027",
      "Nächste Wahl: Gemeindewahlen am 14. März 2027",
    ),
    next: t(
      "1000 eligible voters can also start a law initiative, or within 30 days a referendum against a law the Landtag passed.",
      "1000 Stimmberechtigte können zudem eine Gesetzesinitiative ergreifen oder innert 30 Tagen das Referendum gegen ein Gesetz des Landtags.",
    ),
    links: [
      link("Postal voting", "Briefwahl", `${POLITICS}/briefwahl`),
      link(
        "Voting and election dates",
        "Wahl- und Abstimmungstermine",
        `${POLITICS}/wahl--und-abstimmungstermine`,
      ),
      link(
        "Rules of the Landtag (petitions, Art. 50)",
        "Geschäftsordnung des Landtags (Petition, Art. 50)",
        "https://www.landtag.li/files/attachments/Geschaeftsordnung-Landtag-liechtenstein.pdf",
      ),
      link("Constitution", "Verfassung", `${LAW}/pdf/1921015000`),
    ],
    words:
      "vote election ballot referendum initiative petition Abstimmung Wahl Stimmrecht Briefwahl Gemeindewahlen Unterschriften",
    source: `${POLITICS}/briefwahl`,
    readOn: "2026-12-26",
  },
  {
    id: "li-criminal-record",
    topic: "everyday",
    title: t("Criminal record extract", "Strafregisterbescheinigung"),
    office: "Fürstliches Landgericht",
    offices: ["li-landgericht"],
    body: t(
      "Order the Strafregisterbescheinigung online from the Landgericht and sign with eID.li. Without eID, go to the court's counter in person.",
      "Bestellen Sie die Strafregisterbescheinigung online beim Landgericht und unterschreiben Sie mit der eID.li. Ohne eID gehen Sie persönlich an den Schalter.",
    ),
    who: t(
      "Any person, for private or business use.",
      "Jede natürliche Person, für private oder geschäftliche Zwecke.",
    ),
    steps: [
      t(
        "Fill in the online form, sign it and send it.",
        "Das Online-Formular ausfüllen, unterschreiben und absenden.",
      ),
      t("Pay in advance.", "Die Gebühr im Voraus bezahlen."),
      t(
        "For an authority abroad, first check if you need an apostille (ask the Regierungskanzlei).",
        "Für eine Behörde im Ausland vorher klären, ob eine Apostille nötig ist (Regierungskanzlei).",
      ),
    ],
    fee: t("CHF 20", "Fr. 20"),
    next: t(
      "It comes as an electronically signed PDF that you can use several times as an original.",
      "Sie erhalten ein elektronisch signiertes PDF, das mehrmals als Original verwendet werden kann.",
    ),
    links: [
      link(
        "Order online",
        "Online bestellen",
        `${LLV}/online-services/strafregisterbescheinigung-bestellung-30949`,
      ),
      link(
        "Court contact and hours",
        "Kontakt und Öffnungszeiten des Gerichts",
        "https://www.gerichte.li/kontakt-oeffnungszeiten",
      ),
    ],
    words:
      "criminal record police check certificate of good conduct Strafregisterauszug Leumund Führungszeugnis Vorstrafen",
    source: `${LLV}/online-services/strafregisterbescheinigung-bestellung-30949`,
    readOn: "2026-12-26",
  },
  {
    id: "li-emergency",
    topic: "everyday",
    title: t("Emergency and help after violence", "Notfall und Hilfe nach Gewalt"),
    office: "Landespolizei, Opferhilfestelle, Frauenhaus Liechtenstein",
    offices: ["li-landespolizei", "li-opferhilfestelle"],
    body: t(
      "In danger now, call the police on 117, an ambulance on 144, the fire brigade on 118 or 112. After violence, the Opferhilfestelle (victim support) helps free and confidentially, and the Frauenhaus (women's shelter) answers day and night on +423 380 02 03.",
      "Bei akuter Gefahr rufen Sie die Polizei 117, die Rettung 144, die Feuerwehr 118 oder 112. Nach Gewalt hilft die Opferhilfestelle kostenlos und vertraulich, und das Frauenhaus ist Tag und Nacht unter +423 380 02 03 erreichbar.",
    ),
    who: t(
      "Everyone. Victim support is for people hurt by a crime, also in traffic, and their close relatives. The Frauenhaus is for women and their children, whatever their nationality or money.",
      "Alle. Die Opferhilfe ist für Personen, die durch eine Straftat verletzt wurden, auch im Verkehr, und ihre nahen Angehörigen. Das Frauenhaus ist für Frauen und ihre Kinder, unabhängig von Nationalität und Geld.",
    ),
    steps: [
      t(
        "Emergency: police 117, ambulance 144, fire 118, European number 112.",
        "Notfall: Polizei 117, Rettung 144, Feuerwehr 118, Euro-Notruf 112.",
      ),
      t(
        "Victim support: +423 236 76 96, Monday to Thursday 08:00 to 12:00, or info.ohs@llv.li.",
        "Opferhilfestelle: +423 236 76 96, Montag bis Donnerstag 08.00 bis 12.00 Uhr, oder info.ohs@llv.li.",
      ),
      t(
        "Someone to talk to: adults 143, children and young people 147.",
        "Jemanden zum Reden: Erwachsene 143, Kinder und Jugendliche 147.",
      ),
      t(
        "Injuries from violence at home can be recorded as evidence, without reporting, by Forensic Nursing at the Landesspital: +423 235 44 16.",
        "Verletzungen nach häuslicher Gewalt können ohne Anzeige beim Forensic Nursing des Landesspitals festgehalten werden: +423 235 44 16.",
      ),
      t(
        "Sexual violence: within three days go to the immediate help at Kantonsspital St. Gallen, +41 71 494 94 94. Do not shower first.",
        "Sexuelle Gewalt: innert drei Tagen zur Soforthilfe im Kantonsspital St. Gallen, +41 71 494 94 94. Vorher nicht duschen.",
      ),
    ],
    links: [
      link("Emergency contacts", "Notfallnummern", "https://opferhilfe.li/notfallnummern/"),
      link("Victim support", "Opferhilfestelle", "https://opferhilfe.li/kontakt/"),
      link("Frauenhaus", "Frauenhaus", "https://www.frauenhaus.li/"),
      link("Police", "Landespolizei", "https://www.landespolizei.li/"),
      link(
        "Psychiatric and psychological help",
        "Psychiatrisch-psychologische Hilfe",
        `${LLV}/privatpersonen/notfall-und-katastrophenfall/soziale-und-finanzielle-hilfe/psychiatrischpsychologische-hilfe`,
      ),
    ],
    words:
      "police ambulance fire violence abuse assault help crisis Notruf Polizei Gewalt Opferhilfe Frauenhaus Notfall Krise",
    source: "https://opferhilfe.li/notfallnummern/",
    readOn: "2026-12-26",
  },
];

export const LIFE_OFFICES: readonly Office[] = [
  {
    slug: "li-auslaender-und-passamt",
    name: APA_NAME,
    level: "country",
    within: [],
    phone: "+423 236 61 41",
    email: "info.apa@llv.li",
    website: APA,
    address: ["Giessenstrasse 3", "9490 Vaduz"],
    source: APA,
  },
  {
    slug: "li-zivilstandsamt",
    name: ZSA_NAME,
    level: "country",
    within: [],
    phone: "+423 236 69 29",
    email: "info.zsa@llv.li",
    website: ZSA,
    address: ["St. Florinsgasse 3", "9490 Vaduz"],
    source: ZSA,
  },
  {
    slug: "li-landgericht",
    name: "Fürstliches Landgericht",
    level: "country",
    within: [],
    phone: "+423 236 61 11",
    website: "https://www.gerichte.li/die-gerichte/landgericht",
    address: ["Spaniagasse 1", "9490 Vaduz"],
    source: "https://www.gerichte.li/kontakt-oeffnungszeiten",
  },
  {
    slug: "li-strassenverkehr",
    name: ASV_NAME,
    level: "country",
    within: [],
    phone: "+423 236 75 01",
    email: "info.asv@llv.li",
    website: ASV,
    address: ["Gewerbeweg 2", "9490 Vaduz"],
    source: ASV,
  },
  {
    slug: "li-landespolizei",
    name: "Landespolizei",
    level: "country",
    within: [],
    phone: "+423 236 71 11",
    website: "https://www.landespolizei.li/",
    address: ["Gewerbeweg 4", "9490 Vaduz"],
    source: "https://www.landespolizei.li/kontakt",
  },
  {
    slug: "li-amt-fuer-hochbau-und-raumplanung",
    name: "Amt für Hochbau und Raumplanung",
    level: "country",
    within: [],
    phone: "+423 236 71 10",
    email: "info.ahr@llv.li",
    website: `${LLV}/landesverwaltung/amt-fuer-hochbau-und-raumplanung`,
    address: ["Giessenstrasse 3", "9490 Vaduz"],
    source: `${LLV}/landesverwaltung/amt-fuer-hochbau-und-raumplanung`,
  },
  {
    slug: "li-schulamt",
    name: "Schulamt",
    level: "country",
    within: [],
    phone: "+423 236 67 70",
    email: "info.sa@llv.li",
    website: `${LLV}/landesverwaltung/schulamt`,
    address: ["Giessenstrasse 3", "9490 Vaduz"],
    source: `${LLV}/landesverwaltung/schulamt`,
  },
  {
    slug: "li-regierungskanzlei",
    name: "Regierungskanzlei",
    level: "country",
    within: [],
    phone: "+423 236 60 30",
    email: "info.rk@llv.li",
    website: `${LLV}/landesverwaltung/stabsstelle-regierungskanzlei`,
    address: ["Regierungsgebäude, Peter-Kaiser-Platz 1", "9490 Vaduz"],
    source: `${LLV}/landesverwaltung/stabsstelle-regierungskanzlei/kontakt`,
  },
  {
    slug: "li-opferhilfestelle",
    name: "Opferhilfestelle",
    level: "country",
    within: [],
    phone: "+423 236 76 96",
    email: "info.ohs@llv.li",
    website: "https://opferhilfe.li/",
    address: ["Kirchstrasse 8", "9490 Vaduz"],
    source: "https://opferhilfe.li/kontakt/",
  },
];
