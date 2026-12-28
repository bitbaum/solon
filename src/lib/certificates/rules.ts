/**
 * What a certificate may say and how its code is written. Pure and free of the
 * database, so the questions on the screen and the server hold to the same rules.
 */
export const LAW_ANSWERS = ["no", "yes", "unsure"] as const;
/** Whether the law wants a paper of the state for the same thing. */
export type LawAnswer = (typeof LAW_ANSWERS)[number];
export const PAYERS = ["holder", "employer", "certifier", "nobody"] as const;
/** Who paid for the check: whoever reads a certificate should know. */
export type Payer = (typeof PAYERS)[number];

export const isLawAnswer = (v: string): v is LawAnswer =>
  (LAW_ANSWERS as readonly string[]).includes(v);
export const isPayer = (v: string): v is Payer => (PAYERS as readonly string[]).includes(v);

export const LINE_MAX = 120;
export const ASKS_MAX = 12;
export const KINDS_MAX = 40;

/** One line of visible text: no control or invisible characters, single spaces. */
const line = (text: string) =>
  text
    .normalize("NFKC")
    .replace(/[\p{Cc}\p{Co}\p{Cn}]|(?![\u200c\u200d])\p{Cf}/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
/** The line as it will be shown, or null where there is nothing to show or too much. */
export function cleanLine(text: string): string | null {
  const said = line(text);
  return /[\p{L}\p{N}]/u.test(said) && [...said].length <= LINE_MAX ? said : null;
}
/** What a person must show, one thing to a line, whatever sign each line starts with. */
export function cleanAsks(text: string): string[] | null {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*•·–]|\d{1,2}[.)])\s+/u, ""))
    .filter((l) => line(l));
  const asks = lines.map(cleanLine);
  return asks.length > 0 && asks.length <= ASKS_MAX && asks.every((a) => a !== null)
    ? [...new Set(asks as string[])]
    : null;
}

/** A name that would pass for an authority's. A certificate here is never one. */
const OFFICIAL =
  /(^|[^\p{L}])(government|ministry|ministerium|police|polizei|polizia|kanton|canton|cantone|stadt|city of|ville de|gemeinde|commune de|comune di|comune|bundesamt|bundesrat|office fédéral|ufficio federale|confederation|confédération|eidgenössisch\p{L}*|staatlich\p{L}*|official|offiziell\p{L}*|правительство|министерство|полиция|政府|警察|경찰|정부)(?=$|[^\p{L}])/iu;
export const looksOfficial = (name: string): boolean => OFFICIAL.test(name);

/** No 0 and O, no 1, I and L: read from paper, or over the telephone, each is itself. */
const LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_LENGTH = 8;
/** A code from random bytes; a byte that would favour some letters is passed over. */
export function codeFrom(bytes: Iterable<number>): string {
  const fair = 256 - (256 % LETTERS.length);
  let code = "";
  for (const b of bytes) {
    if (b < fair) code += LETTERS[b % LETTERS.length];
    if (code.length === CODE_LENGTH) return code;
  }
  throw new Error("Too few random bytes for a code");
}
/** The code in what somebody typed, scanned or pasted; null when it cannot be one. */
export function codeIn(typed: string): string | null {
  const last = typed
    .trim()
    .replace(/[?#].*$/, "")
    .split("/")
    .at(-1)!;
  const code = last
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[\s._–-]/gu, "");
  return code.length === CODE_LENGTH && [...code].every((c) => LETTERS.includes(c)) ? code : null;
}
/** A code inside a sentence. An ordinary word of eight letters is none: a code said alone has a digit or its dash. */
export function codeSaid(said: string): string | null {
  const dashed = /(?<![\p{L}\p{N}-])[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}(?![\p{L}\p{N}-])/u.exec(
    said,
  );
  return dashed ? codeIn(dashed[0]) : /\d/.test(said) ? codeIn(said) : null;
}
/** As it stands on paper: ABCD-EFGH. */
export const showCode = (code: string): string => `${code.slice(0, 4)}-${code.slice(4)}`;

/** Addresses anybody can open: they say nothing about where a person works. */
const ANYBODYS = new Set(
  `gmail.com googlemail.com outlook.com hotmail.com live.com msn.com yahoo.com ymail.com icloud.com
  me.com mac.com aol.com proton.me protonmail.com pm.me tutanota.com tuta.com tuta.io gmx.ch gmx.de
  gmx.net gmx.at gmx.com web.de bluewin.ch sunrise.ch hispeed.ch swissonline.ch t-online.de freenet.de
  posteo.de posteo.net mailbox.org zoho.com mail.com hey.com fastmail.com fastmail.fm mail.ru yandex.ru
  yandex.com bk.ru list.ru inbox.ru qq.com 163.com 126.com naver.com hanmail.net daum.net libero.it
  virgilio.it tiscali.it orange.fr free.fr laposte.net wanadoo.fr sfr.fr adon.li supra.net powersurf.li`.split(
    /\s+/,
  ),
);
/** Hotmail.fr, yahoo.co.uk and the like. */
const ANYBODYS_HOUSE = /^(hotmail|outlook|live|yahoo|gmx|ymail)\.[a-z.]{2,6}$/;
/** The firm's own part of a confirmed address; null for one that anybody can open. */
export function workDomain(email: string | null, confirmed: boolean): string | null {
  const domain = email?.split("@").at(-1)?.trim().toLowerCase();
  if (!confirmed || !domain || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) return null;
  return ANYBODYS.has(domain) || ANYBODYS_HOUSE.test(domain) ? null : domain;
}

const wordsOf = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2 || /[^a-z0-9]/.test(w));
/** Whether a title is about what somebody said: one word begins like another. */
export const matching = (said: string, title: string): boolean => {
  const wanted = wordsOf(said);
  return wordsOf(title).some((w) =>
    wanted.some((x) => w.startsWith(x.slice(0, 5)) || x.startsWith(w.slice(0, 5))),
  );
};
