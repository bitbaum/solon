/**
 * Liechtenstein's Landtag: one PDF for each day of session since March 2010, one vote after another
 * (matter, question, time, counts, who voted how). Free of I/O below `landtagLi`, so it is tested on rows.
 */
import { electedFor } from "./elections-li";
import { getText } from "../publishers/http";
import type { Ballot, Choice, RecordedVote, VoteReader, VoteRecordRef, VotesRead } from "./types";

const HOME = "https://www.landtag.li/protokolle/";
const HOSTS = ["www.landtag.li"];
const FIRST_YEAR = 2010;

/** Files of some years carry Latin letters under Mac codes: "J¸rgen". */
const MAC: Record<string, string> = {
  "¸": "ü",
  "‰": "ä",
  ˆ: "ö",
  "÷": "Ö",
  "‹": "Ü",
  ƒ: "Ä",
  ﬂ: "ß",
};
/** Undoes a word split at the end of a line; "Kinder- und" stays as it is. */
const joined = (s: string) => s.replace(/(\p{Ll})- (?!(?:und|oder|sowie|bzw)\b)(?=\p{Ll})/gu, "$1");
const letters = (s: string) => s.replace(/[¸‰ˆ÷‹ƒﬂ]/g, (c) => MAC[c]!);

const TIME = /(\d{1,2})\.(\d{1,2})\.(\d{4})\s*\/?\s*(\d{2}):(\d{2}):(\d{2})/;
/** The heading of a vote; the files misspell its first word now and then, never its number. */
const START = /^(?:Traktandum\b|\p{Lu}\p{L}{6,12} \d+[a-z]?:$)/iu;
const HEAD = /^(Ja|Nein|Enthaltung(?:en)?|Enthalten)[:;]?\s+Stimm\p{L}+\s*:?\s*(\d+)?$/iu;
const COUNT = /^(Anwesend|Ja|Nein|Enthaltung(?:en)?|Enthalten)\s*[:;]?\s*:?\s*(\d+)(?:\s*\(.*)?$/i;
const QUESTION = /^(?:-\s*|(?=(?:Schluss)?abstimmung\b))/i;
const choiceOf = (word: string): Choice =>
  /^ja/i.test(word) ? "yes" : /^nein/i.test(word) ? "no" : "abstain";

/** The votes in one day's file, from its lines in reading order. */
export function votesOfRows(lines: readonly string[], record: VoteRecordRef): VotesRead {
  const rows = lines.map((l) => letters(l).replace(/\s+/g, " ").trim()).filter(Boolean);
  const starts = rows.flatMap((r, i) => (START.test(r) ? [i] : []));
  const refused: VotesRead["refused"] = [];
  const votes = starts.flatMap((from, n): RecordedVote[] => {
    const block = rows.slice(from, starts[n + 1] ?? rows.length);
    const at = block.findIndex((r) => TIME.test(r));
    // A heading with no vote under it (a new page of the same list).
    if (at < 0) return [];
    const [, d, m, y, hh, mm, ss] = TIME.exec(block[at]!)!;
    const head = block.slice(0, at);
    const asked = head.findIndex((r, i) => i > 0 && QUESTION.test(r));
    const cut = asked < 0 ? head.length : asked;
    const matter = head
      .slice(0, cut)
      .join(" ")
      .replace(/^\S+\s*\d+[a-z]?\s*:?\s*/i, "");
    const question = head.slice(cut).join(" ").replace(/^-\s*/, "");
    const said: Partial<Record<Choice | "present", number>> = {};
    const ballots: Ballot[] = [];
    let list: Choice | null = null;
    for (const row of block.slice(at + 1)) {
      const count = COUNT.exec(row);
      const header = count ? null : HEAD.exec(row);
      const line = /^\d{1,2}\s*(\p{L}.+)$/u.exec(row);
      if (count && list === null)
        said[/^anw/i.test(count[1]!) ? "present" : choiceOf(count[1]!)] = +count[2]!;
      else if (header) list = choiceOf(header[1]!);
      else if (line && list) ballots.push({ name: line[1]!.replace(/ ?- ?/g, "-"), choice: list });
    }
    const takenAt = `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}T${hh}:${mm}:${ss}`;
    const listed = (c: Choice) => ballots.filter((b) => b.choice === c).length;
    // A count left out is known when the names listed are everyone present.
    if (ballots.length === said.present)
      for (const c of ["yes", "no"] as const) said[c] ??= listed(c);
    for (const c of ["yes", "no"] as const)
      if (said[c] === undefined || said[c] !== listed(c)) {
        refused.push({ takenAt, why: `${said[c]} ${c} stated, ${listed(c)} listed` });
        return [];
      }
    return [
      {
        ref: `${record.ref}#${takenAt.slice(11)}`,
        takenAt,
        matter: joined(matter),
        question: joined(question),
        final: /schlussabstimmung/i.test(question),
        totals: {
          yes: said.yes!,
          no: said.no!,
          abstain: listed("abstain"),
          absent: 0,
        },
        url: record.url,
        ballots,
      },
    ];
  });
  return { votes, refused };
}

/** A PDF's lines in reading order: pieces of text on one baseline, left to right. */
export async function pdfLines(bytes: Uint8Array): Promise<string[]> {
  const { getDocumentProxy } = await import("unpdf");
  // The reader empties the array it is given; the original is still to be stored.
  const doc = await getDocumentProxy(bytes.slice());
  const lines: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const { items } = await (await doc.getPage(p)).getTextContent();
    const rows: { y: number; cells: { x: number; end: number; text: string }[] }[] = [];
    for (const item of items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const [x, y] = [item.transform[4] as number, item.transform[5] as number];
      let row = rows.find((r) => Math.abs(r.y - y) < 4);
      if (!row) rows.push((row = { y, cells: [] }));
      row.cells.push({ x, end: x + item.width, text: item.str });
    }
    for (const row of rows.sort((a, b) => b.y - a.y)) {
      let line = "";
      let end = 0;
      // Pieces that touch are one word: "J" + "ürg".
      for (const cell of row.cells.sort((a, b) => a.x - b.x)) {
        line += (line && cell.x - end > 1 ? " " : "") + cell.text;
        end = cell.end;
      }
      lines.push(line);
    }
  }
  return lines;
}

export const landtagLi: VoteReader = {
  key: "landtag-li",
  authority: "li",
  homepage: HOME,
  hosts: HOSTS,
  async list(doFetch) {
    const found = new Map<string, VoteRecordRef>();
    for (let year = FIRST_YEAR; year <= new Date().getFullYear(); year++) {
      const page = await getText(
        `${HOME}default.aspx?mode=abstimmungen&prim=${year}&value=23`,
        doFetch,
        HOSTS,
      );
      for (const [, path, day] of page.matchAll(
        /\.\/(abstimmungsergebnisse\/[^"?]*?_(\d{8})[^"?]*\.pdf)/g,
      ))
        found.set(path!, { ref: day!, url: HOME + path });
    }
    return [...found.values()].sort((a, b) => a.ref.localeCompare(b.ref));
  },
  groups: electedFor,
  async read(bytes, record) {
    return votesOfRows(await pdfLines(bytes), record);
  },
};
