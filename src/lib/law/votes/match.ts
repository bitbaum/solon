/**
 * Which law a vote passed, by two things both records state: the day, which a law of Liechtenstein
 * and of the Swiss Confederation carries in its title, and the law's own name. No guess: a vote whose
 * day fits but whose name does not is left without a law.
 */
const MONTHS =
  "januar februar märz april mai juni juli august september oktober november dezember".split(" ");

/** "Gesetz vom 8. Mai 2026 über …" gives 2026-05-08. */
export function passedOn(title: string): string | null {
  const m = /\bvom (\d{1,2})\.\s*(\p{L}+) (\d{4})/u.exec(title);
  const month = m ? MONTHS.indexOf(m[2]!.toLowerCase()) + 1 : 0;
  return m && month ? `${m[3]}-${String(month).padStart(2, "0")}-${m[1]!.padStart(2, "0")}` : null;
}

const EVERYDAY = new Set(
  "gesetz gesetzes über betreffend abänderung änderung schaffung erlass totalrevision teilrevision sowie weiterer weitere gesetze lesung bericht antrag regierung landtag liechtenstein fürstentum bundesgesetz verfassungsgesetz finanzbeschluss".split(
    " ",
  ),
);
/** The words that name a law, without case endings: "Jugendgesetzes" and "Jugendgesetz" are one. */
export const naming = (title: string): Set<string> =>
  new Set(
    title
      .toLowerCase()
      .replace(/\([^)]*\)|\[[^\]]*\]|\bvom \d.*?\d{4}/g, " ")
      .split(/[^\p{L}]+/u)
      .filter((w) => w.length > 4 && !EVERYDAY.has(w))
      .map((w) => w.replace(/(?:es|en|er|em|e|s|n)$/, "")),
  );

/** Whether some words name the law: every naming word of the law, or nearly all. */
export function names(words: string, lawTitle: string): boolean {
  const cut = /(\.{3}|…)$/.test(lawTitle);
  // A title cut short ends in half a word.
  const law = [...naming(cut ? lawTitle.replace(/\S*$/, "") : lawTitle)];
  if (law.length === 0) return false;
  const said = [...naming(words)];
  const hit = law.filter((w) => said.some((v) => v === w || (w.length > 7 && v.includes(w))));
  return hit.length / law.length >= 0.75;
}

/** A question that says which law it is about: "Schlussabstimmung über das Mediengesetz". */
const ownLaw = (question: string) => naming(question.replace(/schlussabstimmung/i, " ")).size > 0;

/**
 * The final vote that passed a law, among those of its day. Laws passed together share one matter that
 * lists them all, so a question that names a law speaks for that law only. The last one counts, as a vote
 * is sometimes repeated.
 */
export function voteOf<
  V extends { matter: string; question: string; final: boolean; takenAt: string },
>(lawTitle: string, votes: readonly V[]): V | null {
  const day = passedOn(lawTitle);
  if (!day) return null;
  const that = votes
    .filter((v) => v.final && v.takenAt.startsWith(day))
    .sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  return (
    that.findLast((v) => names(v.question, lawTitle)) ??
    that.findLast((v) => !ownLaw(v.question) && names(v.matter, lawTitle)) ??
    null
  );
}
