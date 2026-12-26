/**
 * Liechtenstein: money, work, insurance, business, debts, renting, study and
 * customs. A country of its own: every rule here comes from its own offices and
 * laws, or (customs allowances) from the office its customs union points to.
 */
import type { Office } from "../zurich/parse";
import { link, t, type Process } from "../process";

const LLV = "https://www.llv.li/de";
const PRIVATE = `${LLV}/privatpersonen`;
const ADMIN = `${LLV}/landesverwaltung`;
const FILES = "https://www.llv.li/serviceportal2/amtsstellen";
const AHV = "https://www.ahv.li";
const AMS = "https://www.ams.li";
const LAWS = "https://www.gesetze.li/konso/pdf";
const BAZG = "https://www.bazg.admin.ch/de";

export const WORK: readonly Process[] = [
  {
    id: "li-tax-return",
    topic: "money",
    title: t("Your tax return", "Ihre Steuererklärung"),
    office: "Gemeindesteuerkasse; Steuerverwaltung",
    offices: ["li-steuerverwaltung"],
    body: t(
      "Hand in your tax return to the Gemeindesteuerkasse (tax office of your commune) by the date printed on it. If you cannot, ask in writing for more time before that date. You must file even if no form reached you.",
      "Reichen Sie die Steuererklärung bis zum aufgedruckten Datum bei der Gemeindesteuerkasse ein. Schaffen Sie das nicht, verlangen Sie vorher schriftlich eine Fristverlängerung. Die Pflicht gilt auch, wenn Sie kein Formular erhalten haben.",
    ),
    who: t(
      "Everyone who has to pay wealth and income tax (Vermögens- und Erwerbssteuer) in Liechtenstein.",
      "Alle, die in Liechtenstein vermögens- und erwerbssteuerpflichtig sind.",
    ),
    steps: [
      t(
        "No form arrived? Ask your Gemeindesteuerkasse for one.",
        "Kein Formular erhalten? Verlangen Sie es bei Ihrer Gemeindesteuerkasse.",
      ),
      t(
        "Fill it in with the free software eTax and send it electronically with the enclosures, or hand it in on paper, signed. The documents must be in German.",
        "Mit der kostenlosen Software eTax ausfüllen und samt Beilagen elektronisch übermitteln, oder unterschrieben auf Papier einreichen. Die Unterlagen müssen auf Deutsch sein.",
      ),
      t(
        "Need more time? Write to the Gemeindesteuerkasse before the deadline. At most 5 more months; for more than 1 month you must first pay 80% of last year's tax.",
        "Mehr Zeit nötig? Vor Fristablauf schriftlich an die Gemeindesteuerkasse gelangen. Höchstens 5 Monate mehr; für mehr als 1 Monat müssen Sie zuerst 80% der Vorjahressteuer vorauszahlen.",
      ),
      t(
        "Paying on time would be a serious hardship? Ask the office that collects the tax for a delay or instalments.",
        "Wäre die rechtzeitige Zahlung eine erhebliche Härte? Bei der Bezugsbehörde Stundung oder Ratenzahlung beantragen.",
      ),
    ],
    time: t(
      "The Steuerverwaltung sets the date each year; for the 2025 return, communes gave 24 April 2026.",
      "Die Steuerverwaltung setzt die Frist jedes Jahr fest; für die Steuererklärung 2025 nannten Gemeinden den 24. April 2026.",
    ),
    next: t(
      "You get a tax assessment (Veranlagungsverfügung). If it is wrong, object in writing to the Steuerverwaltung within 30 days of receiving it (Einsprache), saying what you want changed. If you file late despite a reminder, you can be fined and your tax estimated.",
      "Sie erhalten eine Veranlagungsverfügung. Ist sie falsch, erheben Sie innert 30 Tagen ab Zustellung schriftlich Einsprache bei der Steuerverwaltung, mit Ihren Anträgen. Wer trotz Mahnung zu spät einreicht, kann gebüsst und nach Ermessen eingeschätzt werden.",
    ),
    links: [
      link(
        "eTax: the electronic tax return",
        "eTax: die elektronische Steuererklärung",
        `${ADMIN}/steuerverwaltung/etax-elektronische-steuererklaerung`,
      ),
      link(
        "Guide to the 2025 tax return",
        "Wegleitung zur Steuererklärung 2025",
        "https://www.llv.li/servicekonto/steuerverwaltung/steuererklaerung-2025-fuer-natuerliche-personen-wegleitung.pdf",
      ),
      link("The tax law (objection, payment)", "Das Steuergesetz", `${LAWS}/2010340000`),
    ],
    words:
      "tax return taxes declaration eTax extension deadline objection instalments Steuererklärung Steuern Frist Fristverlängerung Einsprache Ratenzahlung Veranlagung",
    source: `${LAWS}/2010340000`,
    readOn: "2026-12-26",
  },
  {
    id: "li-withholding-tax",
    topic: "work",
    title: t(
      "Tax taken from your wage (Lohnsteuer)",
      "Lohnsteuer: Steuerabzug vom Lohn (Quellensteuer)",
    ),
    office: "Steuerverwaltung",
    offices: ["li-steuerverwaltung"],
    body: t(
      "Your employer takes tax from your wage and pays it to the Steuerverwaltung (tax office); this is called Lohnsteuer or Quellensteuer. Check the amount on your wage statement (Lohnausweis). If you live abroad, the tax treaty with your country decides whether anything is taken.",
      "Ihr Arbeitgeber zieht die Steuer vom Lohn ab und liefert sie der Steuerverwaltung ab (Lohnsteuer, Quellensteuer). Prüfen Sie den Betrag auf dem Lohnausweis. Wohnen Sie im Ausland, entscheidet das Steuerabkommen mit Ihrem Land, ob etwas abgezogen wird.",
    ),
    who: t(
      "Employees and people who receive replacement income such as daily allowances, whether they live in Liechtenstein or abroad.",
      "Arbeitnehmende und Personen mit Ersatzeinkünften wie Taggeldern, mit Wohnsitz in Liechtenstein oder im Ausland.",
    ),
    steps: [
      t(
        "Single: at most 4% up to CHF 40'000 of yearly gross pay, rising in steps to 19%. Married: at most 4% up to CHF 80'000.",
        "Alleinstehende: höchstens 4% bis Fr. 40'000 Jahresbruttolohn, stufenweise bis 19%. Verheiratete: höchstens 4% bis Fr. 80'000.",
      ),
      t(
        "Cross-border worker from Switzerland in a private job: nothing is deducted. From Austria: 4%.",
        "Grenzgänger aus der Schweiz mit privatem Arbeitsverhältnis: kein Abzug. Aus Österreich: 4%.",
      ),
      t(
        "Pupil, apprentice or student living in Liechtenstein: no deduction up to CHF 25'200 gross.",
        "Schülerin, Lehrling oder Student mit Wohnsitz in Liechtenstein: kein Abzug bis Fr. 25'200 brutto.",
      ),
      t(
        "Too much was deducted and it is certified? Ask the Steuerverwaltung to pay the difference back.",
        "Wurde zu viel abgezogen und ist das bescheinigt? Die Differenz bei der Steuerverwaltung zurückfordern.",
      ),
    ],
    links: [
      link(
        "Rates and treaties: leaflet",
        "Ansätze und Abkommen: Merkblatt",
        "https://www.llv.li/servicekonto/steuerverwaltung/quellensteuer-lohnsteuer-unselbstaendige-taetigkeit-und-ersatzeinkuenfte-merkblatt.pdf",
      ),
      link(
        "Wage and withholding tax",
        "Lohn- und Quellensteuer",
        `${PRIVATE}/steuern/lohn-quellensteuer-personalvorsorge/lohn-quellensteuer`,
      ),
    ],
    words:
      "wage tax withholding tax at source payslip cross-border commuter salary deduction Lohnsteuer Quellensteuer Grenzgänger Lohnabzug Lohnausweis",
    source:
      "https://www.llv.li/servicekonto/steuerverwaltung/quellensteuer-lohnsteuer-unselbstaendige-taetigkeit-und-ersatzeinkuenfte-merkblatt.pdf",
    readOn: "2026-12-26",
  },
  {
    id: "li-health-insurance",
    topic: "money",
    title: t("Compulsory health insurance", "Obligatorische Krankenversicherung"),
    office: "Anerkannte Krankenkassen; Amt für Gesundheit",
    offices: ["li-amt-fuer-gesundheit"],
    body: t(
      "Everyone who lives or works in Liechtenstein must be insured. Sign up with a recognised Krankenkasse (health insurer) within 3 months. If you do not, the Amt für Gesundheit assigns you one.",
      "Wer in Liechtenstein wohnt oder arbeitet, muss versichert sein. Melden Sie sich innert 3 Monaten bei einer anerkannten Krankenkasse an. Sonst weist Ihnen das Amt für Gesundheit eine zu.",
    ),
    who: t(
      "Residents and people working in Liechtenstein; each person, also each child, is insured individually. Exceptions: Liechtenstein residents working in an EU or EEA state are usually insured there; EFTA citizens living in Switzerland who work here are insured in Switzerland.",
      "Personen mit Wohnsitz oder Erwerbstätigkeit in Liechtenstein; jede Person, auch jedes Kind, ist einzeln versichert. Ausnahmen: Wer hier wohnt und in einem EU- oder EWR-Staat arbeitet, ist in der Regel dort versichert; EFTA-Staatsangehörige mit Wohnsitz in der Schweiz, die hier arbeiten, sind in der Schweiz versichert.",
    ),
    steps: [
      t(
        "Choose a recognised Krankenkasse, such as CONCORDIA, SWICA or FKB. The compulsory benefits are the same at all of them.",
        "Eine anerkannte Krankenkasse wählen, etwa CONCORDIA, SWICA oder FKB. Die Pflichtleistungen sind bei allen gleich.",
      ),
      t(
        "Sign up within 3 months of birth, of moving here or of starting work.",
        "Innert 3 Monaten nach Geburt, Zuzug oder Stellenantritt anmelden.",
      ),
      t(
        "You live in Austria and work here? To stay in the Austrian insurance, file the exemption request with the Amt für Gesundheit within 3 months.",
        "Sie wohnen in Österreich und arbeiten hier? Wollen Sie in der österreichischen Versicherung bleiben, reichen Sie innert 3 Monaten den Befreiungsantrag beim Amt für Gesundheit ein.",
      ),
      t(
        "To change insurer: give one month's notice to the end of any month. The old cover ends only when the new insurer confirms you without a gap.",
        "Kasse wechseln: mit einem Monat Kündigungsfrist auf ein Monatsende. Die alte Versicherung endet erst, wenn die neue Kasse den lückenlosen Schutz meldet.",
      ),
    ],
    fee: t(
      "Children pay no premium for the compulsory care insurance. Employers add CHF 180.50 a month per adult in 2026 and CHF 184 from 1 January 2027 (part-time less).",
      "Kinder zahlen keine Prämie für die obligatorische Krankenpflege. Arbeitgeber leisten pro erwachsene Person Fr. 180.50 im Monat (2026), ab 1. Januar 2027 Fr. 184 (bei Teilzeit weniger).",
    ),
    links: [
      link(
        "Who must be insured",
        "Versicherungspflicht",
        `${PRIVATE}/gesundheit-vorsorge-und-pflege/krankenversicherung/versicherungspflicht`,
      ),
      link(
        "Premiums 2027",
        "Prämienübersicht 2027",
        `${FILES}/amt-fuer-gesundheit/pdf_homepage-praemienuebersicht_2027.pdf`,
      ),
      link(
        "Exemption for residents of Austria",
        "Befreiung für Personen aus Österreich",
        `${PRIVATE}/gesundheit-vorsorge-und-pflege/krankenversicherung/krankenversicherungspflicht-fuer-personen-mit-erwerbstaetigkeit-in-liechtenstein`,
      ),
      link("Rules on changing insurer", "Regeln zum Kassenwechsel", `${LAWS}/2000074000`),
    ],
    words:
      "health insurance medical insurer premium switch sign up Krankenkasse Krankenversicherung Prämie Kassenwechsel versichern OKP",
    source: `${PRIVATE}/gesundheit-vorsorge-und-pflege/krankenversicherung/versicherungspflicht`,
    readOn: "2026-12-26",
  },
  {
    id: "li-premium-reduction",
    topic: "money",
    title: t(
      "Help with health insurance premiums (Prämienverbilligung)",
      "Prämienverbilligung in der Krankenversicherung",
    ),
    office: "Amt für Soziale Dienste",
    offices: ["li-amt-fuer-soziale-dienste"],
    body: t(
      "With a low income the state pays part of your health premium and of your share of medical costs. Applications for 2027 open at the end of January 2027; those for 2026 are closed. For 2026 the last day was 31 October, and later requests were rejected.",
      "Bei tiefem Einkommen übernimmt der Staat einen Teil der Krankenkassenprämie und der Kostenbeteiligung. Anträge für 2027 sind ab Ende Januar 2027 möglich, jene für 2026 sind abgeschlossen. Für 2026 war der 31. Oktober der letzte Tag, später wurde abgewiesen.",
    ),
    who: t(
      "People insured in Liechtenstein whose counted income (2026 rules) is at most CHF 65'000 for single people and single parents, or CHF 77'000 for couples. Not for children up to 16, who pay no premium.",
      "In Liechtenstein Versicherte, deren massgebender Erwerb (Regeln 2026) höchstens Fr. 65'000 (alleinstehend, alleinerziehend) oder Fr. 77'000 (Paare) beträgt. Nicht für Kinder bis 16, sie sind prämienfrei.",
    ),
    bring: [
      t(
        "Your health insurance details and the employer contributions of the year before",
        "Angaben zur Krankenkasse und die Arbeitgeberbeiträge des Vorjahres",
      ),
      t(
        "If you were not taxed in Liechtenstein: the foreign tax assessment and a list of your assets",
        "Ohne Veranlagung in Liechtenstein: ausländische Steuerveranlagung und Vermögensaufstellung",
      ),
    ],
    steps: [
      t(
        "Check the income limit. It counts taxable income, pension lump sums and 5% of your wealth (for 2026, from the 2025 tax assessment).",
        "Einkommensgrenze prüfen. Gezählt werden steuerpflichtiger Erwerb, Kapitalleistungen aus Vorsorge und 5% des Vermögens (für 2026 aus der Veranlagung 2025).",
      ),
      t(
        "Each person files their own application, on the official online form, with all the documents.",
        "Jede Person stellt einen eigenen Antrag auf dem amtlichen Online-Formular, mit allen Unterlagen.",
      ),
      t("Send it well before the deadline.", "Den Antrag rechtzeitig vor Fristablauf einreichen."),
    ],
    next: t(
      "You get a written decision (Verfügung). The money goes straight to your insurer, for 2026 from the end of 2026 or early 2027.",
      "Sie erhalten eine Verfügung. Das Geld geht direkt an Ihre Krankenkasse, für 2026 ab Ende 2026 bzw. Anfang 2027.",
    ),
    links: [
      link(
        "Premium reduction: conditions and online form",
        "Prämienverbilligung: Voraussetzungen und Onlineschalter",
        `${PRIVATE}/gesundheit-vorsorge-und-pflege/praemienverbilligung`,
      ),
      link(
        "Leaflet for 2026",
        "Merkblatt 2026",
        `${FILES}/amt-fuer-soziale-dienste/merkblatt-praemienverbilligung-2026.pdf`,
      ),
    ],
    words:
      "premium subsidy reduction cheaper health insurance low income cannot afford Prämienverbilligung Prämien Krankenkasse Zuschuss Verbilligung",
    source: `${FILES}/amt-fuer-soziale-dienste/merkblatt-praemienverbilligung-2026.pdf`,
    readOn: "2026-12-26",
  },
  {
    id: "li-unemployment",
    topic: "work",
    title: t(
      "Losing your job: register and claim unemployment pay",
      "Stelle verloren: anmelden und Arbeitslosenentschädigung beantragen",
    ),
    office: "Arbeitsmarkt Service Liechtenstein (AMS FL), Amt für Volkswirtschaft",
    offices: ["li-amt-fuer-volkswirtschaft"],
    body: t(
      "Register with AMS FL during your notice period, at the latest on your first day without work. Benefit starts no earlier than the day you register. Keep applying for jobs from now on.",
      "Melden Sie sich während der Kündigungsfrist beim AMS FL an, spätestens am ersten Tag ohne Arbeit. Leistungen gibt es frühestens ab dem Tag der Anmeldung. Bewerben Sie sich schon jetzt.",
    ),
    who: t(
      "For unemployment pay you must live in Liechtenstein, have worked at least 12 months with contributions in the past 2 years (or be exempt), be below AHV pension age and be able to take a job.",
      "Für Arbeitslosenentschädigung müssen Sie in Liechtenstein wohnen, in den letzten 2 Jahren mindestens 12 Monate Beiträge bezahlt haben (oder befreit sein), unter dem AHV-Alter und vermittlungsfähig sein.",
    ),
    bring: [
      t("Identity card or other photo ID", "Personalausweis oder anderer Ausweis mit Foto"),
      t("The notice letter", "Kündigungsschreiben"),
      t(
        "CV with photo, references, diplomas; a passport photo",
        "Lebenslauf mit Foto, Arbeitszeugnisse, Diplome; ein Passfoto",
      ),
      t(
        "For the money: employer's certificate, contract, pay slips of the last 12 months, bank card copy, foreigner's permit",
        "Für die Leistungen: Arbeitgeberbescheinigung, Arbeitsvertrag, Lohnabrechnungen der letzten 12 Monate, Kopie der Bankkarte, Ausländerausweis",
      ),
    ],
    steps: [
      t(
        "Send the registration form online or on paper and book an appointment on +423 236 68 75.",
        "Anmeldeformular online oder auf Papier einreichen und unter +423 236 68 75 einen Termin vereinbaren.",
      ),
      t(
        "Do the AMS eLearning and go in person to Poststrasse 1, Schaan. Appointment and first talk are within 14 days of the online form.",
        "Das AMS eLearning absolvieren und persönlich an der Poststrasse 1 in Schaan erscheinen. Termin und Erstgespräch finden innert 14 Tagen ab Online-Anmeldung statt.",
      ),
      t(
        "File the daily allowance request (Taggeldgesuch). A claim for a month is lost if not made within 3 months after it ends.",
        "Das Taggeldgesuch einreichen. Der Anspruch für einen Monat erlischt, wenn er nicht binnen 3 Monaten danach geltend gemacht wird.",
      ),
      t(
        "Each month, hand in your proof of job applications by the 5th of the next month.",
        "Jeden Monat den Nachweis der Arbeitsbemühungen bis zum 5. des Folgemonats einreichen.",
      ),
      t(
        "Sick or injured: report it within one day and hand in a doctor's certificate by the fifth working day.",
        "Krank oder verunfallt: innert Tagesfrist melden und das Arztzeugnis spätestens am fünften Arbeitstag einreichen.",
      ),
    ],
    next: t(
      "A full daily allowance is 80% of the insured wage, in some cases 70%. Resigning or being dismissed through your own fault can stop payment for a time. Against a decision of the Amt für Volkswirtschaft you can appeal to the Government within 14 days.",
      "Das volle Taggeld beträgt 80% des versicherten Verdienstes, in gewissen Fällen 70%. Eigene Kündigung oder selbst verschuldete Entlassung kann zu Einstelltagen führen. Gegen eine Verfügung des Amtes für Volkswirtschaft ist innert 14 Tagen Beschwerde bei der Regierung möglich.",
    ),
    links: [
      link(
        "Register as a job seeker",
        "Anmeldung Stellensuchende",
        `${AMS}/service-fur-stellensuchende/infos-zur-anmeldung/`,
      ),
      link(
        "Unemployment pay: conditions and amounts",
        "Arbeitslosenentschädigung: Anspruch und Höhe",
        `${PRIVATE}/beruf-und-arbeitsplatz/arbeitsplatzverlust-und-suche/arbeitslosenentschaedigung`,
      ),
      link(
        "Duties while registered",
        "Rechte und Pflichten",
        `${AMS}/service-fur-stellensuchende/rechte/`,
      ),
      link(
        "The unemployment insurance law",
        "Arbeitslosenversicherungsgesetz",
        `${LAWS}/2010452000`,
      ),
    ],
    words:
      "lost my job unemployed fired sacked dismissed laid off dole benefit arbeitslos Stelle verloren Kündigung RAV AMS Arbeitslosengeld Taggeld stempeln",
    source: `${PRIVATE}/beruf-und-arbeitsplatz/arbeitsplatzverlust-und-suche/arbeitslosenentschaedigung`,
    readOn: "2026-12-26",
  },
  {
    id: "li-family-allowance",
    topic: "family",
    title: t(
      "Child, birth and single-parent allowance",
      "Kinder-, Geburts- und Alleinerziehendenzulagen",
    ),
    office: "Familienausgleichskasse (FAK)",
    offices: ["li-ahv-iv-fak"],
    body: t(
      "Claim the family allowances with the form of the Familienausgleichskasse (family allowance fund). Unclaimed allowances can only be claimed back for the last 5 years. The single-parent allowance must be applied for every year.",
      "Beantragen Sie die Familienzulagen mit dem Formular der Familienausgleichskasse. Nachfordern können Sie nur für die letzten 5 Jahre. Die Alleinerziehendenzulage muss jedes Jahr neu beantragt werden.",
    ),
    who: t(
      "People who live in Liechtenstein, cross-border workers employed by a Liechtenstein employer, self-employed people who pay AHV here and posted employees. If you get the same kind of allowance abroad, only the difference may be paid.",
      "Personen mit Wohnsitz in Liechtenstein, Grenzgänger mit liechtensteinischem Arbeitgeber, hier AHV-pflichtige Selbständige und Entsandte. Bei einer gleichartigen ausländischen Zulage wird allenfalls nur die Differenz bezahlt.",
    ),
    steps: [
      t(
        "Get the form from the FAK, your Gemeindekasse (commune cashier) or your employer.",
        "Das Formular bei der FAK, der Gemeindekasse oder beim Arbeitgeber beziehen.",
      ),
      t(
        "Hand it in to the Familienausgleichskasse with the documents it asks for.",
        "Mit den verlangten Unterlagen bei der Familienausgleichskasse einreichen.",
      ),
      t(
        "Single parent: add a confirmation from your commune of who lives in your household, every year.",
        "Alleinerziehende: jedes Jahr eine Bestätigung der Wohnsitzgemeinde über die Personen im Haushalt beilegen.",
      ),
    ],
    next: t(
      "Child allowance is CHF 310 a month, CHF 360 from the month the child turns 10, for each child when there are more than two, and for twins. Birth allowance is a one-off CHF 2'520 (CHF 3'070 per child for multiples). Single parents get CHF 120 more per child a month.",
      "Die Kinderzulage beträgt Fr. 310 im Monat, ab dem Monat des 10. Geburtstags Fr. 360, ebenso je Kind bei mehr als zwei Kindern und für Zwillinge. Die Geburtszulage ist einmalig Fr. 2'520 (bei Mehrlingen Fr. 3'070 je Kind). Alleinerziehende erhalten je Kind Fr. 120 im Monat zusätzlich.",
    ),
    links: [
      link("How to claim", "Anmeldung", `${AHV}/leistungen/fak/anmeldung`),
      link("Child allowance", "Kinderzulagen", `${AHV}/leistungen/fak/kinderzulagen`),
      link("Birth allowance", "Geburtszulagen", `${AHV}/leistungen/fak/geburtszulagen`),
      link(
        "Single-parent allowance",
        "Alleinerziehendenzulagen",
        `${AHV}/leistungen/fak/alleinerziehendenzulagen`,
      ),
    ],
    words:
      "child benefit family allowance birth grant baby money single parent kids Kinderzulage Kindergeld Geburtszulage Alleinerziehende Familienzulagen FAK",
    source: `${PRIVATE}/kinder-und-jugendliche/familienfoerderung/familienzulagen`,
    readOn: "2026-12-26",
  },
  {
    id: "li-maternity",
    topic: "family",
    title: t(
      "Money around a birth: maternity, paternity and parental leave",
      "Geld rund um die Geburt: Mutterschaft, Vaterschaft, Elternzeit",
    ),
    office: "Familienausgleichskasse (FAK); Amt für Gesundheit",
    offices: ["li-ahv-iv-fak", "li-amt-fuer-gesundheit"],
    body: t(
      "Employed mothers claim Mutterschaftsgeld (maternity pay), fathers Vaterschaftsgeld, and both Elterngeld (parental pay) from the Familienausgleichskasse. Mothers without that pay, or with very little, can get the one-off Mutterschaftszulage (maternity allowance) within 3 years of the birth.",
      "Erwerbstätige Mütter beantragen Mutterschaftsgeld, Väter Vaterschaftsgeld und beide Elterngeld bei der Familienausgleichskasse. Ohne oder mit wenig Mutterschaftsgeld gibt es innert 3 Jahren ab Geburt die einmalige Mutterschaftszulage.",
    ),
    who: t(
      "Maternity pay: employed women insured with the AHV without a break for 270 days before the birth. Maternity allowance: women living in Liechtenstein, with income up to CHF 100'000 together with their partner (plus CHF 5'000 per further child); non-EEA and non-Swiss citizens need 3 years' residence before the birth, or 5 years for the partner.",
      "Mutterschaftsgeld: Arbeitnehmerinnen, die in den 270 Tagen vor der Geburt durchgehend AHV-versichert waren. Mutterschaftszulage: Frauen mit Wohnsitz in Liechtenstein, Erwerb zusammen mit dem Partner bis Fr. 100'000 (plus Fr. 5'000 je weiteres Kind); ohne EWR- oder Schweizer Staatsangehörigkeit braucht es 3 Jahre Aufenthalt vor der Geburt oder 5 Jahre beim Partner.",
    ),
    steps: [
      t(
        "Maternity pay: you or your employer register with the FAK. It lasts 20 weeks, from at most 4 weeks before the birth, at 80% of the wage (wage counted up to CHF 148'200).",
        "Mutterschaftsgeld: Sie oder der Arbeitgeber melden den Anspruch bei der FAK. Es läuft 20 Wochen, frühestens ab 4 Wochen vor der Geburt, 80% des Lohns (Lohn bis Fr. 148'200).",
      ),
      t(
        "Paternity pay: 2 weeks in a row at 80%, within the child's first 8 months, with a Liechtenstein-based employer and AHV cover in the 180 days before.",
        "Vaterschaftsgeld: 2 Wochen am Stück zu 80%, in den ersten 8 Lebensmonaten, bei einem Arbeitgeber mit Sitz in Liechtenstein und AHV-Versicherung in den 180 Tagen davor.",
      ),
      t(
        "Parental leave: after more than 6 months with the same Liechtenstein employer, each parent can take up to 4 months until the child is 3; 2 months are paid at 100%, up to twice the highest monthly old-age pension. It cannot be passed to the other parent.",
        "Elternzeit: nach mehr als 6 Monaten beim selben liechtensteinischen Arbeitgeber je Elternteil bis 4 Monate, bis zum 3. Geburtstag; 2 Monate werden zu 100% vergütet, höchstens die doppelte monatliche Höchst-Altersrente. Nicht übertragbar.",
      ),
      t(
        "Maternity allowance: send the form with the tax office's proof of income and copies of the FAK decisions. It is CHF 500 to CHF 4'500 by income.",
        "Mutterschaftszulage: Antragsformular mit Erwerbsbescheinigung der Gemeindesteuerkasse und Kopien der FAK-Verfügungen einreichen. Sie beträgt je nach Erwerb Fr. 500 bis Fr. 4'500.",
      ),
    ],
    next: t(
      "A new mother may not work for 8 weeks after the birth. For children born in 2027 the highest parental pay changes, because the old-age pension rises on 1 January 2027.",
      "Nach der Geburt darf die Mutter 8 Wochen nicht beschäftigt werden. Für Geburten im Jahr 2027 gelten neue Höchstbeträge beim Elterngeld, weil die Altersrente am 1. Januar 2027 steigt.",
    ),
    links: [
      link("Maternity pay", "Mutterschaftsgeld", `${AHV}/leistungen/fak/mutterschaftsgeld`),
      link("Paternity pay", "Vaterschaftsgeld", `${AHV}/leistungen/fak/vaterschaftsgeld`),
      link("Parental pay", "Elterngeld", `${AHV}/leistungen/fak/elterngeld`),
      link(
        "Maternity allowance and form",
        "Mutterschaftszulage und Antrag",
        `${PRIVATE}/schwangerschaft-und-geburt/mutterschaftszulage`,
      ),
      link(
        "Protection at work",
        "Mutterschutz",
        `${PRIVATE}/schwangerschaft-und-geburt/schwangerschaft/mutterschutz`,
      ),
    ],
    words:
      "maternity leave pay pregnant baby birth paternity parental leave Mutterschaftsgeld Mutterschaftsurlaub schwanger Vaterschaftsurlaub Elternzeit Elterngeld Mutterschaftszulage",
    source: `${AHV}/leistungen/fak/mutterschaftsgeld`,
    readOn: "2026-12-26",
  },
  {
    id: "li-pension",
    topic: "money",
    title: t("Old-age pension (AHV)", "Altersrente (AHV)"),
    office: "Liechtensteinische AHV-IV-FAK",
    offices: ["li-ahv-iv-fak"],
    body: t(
      "Apply in writing about 3 months before you want your pension to start: it is not paid without an application. The normal age is 65 for people born in 1958 or later. You can take it from 60 with a lasting cut, or wait until 70 and get more.",
      "Melden Sie die Rente etwa 3 Monate vor dem gewünschten Beginn schriftlich an: Ohne Anmeldung wird nichts bezahlt. Das ordentliche Rentenalter ist 65 für Jahrgang 1958 und jünger. Vorbezug ab 60 mit dauernder Kürzung, Aufschub bis 70 mit Zuschlag.",
    ),
    steps: [
      t(
        "Order your individual account statement (IK-Auszug), free: it shows the contributions paid in Liechtenstein. Foreigners add a copy of ID or passport.",
        "Kostenlos den Auszug aus dem individuellen Konto (IK) bestellen: Er zeigt die in Liechtenstein bezahlten Beiträge. Ausländer legen eine Kopie von ID oder Pass bei.",
      ),
      t(
        "Think about timing: taking it at 60 cuts the pension by 21.8% for people born 1958 or later. To postpone, apply within one year after 65.",
        "Zeitpunkt überlegen: Bezug ab 60 kürzt die Rente für Jahrgang 1958 und jünger um 21.8%. Einen Aufschub spätestens ein Jahr nach 65 beantragen.",
      ),
      t(
        "Living in Liechtenstein: get the form at the AHV or your Gemeindekasse, have the commune confirm it and hand it in at the AHV.",
        "Mit Wohnsitz in Liechtenstein: Formular bei der AHV oder Gemeindekasse beziehen, von der Gemeinde bestätigen lassen und bei der AHV einreichen.",
      ),
      t(
        "Living abroad: in Switzerland or the EEA, apply to the old-age insurance where you live (EEA citizens in the EEA); elsewhere, directly to the AHV in Vaduz.",
        "Mit Wohnsitz im Ausland: in der Schweiz oder im EWR bei der Altersversicherung am Wohnort anmelden (EWR-Staatsangehörige im EWR); sonst direkt bei der AHV in Vaduz.",
      ),
    ],
    links: [
      link("How to apply", "Anmeldung", `${AHV}/leistungen/ahv/anmeldung`),
      link(
        "Order your contribution account",
        "IK-Auszug bestellen",
        `${AHV}/online-schalter/ik-auszug-anfordern`,
      ),
      link(
        "Early or later pension",
        "Flexibles Rentenalter",
        `${AHV}/leistungen/ahv/flexibles-rentenalter`,
      ),
      link("Pension age", "Rentenalter", `${AHV}/leistungen/ahv/rentenalter`),
    ],
    words:
      "pension retire retirement old age early retirement contributions account Rente Altersrente pensioniert Pensionierung Frührente Rentenalter IK-Auszug AHV",
    source: `${AHV}/leistungen/ahv/anmeldung`,
    readOn: "2026-12-26",
  },
  {
    id: "li-disability",
    topic: "money",
    title: t(
      "Disability, supplementary benefits and care money",
      "Invalidität, Ergänzungsleistungen und Pflegegeld",
    ),
    office: "Liechtensteinische AHV-IV-FAK",
    offices: ["li-ahv-iv-fak"],
    body: t(
      "Tell the IV (disability insurance) early, after about 6 to 8 weeks unable to work: it first tries to keep your job. Benefits must be claimed on a form. There is also help if your pension is too small or you need care.",
      "Melden Sie sich früh bei der IV (Invalidenversicherung), nach etwa 6 bis 8 Wochen Arbeitsunfähigkeit: Sie versucht zuerst, die Stelle zu erhalten. Leistungen beantragt man mit Formular. Auch bei zu kleiner Rente oder Pflegebedarf gibt es Hilfe.",
    ),
    who: t(
      "Residents of Liechtenstein; people living in Switzerland or the EEA apply for IV benefits to the insurance where they live. Supplementary benefits: no minimum residence for Liechtenstein, Swiss and EEA citizens, 5 years for refugees and stateless people, 10 years without a break for others.",
      "Personen mit Wohnsitz in Liechtenstein; wer in der Schweiz oder im EWR wohnt, meldet IV-Leistungen bei der Versicherung am Wohnort an. Ergänzungsleistungen: keine Mindestzeit für liechtensteinische, Schweizer und EWR-Staatsangehörige, 5 Jahre für Flüchtlinge und Staatenlose, 10 Jahre ununterbrochen für andere.",
    ),
    steps: [
      t(
        "Get the IV form and hand it in. Early detection is voluntary and you, a doctor or your employer can report.",
        "Das IV-Formular beziehen und einreichen. Für die Früherfassung können Sie, Ärztinnen und Ärzte oder der Arbeitgeber melden.",
      ),
      t(
        "Pension too small to live on: if you get an AHV or IV pension, helplessness allowance or 6 months of IV daily money, claim supplementary benefits at the AHV or your Gemeindekasse and have the commune cashier confirm it.",
        "Reicht die Rente nicht: Wer eine AHV- oder IV-Rente, Hilflosenentschädigung oder 6 Monate IV-Taggeld bezieht, meldet Ergänzungsleistungen bei der AHV oder Gemeindekasse an und lässt das vom Gemeindekassier bestätigen.",
      ),
      t(
        "Need help with daily life and it costs money, probably for more than 3 months: report it for Betreuungs- und Pflegegeld (care allowance), which pays the people who help.",
        "Brauchen Sie im Alltag Hilfe, die etwas kostet, voraussichtlich länger als 3 Monate: melden Sie sich für Betreuungs- und Pflegegeld, das die helfenden Personen bezahlt.",
      ),
      t(
        "Helpless in daily life: claim Hilflosenentschädigung (helplessness allowance) from the IV, whatever your income.",
        "Im Alltag hilflos: bei der IV Hilflosenentschädigung beantragen, unabhängig vom Einkommen.",
      ),
    ],
    next: t(
      "Supplementary benefits start with the month you apply; applying within 6 months of the pension decision reaches back to the month of the pension application.",
      "Ergänzungsleistungen beginnen mit dem Monat der Anmeldung; wer sich innert 6 Monaten seit der Rentenverfügung anmeldet, erhält sie rückwirkend ab der Rentenanmeldung.",
    ),
    links: [
      link("IV application", "IV-Anmeldung", `${AHV}/leistungen/iv/anmeldung`),
      link("Early detection", "Früherfassung", `${AHV}/leistungen/iv/frueherfassung`),
      link(
        "Supplementary benefits",
        "Ergänzungsleistungen",
        `${AHV}/leistungen/el-ergaenzungsleistungen/anspruch`,
      ),
      link("Care allowance", "Betreuungs- und Pflegegeld", `${AHV}/leistungen/pg-pflegegeld`),
      link(
        "Helplessness allowance",
        "Hilflosenentschädigung",
        `${AHV}/leistungen/he-hilflosenentschaedigung`,
      ),
    ],
    words:
      "disability disabled invalid long illness cannot work care allowance carer supplementary benefits IV Behinderung Invalidenrente Ergänzungsleistungen Pflegegeld Hilflosenentschädigung krank",
    source: `${AHV}/leistungen/iv/frueherfassung`,
    readOn: "2026-12-26",
  },
  {
    id: "li-social-help",
    topic: "money",
    title: t("No money to live on: social assistance", "Kein Geld zum Leben: Sozialhilfe"),
    office: "Amt für Soziale Dienste",
    offices: ["li-amt-fuer-soziale-dienste"],
    body: t(
      "If you cannot pay for your own and your family's basic needs, you have a right to wirtschaftliche Sozialhilfe (financial social assistance). Call +423 236 72 72 and book a first talk. It covers living costs, rent and health costs.",
      "Können Sie den Lebensunterhalt für sich und Ihre Familie nicht bestreiten, haben Sie Anspruch auf wirtschaftliche Sozialhilfe. Rufen Sie +423 236 72 72 an und vereinbaren Sie ein Erstgespräch. Sie deckt Grundbedarf, Wohnen und Gesundheitskosten.",
    ),
    steps: [
      t(
        "Call +423 236 72 72 for an appointment.",
        "Unter +423 236 72 72 einen Termin vereinbaren.",
      ),
      t(
        "Fill in the application form and bring it to the first talk.",
        "Das Antragsformular ausfüllen und zum Erstgespräch mitbringen.",
      ),
      t(
        "Other worries too (family, work, housing, budget)? The same office's social workers advise you.",
        "Weitere Sorgen (Familie, Arbeit, Wohnen, Budget)? Die Sozialarbeitenden desselben Amtes beraten Sie.",
      ),
      t(
        "Debts to sort out: the debt advice of Caritas Liechtenstein, +423 340 53 00.",
        "Zur Schuldensanierung: Schuldenberatung der Caritas Liechtenstein, +423 340 53 00.",
      ),
    ],
    links: [
      link(
        "Social assistance: form and guide",
        "Sozialhilfe: Antrag und Leitfaden",
        `${PRIVATE}/notfall-und-katastrophenfall/soziale-und-finanzielle-hilfe/wirtschaftliche-sozialhillfe`,
      ),
      link(
        "Social advice",
        "Sozialberatung",
        `${PRIVATE}/notfall-und-katastrophenfall/soziale-und-finanzielle-hilfe/sozialberatung`,
      ),
    ],
    words:
      "welfare social assistance benefits broke no money poor food rent help Sozialhilfe Sozialamt Notlage pleite Geldsorgen Unterstützung",
    source: `${PRIVATE}/notfall-und-katastrophenfall/soziale-und-finanzielle-hilfe/wirtschaftliche-sozialhillfe`,
    readOn: "2026-12-26",
  },
  {
    id: "li-rent-help",
    topic: "home",
    title: t("Rent contributions for families", "Mietbeiträge für Familien"),
    office: "Amt für Soziale Dienste",
    offices: ["li-amt-fuer-soziale-dienste"],
    body: t(
      "Families and single parents with a low income can get money towards their rent. It is paid from the month your complete application arrives, so send it soon.",
      "Familien und Alleinerziehende mit kleinem Einkommen können einen Beitrag an die Miete erhalten. Er wird ab dem Monat bezahlt, in dem der vollständige Antrag eintrifft, also bald einreichen.",
    ),
    who: t(
      "Families and single parents with dependent children who rent and have lived in Liechtenstein for at least one year. Yearly household income at most CHF 58'355 for 2 people, up to CHF 84'880 for 6 or more.",
      "Familien und Alleinerziehende mit unterhaltsabhängigen Kindern, die zur Miete wohnen und seit mindestens einem Jahr in Liechtenstein leben. Haushaltseinkommen höchstens Fr. 58'355 bei 2 Personen, bis Fr. 84'880 bei 6 oder mehr.",
    ),
    steps: [
      t(
        "Check income and flat size: normally at most 3½ rooms for two people, one more room per further person; no expensive or luxury flats.",
        "Einkommen und Wohnungsgrösse prüfen: in der Regel höchstens 3½ Zimmer für zwei Personen, je weitere Person ein Zimmer mehr; keine teuren oder luxuriösen Wohnungen.",
      ),
      t(
        "Apply in the online counter, or with the form from the Amt für Soziale Dienste or your commune, with all documents.",
        "Im Onlineschalter beantragen, oder mit dem Formular vom Amt für Soziale Dienste oder der Gemeinde, mit allen Unterlagen.",
      ),
      t(
        "Report a move or any change in your household or money at once. Your details are checked every year.",
        "Umzug und Änderungen der persönlichen oder finanziellen Verhältnisse sofort melden. Die Angaben werden jährlich überprüft.",
      ),
    ],
    next: t(
      "You get a written decision (Verfügung) with the amount; it is paid monthly, normally to you.",
      "Sie erhalten eine Verfügung mit dem Betrag; er wird monatlich bezahlt, üblicherweise an Sie.",
    ),
    links: [
      link(
        "Rent contributions: online application",
        "Mietbeiträge: Antrag online",
        `${PRIVATE}/familie-ehe-partnerschaft/finanzielle-hilfen/mietbeitraege`,
      ),
      link(
        "Leaflet with income limits",
        "Merkblatt mit Einkommensgrenzen",
        `${FILES}/amt-fuer-soziale-dienste/merkblatt-mietbeitraege-2024-v2.pdf`,
      ),
    ],
    words:
      "rent subsidy housing benefit allowance cannot pay rent family flat Mietbeitrag Mietbeiträge Wohngeld Mietzuschuss Miete",
    source: `${FILES}/amt-fuer-soziale-dienste/merkblatt-mietbeitraege-2024-v2.pdf`,
    readOn: "2026-12-26",
  },
  {
    id: "li-work-permit",
    topic: "work",
    title: t(
      "Working here while living abroad (Grenzgänger)",
      "Hier arbeiten und im Ausland wohnen (Grenzgänger)",
    ),
    office: "Ausländer- und Passamt",
    offices: ["li-auslaender-und-passamt"],
    body: t(
      "EEA citizens only report the job: it must reach the Ausländer- und Passamt (migration office) at the latest 10 days after you start. Citizens of other countries (not EEA or Swiss) need a permit first: apply at least 14 days before, and do not start without it.",
      "EWR-Staatsangehörige melden die Stelle nur: spätestens 10 Tage nach Stellenantritt beim Ausländer- und Passamt. Drittstaatsangehörige brauchen zuerst eine Bewilligung: Gesuch mindestens 14 Tage vorher, ohne sie nicht beginnen.",
    ),
    who: t(
      "Cross-border workers who go home every working day. EEA citizens in care work or in catering with split shifts may be freed from that, but must go home at least once a week.",
      "Grenzgänger, die an jedem Arbeitstag nach Hause zurückkehren. EWR-Staatsangehörige in der Pflege oder im Gastgewerbe mit Zimmerstunden können davon befreit werden, müssen aber mindestens einmal pro Woche heimkehren.",
    ),
    steps: [
      t(
        "EEA employee: your employer sends the notification (eGMB). If you are self-employed, send it yourself.",
        "EWR-Angestellte: Der Arbeitgeber meldet (eGMB). Selbständige melden selbst.",
      ),
      t(
        "You get the Grenzgängermeldebestätigung (GMB). It ends with the job; send it back then.",
        "Sie erhalten die Grenzgängermeldebestätigung (GMB). Sie erlischt mit der Stelle; dann zurücksenden.",
      ),
      t(
        "Other nationality: file the request for a Grenzgängerbewilligung with the papers on the checklist, and wait for the permit.",
        "Andere Staatsangehörigkeit: Gesuch um Grenzgängerbewilligung mit den Unterlagen der Checkliste einreichen und die Bewilligung abwarten.",
      ),
      t(
        "Questions: bewilligungen.apa@llv.li or +423 236 61 41.",
        "Fragen: bewilligungen.apa@llv.li oder +423 236 61 41.",
      ),
    ],
    links: [
      link(
        "Notification for EEA citizens",
        "Meldung für EWR-Staatsangehörige (GMB)",
        `${ADMIN}/auslaender-und-passamt/erwerbstaetigkeit-ohne-wohnsitznahme/grenzgaengermeldebestaetigung-fuer-ewrstaatsangehoerige-gmb-`,
      ),
      link(
        "Permit for other nationals",
        "Bewilligung für Drittstaatsangehörige (G)",
        `${ADMIN}/auslaender-und-passamt/erwerbstaetigkeit-ohne-wohnsitznahme/grenzgaengerbewilligung-fuer-drittstaatsangehoerige-g-`,
      ),
    ],
    words:
      "cross-border commuter work permit job live in Austria Switzerland Germany notification Grenzgänger Arbeitsbewilligung Meldebestätigung GMB pendeln Stellenantritt",
    source: `${ADMIN}/auslaender-und-passamt/erwerbstaetigkeit-ohne-wohnsitznahme/grenzgaengermeldebestaetigung-fuer-ewrstaatsangehoerige-gmb-`,
    readOn: "2026-12-26",
  },
  {
    id: "li-business",
    topic: "business",
    title: t("Starting a business: the trade licence", "Ein Gewerbe eröffnen"),
    office: "Amt für Volkswirtschaft",
    offices: ["li-amt-fuer-volkswirtschaft"],
    body: t(
      "Find out whether your trade is a simple one (you register it) or needs a permit (bewilligungspflichtig). File online in eGewerbe with all proofs. A permit trade may start only once the permit is given.",
      "Klären Sie, ob Ihr Gewerbe anmeldepflichtig oder bewilligungspflichtig ist. Reichen Sie online im eGewerbe alle Nachweise ein. Ein bewilligungspflichtiges Gewerbe darf erst mit der Bewilligung beginnen.",
    ),
    who: t(
      "People able to act legally and reliable: EEA and Swiss citizens, their family members and others entitled under free movement; other nationals only after 5 years of unbroken residence here. You need business premises and a delivery address in Liechtenstein, and for qualified trades the professional qualification.",
      "Handlungsfähige und zuverlässige Personen: EWR- und Schweizer Staatsangehörige, ihre Familienangehörigen und weitere Freizügigkeitsberechtigte; Drittstaatsangehörige erst nach 5 Jahren ununterbrochenem Wohnsitz. Nötig sind Betriebsstätte und Zustelladresse in Liechtenstein, bei qualifizierten Gewerben die fachliche Eignung.",
    ),
    bring: [
      t(
        "Criminal record extract and extract from the Pfändungsregister (debt enforcement register)",
        "Strafregisterauszug und Pfändungsregisterauszug",
      ),
      t(
        "Proof of identity; permit (other nationals); diplomas or work references where needed",
        "Identitätsnachweis; Aufenthaltsausweis (Drittstaatsangehörige); Diplome oder Arbeitszeugnisse, wo nötig",
      ),
      t(
        "Site plan, land register extract, rental contract or similar, and an exact description of the business",
        "Plan des Standorts, Grundbuchauszug, Mietvertrag oder Gleichwertiges und eine genaue Beschreibung des Gewerbezwecks",
      ),
    ],
    steps: [
      t(
        "Look up your trade in the list of permit trades (Anhang 3 of the Gewerbeverordnung).",
        "Ihr Gewerbe in der Liste der bewilligungspflichtigen Gewerbe nachschlagen (Anhang 3 der Gewerbeverordnung).",
      ),
      t(
        "Simple trade: register it with all proofs. If you meet the conditions, you may start with the registration.",
        "Anmeldepflichtiges Gewerbe: mit allen Nachweisen anmelden. Erfüllen Sie die Voraussetzungen, dürfen Sie mit der Anmeldung beginnen.",
      ),
      t(
        "Permit trade: apply and wait for the permit.",
        "Bewilligungspflichtiges Gewerbe: Bewilligung beantragen und abwarten.",
      ),
      t("Pay the fee.", "Die Gebühr bezahlen."),
    ],
    fee: t(
      "Registration CHF 250 for a person, CHF 500 for a company or partnership; permit CHF 500 or CHF 1'000.",
      "Anmeldung Fr. 250 (natürliche Person) oder Fr. 500 (juristische Person, Personengesellschaft); Bewilligung Fr. 500 oder Fr. 1'000.",
    ),
    time: t(
      "The office checks within 3 months of the complete file.",
      "Das Amt prüft innert 3 Monaten ab vollständigem Eingang.",
    ),
    next: t(
      "You are entered in the Gewerberegister and get an extract. If refused, you get a decision you can appeal against. Trading without the licence can be fined up to CHF 20'000.",
      "Sie werden ins Gewerberegister eingetragen und erhalten einen Auszug. Bei Ablehnung erhalten Sie eine anfechtbare Verfügung. Gewerbe ohne Berechtigung: Busse bis Fr. 20'000.",
    ),
    links: [
      link(
        "eGewerbe: file online",
        "eGewerbe: online einreichen",
        `${ADMIN}/amt-fuer-volkswirtschaft/egewerbe`,
      ),
      link(
        "Trade with premises: rules and papers",
        "Gewerbeausübung mit Niederlassung",
        `${ADMIN}/amt-fuer-volkswirtschaft/wirtschaft-gewerbe/gewerbeausuebung-mit-niederlassung`,
      ),
      link("The trade law", "Gewerbegesetz", `${LAWS}/2020415000`),
      link("The ordinance with the fees", "Gewerbeverordnung mit Gebühren", `${LAWS}/2020469000`),
    ],
    words:
      "start a business self-employed trade licence open shop freelance company permit Gewerbe Gewerbebewilligung selbständig machen Firma Laden eröffnen Gewerbeschein",
    source: `${ADMIN}/amt-fuer-volkswirtschaft/wirtschaft-gewerbe/gewerbeausuebung-mit-niederlassung`,
    readOn: "2026-12-26",
  },
  {
    id: "li-company",
    topic: "business",
    title: t(
      "Founding an association or a company (Handelsregister)",
      "Verein oder Firma gründen (Handelsregister)",
    ),
    office: "Amt für Justiz, Abteilung Handelsregister",
    offices: ["li-amt-fuer-justiz"],
    body: t(
      "A non-commercial Verein (association) exists once its statutes show that it wants to be one; some must still enter the Handelsregister (commercial register). A GmbH (limited company) must be registered. The Amt für Justiz does not draft your documents.",
      "Ein nicht wirtschaftlicher Verein entsteht, sobald die Statuten den Willen dazu zeigen; manche müssen dennoch ins Handelsregister. Eine GmbH muss eingetragen werden. Das Amt für Justiz erstellt keine Urkunden oder Verträge.",
    ),
    steps: [
      t(
        "Verein: write statutes and hold the founding. No minimum capital.",
        "Verein: Statuten schreiben und gründen. Kein Mindestkapital.",
      ),
      t(
        "A Verein must register if it runs a commercial business, needs an audit or mainly collects or hands out money for charitable ends (with exceptions on request). Others may register.",
        "Ein Verein muss sich eintragen, wenn er ein kaufmännisches Gewerbe führt, revisionspflichtig ist oder überwiegend Vermögen für gemeinnützige Zwecke sammelt oder verteilt (Ausnahmen auf Antrag). Andere dürfen.",
      ),
      t(
        "GmbH: at least CHF 10'000 capital, fully paid in at founding; the founding is notarised, or in certain cases done in a simplified way. Then register it.",
        "GmbH: mindestens Fr. 10'000 Stammkapital, bei Gründung voll einbezahlt; die Gründung wird öffentlich beurkundet oder unter Voraussetzungen vereinfacht. Dann eintragen lassen.",
      ),
      t(
        "Sole proprietorship (Einzelfirma) with a commercial business: register it. Most trades are exempt up to CHF 300'000 yearly turnover.",
        "Einzelfirma mit kaufmännisch geführtem Gewerbe: eintragen. Die meisten Gewerbe sind bis Fr. 300'000 Jahresumsatz befreit.",
      ),
      t(
        "Use the guides and templates for your legal form and send the application to the Handelsregister. Running a trade also needs a trade licence.",
        "Wegleitung und Vorlagen zu Ihrer Rechtsform verwenden und die Anmeldung beim Handelsregister einreichen. Für ein Gewerbe braucht es zusätzlich die Gewerbeberechtigung.",
      ),
    ],
    fee: t(
      "New entry: Verein CHF 100, Einzelfirma CHF 150, GmbH CHF 700; signatures and functions cost extra (not for a Verein).",
      "Neueintragung: Verein Fr. 100, Einzelfirma Fr. 150, GmbH Fr. 700; Zeichnungsberechtigungen und Funktionen kosten zusätzlich (ausser bei Vereinen).",
    ),
    links: [
      link(
        "Association: guide and templates",
        "Verein: Wegleitung und Vorlagen",
        `${PRIVATE}/beruf-und-arbeitsplatz/handelsregister/eintragungen/verein`,
      ),
      link(
        "Limited company: guide and templates",
        "GmbH: Wegleitung und Vorlagen",
        `${PRIVATE}/beruf-und-arbeitsplatz/handelsregister/eintragungen/gesellschaft-mit-beschraenkter-haftung`,
      ),
      link(
        "Sole proprietorship",
        "Einzelfirma",
        `${PRIVATE}/beruf-und-arbeitsplatz/handelsregister/eintragungen/einzelfirma`,
      ),
      link("Register fees", "Handelsregistergebühren", `${LAWS}/2003067000`),
    ],
    words:
      "association club society company incorporate register commercial register limited Verein gründen GmbH Firma gründen Handelsregister Eintrag Statuten Einzelfirma",
    source: `${PRIVATE}/beruf-und-arbeitsplatz/handelsregister/eintragungen/verein`,
    readOn: "2026-12-26",
  },
  {
    id: "li-debts",
    topic: "disputes",
    title: t("A payment order (Zahlbefehl) and debts", "Zahlbefehl und Schulden (Betreibung)"),
    office: "Fürstliches Landgericht",
    offices: ["li-landgericht"],
    body: t(
      "Got a Zahlbefehl (court payment order) you dispute? You have 14 days from delivery to object (Widerspruch) at the Landgericht, spoken or in writing, without giving reasons. If you neither pay nor object, the creditor can have your wages, accounts or things seized.",
      "Sie bestreiten einen Zahlbefehl? Sie haben ab Zustellung 14 Tage, um beim Landgericht Widerspruch zu erheben, mündlich oder schriftlich, ohne Begründung. Wer weder zahlt noch widerspricht, riskiert die Pfändung von Lohn, Konto oder Sachen.",
    ),
    steps: [
      t(
        "Note the day you received it. Pay within 14 days, or object within 14 days.",
        "Tag der Zustellung notieren. Innert 14 Tagen zahlen oder Widerspruch erheben.",
      ),
      t(
        "You owe only part? Say exactly which amount you dispute, or the objection counts for all of it.",
        "Sie schulden nur einen Teil? Den bestrittenen Betrag genau nennen, sonst gilt der Widerspruch für die ganze Forderung.",
      ),
      t(
        "Missed the deadline through no fault of yours? Ask for reinstatement (Wiedereinsetzung) within 14 days after the obstacle is gone and you learn of it.",
        "Frist unverschuldet verpasst? Binnen 14 Tagen nach Kenntnis und Wegfall des Hindernisses Wiedereinsetzung in den vorigen Stand verlangen.",
      ),
      t(
        "Get help: trainee lawyers at the Landgericht give free legal advice in simple cases; Caritas Liechtenstein helps with debts, +423 340 53 00.",
        "Hilfe holen: Die Gerichtspraktikanten am Landgericht beraten in einfachen Fällen unentgeltlich; die Caritas Liechtenstein hilft bei Schulden, +423 340 53 00.",
      ),
      t(
        "Need proof for a flat or a licence? Order an extract from the Pfändungsregister, giving your interest.",
        "Nachweis für Wohnung oder Bewilligung nötig? Einen Pfändungsregisterauszug mit Interessensnachweis bestellen.",
      ),
    ],
    fee: t("Extract from the Pfändungsregister: CHF 20.", "Pfändungsregisterauszug: Fr. 20."),
    time: t("14 days to object", "14 Tage für den Widerspruch"),
    next: t(
      "If you object in time, the order loses its force; the creditor is told and can still sue you.",
      "Bei rechtzeitigem Widerspruch verliert der Zahlbefehl seine Kraft; der Gläubiger wird verständigt und kann noch klagen.",
    ),
    links: [
      link(
        "Order a debt register extract",
        "Pfändungsregisterauszug bestellen",
        "https://www.llv.li/de/online-services/pfaendungsregisterauszug-bestellung-30951",
      ),
      link(
        "How debt enforcement works",
        "Erläuterungen zum Exekutionsverfahren",
        "https://www.gerichte.li/application/files/7016/4994/0393/Merkblatt_Exekutionsfuehrung_in_Liechtenstein_Juni_2021.pdf",
      ),
      link(
        "Debt advice (Caritas)",
        "Schuldenberatung (Caritas)",
        "https://www.caritas.li/Inhalt/24/schuldenberatung",
      ),
      link(
        "The law: payment orders, §§ 577 to 593",
        "Zivilprozessordnung, §§ 577 bis 593",
        `${LAWS}/1912009001`,
      ),
    ],
    words:
      "debt collection payment order owe money seizure wage garnishment bailiff Betreibung Zahlbefehl Schulden Pfändung Exekution Widerspruch Rechtsvorschlag Inkasso",
    source: `${LAWS}/1912009001`,
    readOn: "2026-12-26",
  },
  {
    id: "li-tenancy",
    topic: "home",
    title: t(
      "Renting: notice, rent rises and defects",
      "Mieten: Kündigung, Mieterhöhung und Mängel",
    ),
    office: "Fürstliches Landgericht",
    offices: ["li-landgericht"],
    body: t(
      "Received notice to leave your flat? You have only 4 weeks to contest it, or to ask for more time, by filing a claim at the Landgericht. A court notice (gerichtliche Aufkündigung) also gives 4 weeks to object.",
      "Kündigung erhalten? Sie haben nur 4 Wochen, um sie mit Klage beim Landgericht anzufechten oder eine Erstreckung zu verlangen. Auch bei einer gerichtlichen Aufkündigung laufen 4 Wochen für Einwendungen.",
    ),
    steps: [
      t(
        "Check the notice: flats need it in writing, with 3 months' notice to the end of a month (the contract may set a longer period or other dates). A landlord's notice must be sent separately to you and your spouse or registered partner.",
        "Kündigung prüfen: Sie muss schriftlich sein, Frist 3 Monate auf ein Monatsende (der Vertrag kann eine längere Frist oder andere Termine vorsehen). Der Vermieter muss sie Ihnen und Ihrem Ehegatten oder eingetragenen Partner separat zustellen.",
      ),
      t(
        "Contest a notice that is against good faith, for example because you claimed your rights. For exceptional hardship, ask for an extension (Erstreckung), at most 18 months; not after unpaid rent or serious misconduct.",
        "Eine gegen Treu und Glauben verstossende Kündigung anfechten, etwa weil Sie Ihre Rechte geltend machten. Bei aussergewöhnlicher Härte Erstreckung verlangen, höchstens 18 Monate; nicht bei Zahlungsrückstand oder schwerer Pflichtverletzung.",
      ),
      t(
        "Rent rise: it must be written, with date and reasons. Contest it at the Landgericht within 4 weeks of being told.",
        "Mieterhöhung: Sie muss schriftlich mit Datum und Begründung kommen. Innert 4 Wochen ab Mitteilung beim Landgericht anfechten.",
      ),
      t(
        "A defect: tell the landlord at once. You can ask for repair, a lower rent and damages; to deposit rent with the court, first set a deadline in writing and announce it.",
        "Mangel: sofort dem Vermieter melden. Sie können Behebung, Mietzinssenkung und Schadenersatz verlangen; vor einer Hinterlegung des Mietzinses beim Gericht schriftlich Frist setzen und sie ankündigen.",
      ),
    ],
    time: t("4 weeks to contest or ask for extension", "4 Wochen für Anfechtung oder Erstreckung"),
    links: [
      link("The tenancy law (ABGB, § 1090)", "Mietrecht (ABGB, § 1090)", `${LAWS}/1003001000`),
      link(
        "Court deadlines (ZPO, §§ 560 to 567)",
        "Fristen (ZPO, §§ 560 bis 567)",
        `${LAWS}/1912009001`,
      ),
    ],
    words:
      "rent tenant landlord eviction notice to quit flat repair mould increase Miete Mieter Vermieter Kündigung Wohnung Mängel Schimmel Mietzinserhöhung Mietrecht",
    source: `${LAWS}/1003001000`,
    readOn: "2026-12-26",
  },
  {
    id: "li-scholarship",
    topic: "money",
    title: t("Scholarship and study loan", "Stipendium und Ausbildungsdarlehen"),
    office: "Stipendienstelle des Schulamts",
    offices: ["li-stipendienstelle"],
    body: t(
      "Apply online to the Stipendienstelle as soon as your training or study section starts, at the latest within one year. Later applications are rejected. Scholarships are not repaid; loans are.",
      "Stellen Sie den Antrag online bei der Stipendienstelle gleich nach Beginn des Ausbildungsabschnitts, spätestens innert eines Jahres. Später wird zurückgewiesen. Stipendien muss man nicht zurückzahlen, Darlehen schon.",
    ),
    who: t(
      "People who at the start of the training have lived in Liechtenstein for 3 years without a break or 5 years in total (hardship exceptions), have finished compulsory school and are below pension age without a full IV pension.",
      "Wer bei Ausbildungsbeginn 3 Jahre ununterbrochen oder insgesamt 5 Jahre in Liechtenstein wohnt (Härtefälle ausgenommen), die Pflichtschule abgeschlossen hat, unter dem Rentenalter ist und keine volle IV-Rente bezieht.",
    ),
    steps: [
      t(
        "Read the guide (Wegleitung) and gather the documents it lists.",
        "Die Wegleitung lesen und die dort verlangten Unterlagen zusammenstellen.",
      ),
      t(
        "Log in with eID.li to the Ausbildungskonto and fill in the application.",
        "Mit eID.li im Ausbildungskonto anmelden und den Antrag ausfüllen.",
      ),
      t(
        "Send missing documents quickly, and later the proof of your studies by the date the office sets.",
        "Fehlende Unterlagen rasch nachreichen und später den Ausbildungsnachweis innert der gesetzten Frist.",
      ),
      t(
        "Questions: stipendienstelle@llv.li or +423 236 67 78.",
        "Fragen: stipendienstelle@llv.li oder +423 236 67 78.",
      ),
    ],
    next: t(
      "You get a decision; you can appeal within 14 days to the Beschwerdekommission für Verwaltungsangelegenheiten. A scholarship is paid after that period, at the earliest 8 weeks before the training period.",
      "Sie erhalten eine Verfügung; innert 14 Tagen ist Beschwerde bei der Beschwerdekommission für Verwaltungsangelegenheiten möglich. Ausbezahlt wird das Stipendium danach, frühestens 8 Wochen vor dem Ausbildungszeitraum.",
    ),
    links: [
      link(
        "Scholarship office and questions",
        "Stipendienstelle und Fragen",
        `${PRIVATE}/bildung/schule-und-studium/stipendienstelle-des-schulamts`,
      ),
      link("The scholarship law", "Stipendiengesetz", `${LAWS}/2004262000`),
    ],
    words:
      "scholarship grant student loan study funding tuition apprenticeship further training Stipendium Stipendien Darlehen Studium Ausbildung Weiterbildung Ausbildungsbeihilfe",
    source: `${PRIVATE}/bildung/schule-und-studium/stipendienstelle-des-schulamts`,
    readOn: "2026-12-26",
  },
  {
    id: "li-customs",
    topic: "everyday",
    title: t("Bringing goods into Liechtenstein", "Waren nach Liechtenstein einführen"),
    office: "Bundesamt für Zoll und Grenzsicherheit (BAZG, Schweiz)",
    offices: [],
    body: t(
      "Liechtenstein is in the Swiss customs area, so the Swiss customs office BAZG and its rules apply. Goods for yourself or as gifts are free of VAT up to CHF 150 per person per day. Above that, you pay VAT on the whole value.",
      "Liechtenstein gehört zum Schweizer Zollgebiet, es gelten das BAZG und sein Recht. Waren für Sie selbst oder als Geschenk sind pro Person und Tag bis Fr. 150 mehrwertsteuerfrei. Darüber ist der ganze Wert steuerpflichtig.",
    ),
    steps: [
      t(
        "Add up everything you bring, with food, alcohol and tobacco; your own used things and travel food do not count.",
        "Alle mitgebrachten Waren zusammenzählen, auch Essen, Alkohol und Tabak; persönliche Gebrauchsgegenstände und Reiseproviant zählen nicht.",
      ),
      t(
        "Free of duty per person and day: 1 kg of meat, 5 litres of drinks up to 18% alcohol, 1 litre above that, 250 cigarettes or 250 g of other tobacco (alcohol and tobacco from age 17).",
        "Zollfrei pro Person und Tag: 1 kg Fleisch, 5 Liter Getränke bis 18% Alkohol, 1 Liter darüber, 250 Zigaretten oder 250 g anderer Tabak (Alkohol und Tabak ab 17 Jahren).",
      ),
      t(
        "Over a limit? Declare and pay, for example in the QuickZoll app before you cross.",
        "Über der Grenze? Anmelden und bezahlen, zum Beispiel vor dem Grenzübertritt in der App QuickZoll.",
      ),
      t(
        "Some goods are banned or restricted: protected species, fakes, weapons, fireworks, medicines. Ordered goods by post follow other rules.",
        "Manche Waren sind verboten oder beschränkt: geschützte Arten, Fälschungen, Waffen, Feuerwerk, Medikamente. Für Postsendungen gelten andere Regeln.",
      ),
    ],
    fee: t(
      "VAT 8.1%; 2.6% on food, books and medicines",
      "Mehrwertsteuer 8.1%; 2.6% auf Lebensmittel, Bücher und Medikamente",
    ),
    links: [
      link(
        "The CHF 150 limit",
        "Wertfreigrenze 150 Franken",
        `${BAZG}/wertfreigrenze-mehrwertsteuer-einreise-150-franken`,
      ),
      link(
        "Food, alcohol and tobacco limits",
        "Freimengen: Lebensmittel, Alkohol, Tabak",
        `${BAZG}/freimengen-lebensmittel-alkohol-tabak`,
      ),
      link(
        "Customs in Liechtenstein",
        "Grenzübertritt und Warenverkehr",
        `${PRIVATE}/mobilitaet-reisen-und-ausland/grenzuebertritt-und-warenverkehr`,
      ),
    ],
    words:
      "customs import duty free allowance shopping abroad VAT meat alcohol cigarettes border Zoll Einfuhr verzollen Freimenge Wertfreigrenze Einkaufen Ausland",
    source: `${BAZG}/wertfreigrenze-mehrwertsteuer-einreise-150-franken`,
    readOn: "2026-12-26",
  },
  {
    id: "li-diploma",
    topic: "work",
    title: t("Having a foreign qualification recognised", "Ausländisches Diplom anerkennen lassen"),
    office: "Amt für Volkswirtschaft",
    offices: ["li-amt-fuer-volkswirtschaft"],
    body: t(
      "You need recognition to work in a regulated profession, mainly in health, safety and social work, for example as a doctor or teacher. The profession list shows which office decides.",
      "Eine Anerkennung braucht, wer in einem reglementierten Beruf arbeiten will, vor allem in Gesundheit, Sicherheit und Sozialem, etwa als Ärztin oder Lehrer. Die Berufsliste zeigt, welches Amt zuständig ist.",
    ),
    steps: [
      t(
        "Look up your profession in the Berufsliste.",
        "Ihren Beruf in der Berufsliste nachschlagen.",
      ),
      t(
        "Follow the link to the office responsible and send it your diplomas and proof of experience.",
        "Dem Link zur zuständigen Stelle folgen und Diplome und Nachweise der Berufserfahrung einreichen.",
      ),
      t(
        "Pharmacist, mountain guide, estate agent, general care nurse or physiotherapist from the EU or EEA: you can apply online for the European Professional Card (EBA).",
        "Apotheker, Bergführer, Immobilienmakler, Pflegefachperson oder Physiotherapeut aus EU oder EWR: Sie können online den Europäischen Berufsausweis (EBA) beantragen.",
      ),
    ],
    next: t(
      "Recognition or the card alone may not be enough: personal suitability or German language skills can also be required.",
      "Anerkennung oder Ausweis allein genügen nicht immer: Auch persönliche Eignung oder Deutschkenntnisse können verlangt werden.",
    ),
    links: [
      link(
        "List of regulated professions",
        "Berufsliste",
        `${ADMIN}/amt-fuer-volkswirtschaft/zentraler-unternehmensservice-eap-/berufsanerkennung-reglementierte-berufe-/berufsliste`,
      ),
      link(
        "European Professional Card",
        "Europäischer Berufsausweis",
        `${ADMIN}/amt-fuer-volkswirtschaft/zentraler-unternehmensservice-eap-/berufsanerkennung-reglementierte-berufe-/europaeischer-berufsausweis`,
      ),
    ],
    words:
      "foreign diploma degree qualification recognition equivalence nurse doctor teacher Diplom Abschluss Anerkennung Berufsanerkennung Zeugnis Beruf",
    source: `${ADMIN}/amt-fuer-volkswirtschaft/zentraler-unternehmensservice-eap-/berufsanerkennung-reglementierte-berufe-`,
    readOn: "2026-12-26",
  },
];

export const WORK_OFFICES: readonly Office[] = [
  {
    slug: "li-steuerverwaltung",
    name: "Steuerverwaltung",
    level: "country",
    within: [],
    phone: "+423 236 68 17",
    email: "info.stv@llv.li",
    website: `${ADMIN}/steuerverwaltung`,
    address: ["Aeulestrasse 38", "Postfach 684", "9490 Vaduz"],
    source: `${ADMIN}/steuerverwaltung`,
  },
  {
    slug: "li-ahv-iv-fak",
    name: "Liechtensteinische AHV-IV-FAK",
    level: "country",
    within: [],
    phone: "+423 238 16 16",
    website: `${AHV}/`,
    address: ["Gerberweg 2", "Postfach 84", "9490 Vaduz"],
    source: `${AHV}/ueber-uns/kontakt`,
  },
  {
    slug: "li-amt-fuer-soziale-dienste",
    name: "Amt für Soziale Dienste",
    level: "country",
    within: [],
    phone: "+423 236 72 72",
    email: "info.asd@llv.li",
    website: `${ADMIN}/amt-fuer-soziale-dienste`,
    address: ["Postplatz 2", "9494 Schaan"],
    source: `${ADMIN}/amt-fuer-soziale-dienste`,
  },
  {
    slug: "li-amt-fuer-gesundheit",
    name: "Amt für Gesundheit",
    level: "country",
    within: [],
    phone: "+423 236 73 46",
    email: "info.ag@llv.li",
    website: `${ADMIN}/amt-fuer-gesundheit`,
    address: ["Äulestrasse 51", "Postfach 684", "9490 Vaduz"],
    source: `${ADMIN}/amt-fuer-gesundheit`,
  },
  {
    slug: "li-amt-fuer-volkswirtschaft",
    name: "Amt für Volkswirtschaft",
    level: "country",
    within: [],
    phone: "+423 236 68 71",
    email: "info.avw@llv.li",
    website: `${ADMIN}/amt-fuer-volkswirtschaft`,
    address: ["Haus der Wirtschaft", "Poststrasse 1", "9494 Schaan"],
    source: `${ADMIN}/amt-fuer-volkswirtschaft`,
  },
  {
    slug: "li-amt-fuer-justiz",
    name: "Amt für Justiz",
    level: "country",
    within: [],
    phone: "+423 236 62 00",
    email: "info.aju@llv.li",
    website: `${ADMIN}/amt-fuer-justiz`,
    address: ["Giessenstrasse 3", "Postfach 684", "9490 Vaduz"],
    source: `${ADMIN}/amt-fuer-justiz`,
  },
  {
    slug: "li-stipendienstelle",
    name: "Stipendienstelle des Schulamts",
    level: "country",
    within: [],
    phone: "+423 236 67 78",
    email: "stipendienstelle@llv.li",
    website: `${PRIVATE}/bildung/schule-und-studium/stipendienstelle-des-schulamts`,
    address: ["Giessenstrasse 3", "Postfach 684", "9490 Vaduz"],
    source: `${FILES}/schulamt/broschueren/schulamt_antragsstellung_a5_2024_gzd.pdf`,
  },
];
