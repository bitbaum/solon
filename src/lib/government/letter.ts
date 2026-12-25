/**
 * A letter to an office, in the writer's own words, in the form an office
 * expects. Built from plain data so it runs in the writer's browser: what they
 * type is never sent to Solon. The letter's own few words are German, the
 * language Zürich's offices work in.
 */
import { longDate, type Letter, type LetterWriter } from "@/lib/law/amend/letter";

export interface OfficeLetterInput {
  /** The address block; at least the office's name. */
  recipient: readonly string[];
  writer: LetterWriter;
  subject: string;
  text: string;
  /** ISO yyyy-mm-dd. */
  day: string;
}

const line = (s: string | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

export function officeLetter({ recipient, writer, subject, text, day }: OfficeLetterInput): Letter {
  const name = line(writer.name);
  const town = line(writer.town);
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    sender: [name, line(writer.street), town, line(writer.email)].filter(Boolean),
    recipient: [...recipient],
    placeAndDate: [town.replace(/^\d{4,5}\s+/, ""), longDate(day, "de")].filter(Boolean).join(", "),
    subject: line(subject),
    body: ["Sehr geehrte Damen und Herren", ...paragraphs, "Freundliche Grüsse"].map((t) => ({
      kind: "paragraph" as const,
      text: t,
    })),
    signature: [name].filter(Boolean),
    fileName: `brief-${day}.pdf`,
  };
}

/** The same words as an ordinary email, for questions; a formal request needs another way in. */
export function mailtoFor(email: string, subject: string, letter: Letter): string {
  const body = [...letter.body.map((b) => b.text), letter.sender.join("\n")].join("\n\n");
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(line(subject))}&body=${encodeURIComponent(body)}`;
}

/** The letter that asks where something sent earlier stands. */
export const whereItStands = (what: string, sentOn: string): { subject: string; text: string } => ({
  subject: `Stand des Verfahrens: ${line(what)}`,
  text: `Am ${longDate(sentOn, "de")} habe ich Ihnen folgendes Anliegen eingereicht: ${line(what)}.\n\nBitte teilen Sie mir mit, wo das Verfahren steht, ob Ihnen Unterlagen fehlen und bis wann ich mit einer Antwort rechnen kann.`,
});
