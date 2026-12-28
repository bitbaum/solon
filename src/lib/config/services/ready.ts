/**
 * What a person can have done by saying one sentence: the message is written
 * for them and goes from their own mail or messenger, so no office's or
 * city's system is needed. The wording is fixed here and checked; a model
 * only puts what the person said about their own case into {what}. Each says
 * what the law gives them, by country, read at the law itself on 2026-12-28.
 *
 * The way that takes least from a person wins: a message before a paper.
 * `signed` is for the few where the law asks for a signature.
 */
import { t } from "./process";
import type { TaskText } from "./types";

export type Country = "ch" | "li";
export interface Ready {
  id: string;
  title: TaskText;
  /** What the law gives them, and what the message asks for, in one or two plain sentences. */
  does: TaskText;
  /** Who gets it. */
  to: "landlord" | "employer" | "firm" | "office";
  email?: string;
  /** Where it applies: a country with its article as the message names it, or one place. */
  law: Partial<Record<Country, string>>;
  place?: string;
  /** What a person says when they need it, in any of the languages. */
  said: RegExp;
  /** Must also be true of what they said. */
  and?: RegExp;
  /** What a model is told to put into {what}. */
  what: string;
  /** What someone might say. */
  example: TaskText;
  /** German: {what}, {law}, {by} (a day soon) and {street} are put in. */
  subject: string;
  text: string;
  /** Has to be signed and posted. */
  signed?: boolean;
  /** The dealing it settles, whose page and answers show it. */
  dealings?: readonly string[];
}

export const READY: readonly Ready[] = [
  {
    id: "repair",
    title: t("Get it repaired", "Reparieren lassen"),
    does: t(
      "Your landlord has to repair what you did not break. The message asks for a date and says that you may pay less rent until then.",
      "Was Sie nicht verschuldet haben, muss der Vermieter beheben. Die Nachricht verlangt einen Termin und hält fest, dass Ihnen bis dahin eine tiefere Miete zustehen kann.",
    ),
    to: "landlord",
    law: { ch: "Art. 259a OR", li: "§ 1090 Art. 20 ABGB" },
    said: /heating|boiler|hot water|\bleak|mou?ld|toilet|\bsink\b|shower|fridge|\boven\b|stove|dishwasher|washing machine|window|elevator|\blift\b|heizung|warmwasser|schimmel|undicht|wasserhahn|dusche|kühlschrank|backofen|herd|geschirrspüler|waschmaschine|fenster|chauffage|moisissure|riscaldamento|muffa|отоплени|плесен|холодильник/iu,
    and: /broke|not work|does ?n.t work|stopped|cold|\bleak|mou?ld|repair|fix|kaputt|defekt|funktionier|geht nicht|ausgefallen|kalt|schimmel|undicht|reparier|cassé|marche pas|panne|moisissure|rotto|non funziona|muffa|слома|не работа|плесен/iu,
    what: "What is broken or wrong in the flat, since when, and what it means for the people living there.",
    example: t(
      "Example: the heating has been broken since Monday",
      "Beispiel: Die Heizung ist seit Montag kaputt",
    ),
    subject: "Mangel in der Wohnung, bitte beheben",
    text: "In meiner Wohnung gibt es einen Mangel:\n\n{what}\n\nBitte lassen Sie ihn so rasch wie möglich beheben und sagen Sie mir bis am {by}, wann das geschieht. Solange der Mangel besteht, behalte ich mir eine Herabsetzung der Miete vor ({law}).",
    dealings: ["home-defects", "li-tenancy"],
  },
  {
    id: "noisy-neighbour",
    title: t("Stop the noise next door", "Lärm der Nachbarn beenden"),
    does: t(
      "Everybody in a rented house has to be considerate, and the landlord can demand it. The message asks them to step in. Often it is enough to speak to the neighbour first.",
      "Wer mietet, muss auf die Nachbarn Rücksicht nehmen, und der Vermieter kann das verlangen. Die Nachricht bittet ihn einzugreifen. Oft genügt es, zuerst mit den Nachbarn zu reden.",
    ),
    to: "landlord",
    law: { ch: "Art. 257f OR", li: "§ 1090 Art. 15 ABGB" },
    said: /neighbou?r|nachbar|voisin|vicin[oi]|сосед/iu,
    and: /nois|loud|music|party|lärm|laut|musik|bruit|musique|rumor|шум|музык/iu,
    what: "What the noise is, when and how often, and whether the person has already spoken to the neighbour.",
    example: t(
      "Example: my neighbour plays loud music every night",
      "Beispiel: Mein Nachbar hört jede Nacht laut Musik",
    ),
    subject: "Lärm im Haus",
    text: "Im Haus werde ich durch Lärm gestört:\n\n{what}\n\nMieterinnen und Mieter müssen aufeinander Rücksicht nehmen ({law}). Bitte sorgen Sie dafür, dass das aufhört, und sagen Sie mir bis am {by}, was Sie unternommen haben.",
    dealings: ["noise"],
  },
  {
    id: "new-tenant",
    title: t("Leave the flat early", "Früher aus der Wohnung"),
    does: t(
      "You may leave before the notice period ends if you propose somebody who can pay and takes the flat on the same terms. The message proposes them. The notice itself still has to be a signed paper.",
      "Sie können vor Ablauf der Frist ausziehen, wenn Sie jemanden vorschlagen, der zahlen kann und den Vertrag zu gleichen Bedingungen übernimmt. Die Nachricht schlägt diese Person vor. Die Kündigung selbst muss weiterhin unterschrieben auf Papier kommen.",
    ),
    to: "landlord",
    law: { ch: "Art. 264 OR", li: "§ 1090 Art. 34 ABGB" },
    said: /(leave|move out|get out|end|terminate|cancel)\P{L}.{0,40}(early|lease|flat|apartment)|(tak(e|es|ing)( over)?|übern[ai]mm\p{L}*).{0,25}(flat|apartment|lease|wohnung)|(flat|apartment|lease|wohnung).{0,25}übern[ie]hm\p{L}*|new tenant|nachmieter|früher.{0,30}(wohnung|auszieh|kündig)|vorzeitig|locataire de remplacement|quitter.{0,30}(avant|appartement)|subentrante|съехать раньше/iu,
    what: "By when the person wants to leave, and who the new tenant is (name and how to reach them). Where no new tenant was named, write '…' for the name.",
    example: t(
      "Example: I want to leave on 1 March and Anna Muster will take the flat",
      "Beispiel: Ich will am 1. März raus, Anna Muster übernimmt die Wohnung",
    ),
    subject: "Vorzeitige Rückgabe der Wohnung: Vorschlag für die Nachmiete",
    text: "Ich möchte meine Wohnung vorzeitig zurückgeben und schlage Ihnen jemanden für die Nachmiete vor ({law}):\n\n{what}\n\nDie Person ist bereit, den Mietvertrag zu den gleichen Bedingungen zu übernehmen. Bitte bestätigen Sie mir bis am {by}, dass Sie einverstanden sind.",
  },
  {
    id: "deposit",
    title: t("Get your deposit back", "Mietkaution zurückbekommen"),
    does: t(
      "The bank pays out your deposit when both sides agree. The message asks the landlord to agree. If they claim nothing through the authorities or a court within a year after you moved out, the bank has to pay you without them.",
      "Die Bank zahlt die Kaution aus, wenn beide Seiten zustimmen. Die Nachricht bittet um die Zustimmung. Macht der Vermieter innert einem Jahr nach dem Auszug nichts rechtlich geltend, muss die Bank auch ohne ihn zahlen.",
    ),
    to: "landlord",
    law: { ch: "Art. 257e OR", li: "§ 1090 Art. 14 ABGB" },
    said: /deposit|kaution|mietzinsdepot|garantie de loyer|caution|cauzione|deposito|залог/iu,
    and: /back|return|refund|pay|release|not giv|zurück|auszahl|freigab|nicht|rend|récup|restitu|верн/iu,
    what: "Which flat it was, when the person moved out and handed it over, and how much the deposit is.",
    example: t(
      "Example: I moved out in October and have not got my deposit back",
      "Beispiel: Ich bin im Oktober ausgezogen und habe die Kaution noch nicht zurück",
    ),
    subject: "Freigabe der Mietkaution",
    text: "Ich bitte Sie, meine Mietkaution freizugeben.\n\n{what}\n\nBitte senden Sie der Bank bis am {by} Ihre Zustimmung ({law}) und mir eine Kopie. Falls Sie Forderungen haben, schicken Sie mir bitte bis dann die Abrechnung mit den Belegen.",
  },
  {
    id: "reference",
    title: t("Get your work reference", "Arbeitszeugnis verlangen"),
    does: t(
      "Your employer has to give you a reference whenever you ask, also while you still work there.",
      "Der Arbeitgeber muss Ihnen jederzeit ein Zeugnis ausstellen, auch während Sie noch dort arbeiten.",
    ),
    to: "employer",
    law: { ch: "Art. 330a OR", li: "§ 1173a Art. 36 ABGB" },
    said: /(work|job|employ\p{L}*|written|interim) (reference|certificate)|reference (from|letter)|(arbeits|zwischen)zeugnis|certificat de travail|attestato di lavoro|рекомендаци|характеристик/iu,
    what: "What the person worked as and from when to when, and whether they still work there. Leave the rest out.",
    example: t(
      "Example: I need a reference from my job, I was a cook from 2023 to November 2026",
      "Beispiel: Ich brauche ein Arbeitszeugnis, ich war von 2023 bis November 2026 Koch",
    ),
    subject: "Bitte um ein Arbeitszeugnis",
    text: "Ich bitte Sie um ein Arbeitszeugnis über die Art und Dauer der Arbeit, meine Leistungen und mein Verhalten ({law}).\n\n{what}\n\nBitte senden Sie es mir bis am {by}.",
  },
  {
    id: "wages",
    title: t("Get the wages you are owed", "Ausstehenden Lohn verlangen"),
    does: t(
      "Wages are due at the end of each month unless something else was agreed. The message asks for the money by a day; after it, you can go to the justice of the peace or the court.",
      "Der Lohn ist Ende Monat fällig, wenn nichts anderes vereinbart ist. Die Nachricht setzt eine Frist; danach können Sie an die Schlichtungsstelle oder das Gericht gelangen.",
    ),
    to: "employer",
    law: { ch: "Art. 322 und 323 OR", li: "§ 1173a Art. 9 ABGB" },
    said: /wage|salary|\bpaid\b|\bpay me\b|overtime|lohn|gehalt|überstunden|salaire|stipendio|salario|зарплат/iu,
    and: /not (been )?(paid|pay)|has ?n.t|have ?n.t|did ?n.t|never|unpaid|owe|missing|late|nicht|kein|ausstehend|fehlt|pas (été )?pay|impayé|non .{0,20}pag|не .{0,20}(плат|получ)|задерж/iu,
    what: "Which months or hours were not paid, and how much money is missing.",
    example: t(
      "Example: my boss has not paid my wages for November",
      "Beispiel: Mein Chef hat den Lohn für November nicht bezahlt",
    ),
    subject: "Ausstehender Lohn",
    text: "Mein Lohn ist noch nicht vollständig bezahlt:\n\n{what}\n\nDer Lohn ist fällig ({law}). Bitte überweisen Sie mir den ausstehenden Betrag bis am {by} und schicken Sie mir die Abrechnung.",
    dealings: ["wage-claim"],
  },
  {
    id: "why-dismissed",
    title: t("Find out why you were dismissed", "Grund der Kündigung erfahren"),
    does: t(
      "If you ask, the employer has to give the reasons in writing. If they are unfair, you have to object in writing before your notice period ends.",
      "Auf Ihr Verlangen muss der Arbeitgeber die Kündigung schriftlich begründen. Ist der Grund missbräuchlich, müssen Sie vor Ablauf der Kündigungsfrist schriftlich Einsprache erheben.",
    ),
    to: "employer",
    law: { ch: "Art. 335 OR", li: "§ 1173a Art. 45 ABGB" },
    said: /\bfired\b|dismiss|laid off|let me go|sacked|(mir|wurde).{0,30}gekündigt|entlassen|licenci|licenziat|уволи/iu,
    and: /why|reason|unfair|warum|wieso|grund|begründ|unfair|pourquoi|raison|perch|motiv|почему|причин/iu,
    what: "When the person was given notice. Nothing else.",
    example: t(
      "Example: I was dismissed yesterday and do not know why",
      "Beispiel: Mir wurde gestern gekündigt und ich weiss nicht warum",
    ),
    subject: "Begründung der Kündigung",
    text: "Mein Arbeitsverhältnis wurde gekündigt.\n\n{what}\n\nBitte teilen Sie mir die Gründe schriftlich mit ({law}), und zwar bis am {by}.",
    dealings: ["unemployment", "li-unemployment"],
  },
  {
    id: "my-data",
    title: t("See what a company knows about you", "Erfahren, was eine Firma über Sie weiss"),
    does: t(
      "Any company has to tell you what it stores about you. The message asks for a copy and for the deletion of what it does not need. It may ask for proof that it is you.",
      "Jede Firma muss Ihnen sagen, was sie über Sie gespeichert hat. Die Nachricht verlangt eine Kopie und die Löschung dessen, was nicht nötig ist. Die Firma darf einen Nachweis verlangen, dass Sie es sind.",
    ),
    to: "firm",
    law: { ch: "Art. 25 DSG", li: "Art. 15 DSGVO" },
    said: /my (personal )?data|(data|information|stored|know\p{L}*) about me|meine daten|über mich (gespeichert|weiss)|mes données|dati personali|мои данные|обо мне/iu,
    what: "Which company it is and what the person has to do with it, for example as a customer, with a customer number if they gave one.",
    example: t(
      "Example: I want to know what my gym has stored about me",
      "Beispiel: Ich will wissen, was mein Fitnesscenter über mich gespeichert hat",
    ),
    subject: "Auskunft über meine Daten",
    text: "Bitte teilen Sie mir mit, welche Daten Sie über mich bearbeiten, wozu, woher sie stammen und an wen Sie sie weitergeben, und senden Sie mir eine Kopie ({law}).\n\n{what}\n\nDaten, die Sie nicht mehr brauchen oder nicht aufbewahren müssen, löschen Sie bitte und bestätigen Sie mir das.",
  },
  {
    id: "vaduz-residence",
    title: t("Order your proof of residence", "Wohnsitzbestätigung bestellen"),
    does: t(
      "The commune writes it when you say what it is for. It may ask you for proof that it is you, or for a fee.",
      "Die Gemeinde stellt sie aus, wenn Sie sagen, wofür Sie sie brauchen. Sie kann einen Nachweis, dass Sie es sind, oder eine Gebühr verlangen.",
    ),
    to: "office",
    email: "einwohnerkontrolle@vaduz.li",
    law: { li: "" },
    place: "vaduz",
    said: /(proof|certificate|confirmation) of (residence|address)|wohnsitz(bestätigung|bescheinigung)|(attestation|certificat) de (domicile|résidence)|certificato di (residenza|domicilio)|справк\p{L}* о (месте|регистрац)/iu,
    what: "What the certificate is needed for. Nothing else.",
    example: t(
      "Example: I need proof of residence for my bank",
      "Beispiel: Ich brauche eine Wohnsitzbestätigung für die Bank",
    ),
    subject: "Bestellung einer Wohnsitzbestätigung",
    text: "Bitte stellen Sie mir eine Wohnsitzbestätigung aus.\n\n{what}\n\nMeine Adresse: {street}\n\nFalls Sie dafür noch etwas von mir brauchen oder eine Gebühr anfällt, geben Sie mir bitte Bescheid.",
    dealings: ["vaduz-certificates"],
  },
  {
    id: "payment-order",
    title: t("Stop a payment order", "Rechtsvorschlag erheben"),
    does: t(
      "You have 10 days from the day you got it. You need no reasons, and the other side then has to prove the debt. Quickest: say “Rechtsvorschlag” to the person who hands it over, or at the office's counter. Otherwise sign this and post it.",
      "Sie haben 10 Tage ab Erhalt. Gründe brauchen Sie keine; danach muss die andere Seite die Schuld beweisen. Am schnellsten: «Rechtsvorschlag» sagen, wenn man Ihnen den Zahlungsbefehl übergibt, oder am Schalter des Amts. Sonst dies unterschreiben und einschreiben schicken.",
    ),
    to: "office",
    law: { ch: "Art. 74 SchKG" },
    said: /payment order|zahlungsbefehl|rechtsvorschlag|commandement de payer|precetto esecutivo|платёжн\p{L}* (приказ|требован)/iu,
    what: "The number of the payment order and the day the person got it, if they said so. If they dispute only a part, that amount.",
    example: t(
      "Example: I got payment order number 123456 today and owe nothing",
      "Beispiel: Ich habe heute den Zahlungsbefehl Nr. 123456 erhalten und schulde nichts",
    ),
    subject: "Rechtsvorschlag",
    text: "Gegen den Zahlungsbefehl erhebe ich Rechtsvorschlag ({law}).\n\n{what}\n\nBitte bestätigen Sie mir den Rechtsvorschlag.",
    signed: true,
    dealings: ["payment-order"],
  },
  {
    id: "penalty",
    title: t("Contest a penalty order", "Einsprache gegen einen Strafbefehl"),
    does: t(
      "You have 10 days from the day you got it, and you need not give reasons. Sign this and send it by registered post to the authority that wrote to you. An ordinary fine is different: you contest that before you pay it.",
      "Sie haben 10 Tage ab Erhalt und müssen keine Gründe nennen. Unterschreiben und eingeschrieben an die Behörde schicken, die Ihnen geschrieben hat. Bei einer gewöhnlichen Busse ist es anders: Diese bestreiten Sie, bevor Sie zahlen.",
    ),
    to: "office",
    law: { ch: "Art. 354 StPO" },
    said: /penalty order|strafbefehl|ordonnance pénale|decreto d.accusa|уголовн\p{L}* приказ/iu,
    what: "The number and the date of the penalty order and the day the person got it, if they said so. No reasons and nothing about what happened.",
    example: t(
      "Example: I got a Strafbefehl today and do not agree",
      "Beispiel: Ich habe heute einen Strafbefehl erhalten und bin nicht einverstanden",
    ),
    subject: "Einsprache gegen den Strafbefehl",
    text: "Gegen den Strafbefehl erhebe ich Einsprache ({law}).\n\n{what}\n\nBitte bestätigen Sie mir den Eingang.",
    signed: true,
    dealings: ["fine"],
  },
  {
    id: "benefits",
    title: t("Contest a benefits decision", "Einsprache gegen eine Verfügung"),
    does: t(
      "You have 30 days, and it costs nothing. It has to say what you want instead and why. Sign it and send it by registered post to the office that decided. Where the letter names another way, such as an answer to a preliminary decision or a court, follow the letter.",
      "Sie haben 30 Tage, und es kostet nichts. Sie müssen sagen, was Sie stattdessen wollen und warum. Unterschreiben und eingeschrieben an die Stelle schicken, die entschieden hat. Nennt der Brief einen anderen Weg, etwa eine Antwort auf den Vorbescheid oder ein Gericht, gilt der Brief.",
    ),
    to: "office",
    law: { ch: "Art. 52 ATSG" },
    said: /\b(ahv|avs|suva|unemployment (fund|benefit)|supplementary benefit|premium reduction|accident insur\p{L}*)|arbeitslosen(kasse|geld)|ergänzungsleistung|zusatzleistung|prämienverbilligung|unfallversicherung/iu,
    and: /refus|reject|denied|object|appeal|contest|wrong decision|abgelehnt|ablehn|einsprache|verfügung|falsch|refusé|opposition|rifiut|отказ/iu,
    what: "What the office decided and on what date, what the person wants instead, and why, as far as they said it.",
    example: t(
      "Example: the unemployment fund refused me because they say I quit, but I was dismissed",
      "Beispiel: Die Arbeitslosenkasse hat abgelehnt, weil ich selbst gekündigt hätte, aber mir wurde gekündigt",
    ),
    subject: "Einsprache",
    text: "Gegen Ihre Verfügung erhebe ich Einsprache ({law}).\n\n{what}\n\nIch bitte Sie, den Entscheid in diesem Sinn zu ändern und mir den Eingang zu bestätigen.",
    signed: true,
  },
];
