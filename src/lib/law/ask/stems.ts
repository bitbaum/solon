/**
 * The person's own words as a search of the law, with no model in between.
 *
 * The plan (plan.ts) asks a model for the words the law would use. On the free
 * models that plan is sometimes useless: on 2026-11-29 "Welche Kündigungsfrist
 * gilt hier für Mieter?" was planned as "Abruf", "Amtswochennummer" and
 * "Jahresende", the search found nothing that applied, and the answer said the
 * law names no notice period, while Art. 266a to 266f of the Code of
 * Obligations state it. Those articles hold neither "Kündigungsfrist" nor
 * "Mieter": they say "Miete von Wohnungen", "Frist von drei Monaten",
 * "kündigen". A search for the words as typed cannot find them; a search for
 * their stems does (measured on the live register: kündig & frist & miet
 * returns Art. 266a to 266k among its first sixteen federal hits).
 *
 * So each content word of the question becomes one idea: its stem as a
 * prefix, and for a German compound ("Kündigungsfrist") either the whole word
 * or both of its parts ("kündig" and "frist"). Every idea must be in the
 * provision. This runs beside the plan, never in its place: a question in
 * English or Russian shares no stems with a German text and finds nothing
 * here, and the plan still translates for it.
 */

/** Words that carry no subject: question words, articles, auxiliaries, "here". German, French, Italian, English. */
const STOP = new Set(
  `aber alle allem allen aller alles also auch auf aus bei beim bin bis bitte bist dann darf dass dein deine dem den denn der des
  die dies diese diesem diesen dieser dieses doch dort durch ein eine einem einen einer eines etwa euch falls fuer für gegen
  gelten gilt gibt haben habe hast hat hatte hier ich ihm ihn ihr ihre ihrem ihren ihrer immer ist jede jedem jeden jeder jedes
  kann kannst kein keine keinem keinen keiner können könnte man mein meine meinem meinen meiner mich mir mit muss müssen nach
  nicht noch nur oder ohne sein seine seinem seinen seiner sich sie sind soll sollen sollte über und uns unser unsere unter
  viel vom von vor wann warum was weil welche welchem welchen welcher welches wem wen wenn wer werde werden wie wieso wieviel
  wird wir wo wohin woher worden wurde würde zum zur zwischen lang lange länger hoch viele genau eigentlich
  alors avec aucun aussi autre avant avoir bien cela ces cet cette chez comme comment dans des dois doit donc dont elle elles
  encore entre est être fait faut ici ils leur leurs lors mais mes mon nos notre nous ont par pas peut peux plus pour pourquoi
  quand que quel quelle quelles quels qui quoi sans ses son sont sous sur tous tout toute toutes très une vos votre vous
  alla alle allo anche avere che chi come con cosa cui dalla dalle degli dei del della delle dello deve devo dove essere gli
  hanno loro nei nel nella nelle non perché più posso può quale quali quando quanto quello questa queste questi questo sono
  sua sue sugli sui sul sulla suo suoi tra una uno
  about after also apply applies are been before can could does for from has have here how into its may must not our shall
  should than that the their them then there these they this those was were what when where which who why will with would
  long much many exactly
  you your`
    .split(/\s+/)
    .filter(Boolean),
);

/**
 * Head nouns a German compound ends in, as the law writes them apart or together:
 * "Kündigungsfrist" is "Frist … kündigen" in the text of the rule. Longest first.
 */
const TAILS = [
  "bewilligung",
  "verhältnis",
  "verfahren",
  "erhöhung",
  "vertrag",
  "pflicht",
  "abgabe",
  "gebühr",
  "steuer",
  "schutz",
  "verbot",
  "dauer",
  "frist",
  "recht",
  "abzug",
  "alter",
  "busse",
  "strafe",
  "lohn",
  "zins",
  "zeit",
].sort((a, b) => b.length - a.length);

/** Endings a German, French or Italian word sheds; the stem is searched as a prefix, so a short stem only widens. */
const ENDINGS = [
  "ungen",
  "ungs",
  "ung",
  "ements",
  "ement",
  "ations",
  "ation",
  "azione",
  "azioni",
  "ern",
  "en",
  "er",
  "es",
  "em",
  "e",
  "s",
  "n",
  "i",
  "o",
  "a",
];

const MIN_STEM = 4;

/** A word without its ending, never shorter than four letters. */
export function stemOf(word: string): string {
  for (const ending of ENDINGS) {
    if (word.length - ending.length >= MIN_STEM && word.endsWith(ending))
      return word.slice(0, -ending.length);
  }
  return word;
}

/** One idea of the question: a word of it, and the two parts of the word when it is a compound. */
export interface Idea {
  /** The word's stem, searched as a prefix. */
  stem: string;
  /** For a compound: the stems of its parts, both of which a provision may hold in its place. */
  parts?: [string, string];
}

/** The joining "s" of a compound ("Kündigung-s-frist") is not part of the first word. */
const head = (text: string): string => stemOf(text.replace(/s$/, ""));

export function ideaOf(word: string): Idea {
  for (const tail of TAILS) {
    if (!word.endsWith(tail) || word === tail) continue;
    const first = head(word.slice(0, -tail.length));
    if (first.length >= MIN_STEM) return { stem: stemOf(word), parts: [first, tail] };
  }
  return { stem: stemOf(word) };
}

/** At most this many ideas: more than that and no provision holds them all. */
const MAX_IDEAS = 4;

/** The question's content words as ideas, in the order typed, none twice. */
export function questionIdeas(question: string): Idea[] {
  const words = (question.toLowerCase().match(/\p{L}+/gu) ?? []).filter(
    (word) => word.length >= MIN_STEM && !STOP.has(word),
  );
  const seen = new Set<string>();
  const ideas: Idea[] = [];
  for (const word of words) {
    const idea = ideaOf(word);
    if (seen.has(idea.stem)) continue;
    seen.add(idea.stem);
    ideas.push(idea);
    if (ideas.length === MAX_IDEAS) break;
  }
  return ideas;
}

/** ü → ue and ue → ü, as search.ts does: the law is found whichever way its publisher spells it. */
const spellings = (stem: string): string[] => {
  const folded = stem.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
  const umlauted = stem.replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/ue/g, "ü");
  return [...new Set([stem, folded, umlauted])];
};

/** A stem as a prefix, in each of its spellings. */
const prefix = (stem: string) => {
  const all = spellings(stem).map((s) => `${s}:*`);
  return all.length > 1 ? `(${all.join(" | ")})` : all[0]!;
};

/**
 * The ideas as one tsquery: every idea must be there; a compound is there as
 * itself or as both of its parts. Empty when the question has fewer than two
 * ideas: one stem alone ("frist") matches half the law and says nothing.
 */
export function ideasQuery(ideas: readonly Idea[]): string {
  if (ideas.length < 2) return "";
  return ideas
    .map((idea) =>
      idea.parts
        ? `(${prefix(idea.stem)} | (${prefix(idea.parts[0])} & ${prefix(idea.parts[1])}))`
        : prefix(idea.stem),
    )
    .join(" & ");
}
