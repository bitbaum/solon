/**
 * Two fixed rules for what a law forgot to follow: the law it was made under is gone, or the
 * office it sends people to is. No model reads anything here; each hit is then read by hand and
 * listed in data/law/faults/old.json, or in old-reviews.json with the reason it is none.
 */

const BASIS =
  /(?:auf ?grund|gestützt auf|in ausführung)[\s\S]*?(?:verordnet|erlässt|Meine Zustimmung|genehmigt|$)/i;
/** "in der Fassung des Gesetzes vom …, LGBl. 2003 Nr. 217": an amendment, which is in no list of acts. */
const AMENDMENT = /in der (?:\S+ )?Fassung[\s\S]*?LGBl\.? ?\d{4} ?Nr\. ?\d+/gi;

const key = (year: string, number: string) => `${year}.${number.padStart(3, "0")}`;

/** The acts a preamble names as what the act rests on, by their number in the Landesgesetzblatt. */
export function basesOf(preamble: string): string[] {
  const text = preamble.replace(/\s+/g, " ").slice(0, 3000);
  const basis = BASIS.exec(text)?.[0].replace(AMENDMENT, " ") ?? "";
  return [
    ...new Set([...basis.matchAll(/LGBl\.? ?(\d{4}) ?Nr\. ?(\d+)/g)].map((m) => key(m[1]!, m[2]!))),
  ];
}

/** "1972.032.002", the second act of an issue, is found under the issue's own number. */
export const issueOf = (lgbl: string): string => lgbl.split(".").slice(0, 2).join(".");

export const GONE_BODIES = {
  ptt: /\bPTT\b|\bPostcheckämter\b|\bTelefonamt(?:es|s)?\b/,
  biga: /\bBIGA\b|Bundesamt(?:es)? für Industrie, Gewerbe und Arbeit/,
  buwal: /Bundesamt(?:es)? für Umwelt, Wald und Landschaft/,
  guardianship: /\bVormundschaftsbehörden?\b/,
  insuranceCourt: /\bEidgenössischen? Versicherungsgericht(?:s|es)?\b/,
} as const;
export type GoneBody = keyof typeof GONE_BODIES;

/** Which of them a text names. Guardianship authorities are gone in Switzerland only. */
export const goneBodiesIn = (text: string, country: "li" | "ch"): GoneBody[] =>
  (Object.keys(GONE_BODIES) as GoneBody[]).filter(
    (body) => (country === "ch" || body !== "guardianship") && GONE_BODIES[body].test(text),
  );
