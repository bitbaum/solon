/**
 * Does an office's page still say what a dealing says it does? Every amount, period and date a
 * dealing states is looked for on the pages it links. One that was there and no longer is has
 * probably changed, so the dealing says so until somebody has read the page again. A page that
 * changes in any other way (a new menu, a news item) is no reason to doubt anything.
 *
 * `data/government/watch.json` holds what was found, written by `pnpm run government:check`. It has
 * no dates in it: a check that finds nothing new changes nothing.
 */
import watch from "../../../data/government/watch.json";
import type { Helper } from "@/lib/config/services/help";
import { t, type Process } from "@/lib/config/services/process";

/** A dealing, or an organisation that helps beside the authorities. */
export type Stated = Process | Helper;
const isHelper = (d: Stated): d is Helper => "needs" in d;

export interface Watched {
  /** The facts its pages have been seen to state. */
  holds: string[];
  /** Those of them that are no longer there. */
  lost?: string[];
  /** Its pages that no longer exist. */
  gone?: string[];
}
export type Watch = Readonly<Record<string, Watched>>;

export const WORDS = [
  "ein",
  "zwei",
  "drei",
  "vier",
  "fünf",
  "sechs",
  "sieben",
  "acht",
  "neun",
  "zehn",
];
const MONTHS =
  "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember".split("|");
export const UNIT = "tag|woche|monat|jahr";
const NUMBER = `\\d+(?:[.,]\\d+)?|(?:${WORDS.join("|")})(?:e[mnrs]?)?`;

/** "Fr. 1'500.–" and "1 500 Franken" are the same amount: no thousands marks, a point for decimals. */
export const plain = (text: string): string =>
  text
    .toLowerCase()
    .replace(/(?<=\d)['’ \u00a0\u202f](?=\d{3}(?!\d))/g, "")
    .replace(/(?<=\d),(?=\d{1,2}(?!\d))/g, ".");
export const digits = (number: string): string => {
  const at = WORDS.findIndex((w) => number.startsWith(w));
  return at < 0 ? number.replace(/\.0+$/, "") : String(at + 1);
};
/** "Fr. 100'000 im Jahr" and "im Jahr 2027" hold a year, but no period. */
const aPeriod = (fact: string) => !/^\d{4,} \p{L}/u.test(fact);

/** The amounts, shares, periods and dates in a German text, each once, as "fr 140", "14 tag", "31. märz 2027". */
export function factsIn(german: string): string[] {
  const text = plain(german);
  const all = (pattern: string, name: (m: RegExpMatchArray) => string) =>
    [...text.matchAll(new RegExp(pattern, "gu"))].map(name);
  return [
    ...new Set([
      ...all(`(?:fr\\.|chf)\\s*(\\d+(?:\\.\\d+)?)`, (m) => `fr ${digits(m[1]!)}`),
      ...all(`(\\d+(?:\\.\\d+)?)\\s*(?:%|prozent)`, (m) => `${digits(m[1]!)} %`),
      ...all(
        `(?<![\\p{L}\\d.])(${NUMBER})\\s+(?:\\p{L}+e[nr]?\\s+)?(?:arbeits|kalender|werk)?(${UNIT})`,
        (m) => `${digits(m[1]!)} ${m[2]}`,
      ).filter(aPeriod),
      ...all(`(?<!\\d)(\\d{1,2}\\. (?:${MONTHS.join("|")})(?: \\d{4})?)`, (m) => m[1]!),
    ]),
  ];
}

/** Between a page's text and its scripts', where a number without its unit says nothing. */
export const IN_SCRIPTS = "\u0001";

/** A telephone number, a time or an address is looked for letter by letter, whatever stands between. */
const WRITTEN = "says ";
const bare = (text: string) => text.toLowerCase().replace(/[^\p{L}\d]/gu, "");

/** Whether a page states a fact, however it writes it. */
export function states(page: string, fact: string): boolean {
  if (fact.startsWith(WRITTEN)) return bare(page).includes(bare(fact.slice(WRITTEN.length)));
  const has = (pattern: string) => new RegExp(pattern, "u").test(page);
  const amount = /^fr (.+)$/.exec(fact)?.[1]?.replace(".", "\\.");
  if (amount)
    return (
      has(`(?:fr\\.?|chf|franken):?${amount}(?!\\d)`) ||
      has(`(?<!\\d)${amount}(?:\\.[-–—0]+)?(?:fr|chf|sfr)`) ||
      // In a table the currency stands in the heading; a small number alone would prove nothing.
      (Number(fact.slice(3)) >= 20 &&
        new RegExp(`(?<![\\d.])${amount}(?!\\d)`).test(page.split(IN_SCRIPTS)[0]!))
    );
  const share = /^(.+) %$/.exec(fact)?.[1]?.replace(".", "[.,]");
  if (share) return has(`(?<!\\d)${share}(?:%|prozent)`);
  const date = /^(\d+)\. (\p{L}+)(?: (\d{4}))?$/u.exec(fact);
  if (date) {
    const [, day, month, year = ""] = date;
    const number = MONTHS.indexOf(month!) + 1;
    return (
      has(`(?<!\\d)0?${day}\\.?${month}${year}`) ||
      has(`(?<!\\d)0?${day}\\.0?${number}\\.${year && `(?:${year}|${year.slice(2)}(?!\\d))`}`)
    );
  }
  const [count, unit] = fact.split(" ");
  // "innert 14 bis 30 Tagen", "14-tägig"
  return has(
    `(?<!\\d)${count!.replace(".", "[.,]")}(?:(?:bis|-|–)\\d+)?-?(?:\\p{L}{2,14}e[nr]?)?(?:arbeits|kalender|werk)?(?:${unit}|${unit === "tag" ? "täg" : unit === "jahr" ? "jähr" : unit})`,
  );
}

/** Everything a dealing says, in German: the language of nearly every page it rests on. */
export const factsOf = (d: Stated): string[] =>
  isHelper(d) ? factsOfHelper(d) : factsOfDealing(d);

/** Where, when and on which number, beside what every text is read for. */
const factsOfHelper = (h: Helper): string[] => {
  const text = [h.does, h.terms, h.when].flatMap((x) => x?.de ?? []).join("\n");
  const exact = [
    ...(h.phone ? [h.phone.replace(/^\+\d+ /, "")] : []),
    ...(h.where ? [h.where.split(/[,(]/)[0]!.trim()] : []),
    ...[...text.matchAll(/\b\d{1,2}\.\d{2}\b/g)].map((m) => m[0]),
  ];
  return [...new Set([...factsIn(text), ...exact.map((x) => `${WRITTEN}${x}`)])];
};

const factsOfDealing = (process: Process): string[] =>
  factsIn(
    [
      process.body,
      process.who,
      process.fee,
      process.time,
      process.next,
      ...(process.bring ?? []),
      ...process.steps,
    ]
      .flatMap((text) => text?.de ?? [])
      .join("\n"),
  );

export const pagesOf = (d: Stated): string[] => [
  ...new Set(
    [d.source, ...(isHelper(d) ? [d.url] : d.links.map((l) => l.url))].map((u) =>
      u.replace(/#.*$/, ""),
    ),
  ),
];

/** What a page answered: its text; "gone"; or "unread" when it could not be asked just now. */
export type Page = { text: string } | "gone" | "unread";

/**
 * What is known of a dealing after its pages were read again. Nothing is held against it on a day
 * one of them could not be read.
 */
export function look(process: Stated, pages: readonly Page[], before?: Watched): Watched {
  const facts = factsOf(process);
  const urls = pagesOf(process);
  const texts = pages.flatMap((page) => (typeof page === "object" ? [page.text] : []));
  const found = facts.filter((fact) => texts.some((text) => states(text, fact)));
  const held = (before?.holds ?? []).filter((fact) => facts.includes(fact));
  const wasLost = (before?.lost ?? []).filter((fact) => facts.includes(fact));
  const missing = held.filter((fact) => !found.includes(fact));
  const lost = pages.includes("unread") ? missing.filter((f) => wasLost.includes(f)) : missing;
  const gone = urls.filter((url, i) =>
    pages[i] === "unread" ? before?.gone?.includes(url) : pages[i] === "gone",
  );
  return {
    holds: [...new Set([...held, ...found])].sort(),
    ...(lost.length ? { lost } : {}),
    ...(gone.length ? { gone } : {}),
  };
}

/** Said on a dealing whose page changed, and given to whoever answers from it. */
export const PAGE_CHANGED = t(
  "The office has changed its page since we read it. What it costs or by when may be different now, so check there first.",
  "Die Stelle hat ihre Seite geändert, seit wir sie gelesen haben. Kosten oder Fristen können jetzt anders sein. Bitte dort zuerst nachsehen.",
);

const WATCH: Watch = watch;
/** Whether an official page a dealing rests on has changed since it was written, for what it states today. */
export function pageChanged(process: Stated, known: Watch = WATCH): boolean {
  const seen = known[process.id];
  if (!seen) return false;
  const facts = new Set(factsOf(process));
  const urls = new Set(pagesOf(process));
  return (
    (seen.lost ?? []).some((fact) => facts.has(fact)) ||
    (seen.gone ?? []).some((url) => urls.has(url))
  );
}
