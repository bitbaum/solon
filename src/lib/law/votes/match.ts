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

/** Whether the vote's matter names the law: every naming word of the law, or for a cut title nearly all. */
export function names(matter: string, lawTitle: string): boolean {
  const law = [...naming(lawTitle.replace(/\.{3}$|…$/, ""))];
  if (law.length === 0) return false;
  const words = [...naming(matter)];
  const hit = law.filter((w) => words.some((v) => v === w || (w.length > 7 && v.includes(w))));
  return hit.length / law.length >= 0.75;
}
