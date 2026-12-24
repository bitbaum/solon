/**
 * The references to articles in Liechtenstein's law, found by pattern, and the act each one
 * names. A reference counts only when its act is certain: the act itself (nothing else named,
 * or "dieses Gesetzes"), an LGBl. number, or an abbreviation or short title only one act has.
 * Everything else is left out and counted, never guessed.
 */
import { NUMBER } from "./read";

export interface Target {
  article: string;
  paragraph?: string;
  letter?: string;
  /** One end of "Art. 5 bis 9": what lies between is not checked, and an end may be repealed. */
  range?: true;
  /** Not the first number after "Abs.": in "13 Abs. 1, 17 bis 19" the 17 is an article again. */
  later?: true;
}

export interface Citation {
  /** The words, as the law has them. */
  words: string;
  at: number;
  targets: Target[];
  /** What follows the reference and names its act; "self" when nothing does. */
  act: { kind: "self" } | { kind: "lgbl"; value: string } | { kind: "name"; value: string } | null;
}

const N = NUMBER;
const LETTER = "[a-z](?:bis|ter)?(?![a-zäöü])";
const SEP = "\\s*(?:, und|und/oder|,|und|oder|sowie|bis|bzw\\.)\\s*";
const LIST = (x: string) => `${x}(?:${SEP}${x})*`;
const ABS = `(?:\\s*,?\\s*(?:${SEP})?Abs\\.\\s*${LIST(N)})`;
const BST = `(?:\\s*,?\\s*(?:${SEP})?Bst\\.\\s*${LIST(LETTER)})`;
const FINE = "(?:\\s*(?:Ziff\\.\\s*[\\d.]+|Satz\\s*\\d|\\d\\.\\s*Satz))";
const ONE = `${N}(?:${ABS}|${BST}|${FINE})*`;
/** "Art. 5 Abs. 2 und 3, Art. 7 bis 9 sowie 12 Bst. a": one chain, whose act is named once at its end. */
const CHAIN = new RegExp(
  `\\bArt\\.\\s*${ONE}(?:${SEP}(?:(?:nach|gemäss|die|der|den|in|von)\\s+){0,2}(?:Art\\.\\s*)?${ONE})*`,
  "g",
);

interface Item {
  value: string;
  range?: true;
}

const listOf = (text: string, item: string): Item[] => {
  const out: Item[] = [];
  const re = new RegExp(`(${SEP})?(${item})`, "y");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const range = m[1]?.trim() === "bis" && out.length > 0;
    if (range) out.at(-1)!.range = true;
    out.push({ value: m[2]!, ...(range ? { range: true as const } : {}) });
  }
  return out;
};

const ranged = (item: Item) => (item.range ? { range: true as const } : {});

/** The targets of one chain. A paragraph is tied to an article only where one article stands before it. */
export function targetsOf(chain: string): Target[] {
  const out: Target[] = [];
  const parts = chain.split(/\bArt\.\s*/).filter(Boolean);
  for (const part of parts) {
    // Numbers after "Abs." are paragraphs until the next "Art."; before it they are articles.
    const abs = part.search(/\bAbs\.|\bBst\.|\bZiff\.|\bSatz/);
    const articles = listOf(abs < 0 ? part : part.slice(0, abs), N);
    let last = articles.pop();
    if (!last) continue;
    for (const a of articles) out.push({ article: a.value, ...ranged(a) });
    if (abs < 0) {
      out.push({ article: last.value, ...ranged(last) });
      continue;
    }
    const rest = part.slice(abs);
    const groups = [...rest.matchAll(/\b(Abs|Bst)\.\s*/g)];
    let paragraph: string | undefined;
    let any = false;
    groups.forEach((g, i) => {
      const body = rest.slice(g.index! + g[0].length, groups[i + 1]?.index);
      if (g[1] === "Abs") {
        const list = listOf(body, N);
        paragraph = list.at(-1)?.value;
        const letterNext = groups[i + 1]?.[1] === "Bst";
        // "13 Abs. 1, 17 bis 19, 22 Abs. 4": the number before the next "Abs." is that one's article.
        const next = groups[i + 1]?.[1] === "Abs" && list.length > 1 ? list.pop() : undefined;
        list.forEach((p, k) => {
          if (letterNext && k === list.length - 1) return;
          any = true;
          out.push({
            article: last!.value,
            paragraph: p.value,
            ...ranged(p),
            ...(k > 0 ? { later: true as const } : {}),
          });
        });
        if (next) last = next;
      } else {
        for (const letter of listOf(body, LETTER)) {
          any = true;
          out.push({
            article: last!.value,
            ...(paragraph ? { paragraph } : {}),
            letter: letter.value,
            ...ranged(letter),
          });
        }
      }
    });
    if (!any) out.push({ article: last.value, ...ranged(last) });
  }
  return out;
}

const SELF =
  /^\s*(?:dieses|des vorliegenden) (?:Gesetzes|Beschlusses)|^\s*(?:dieser|der vorliegenden) (?:Verordnung|Verfassung|Statuten)/;
// Words after a reference that show it stands alone: a verb, a preposition, a conjunction.
const ALONE =
  /^\s*(?:$|[.;:)»"”\]]|,|und |oder |sowie |ist |sind |wird |werden |bleib|gilt |gelten |hat |haben |kann |können |nicht |entsprechend|sinngemäss|genannt|erwähnt|aufgeführt|bezeichnet|vorgesehen|festgelegt|geregelt|umschrieben|zu |zur |zum |auf |an |in |mit |ohne |vorbehalten|anwendbar|erfüll|erforderlich|fest|vor|nach |beantrag|erhoben|erlassen|bestimm|unter|über|durch|aus|gemäss|erteilt|verletz|zuwider|be|ge|ver|er|ein|ab|auch|nur|so|soll|muss|darf|dürf|müss|finde|trifft|treffen|liegt|steht|stehen|erhält|erhalt)/;

export function citationsOf(text: string): Citation[] {
  const out: Citation[] = [];
  for (const m of text.matchAll(CHAIN)) {
    const at = m.index!;
    const tail = text.slice(at + m[0].length, at + m[0].length + 260);
    const line = tail.split("\n")[0]!;
    let act: Citation["act"] = null;
    if (SELF.test(line)) act = { kind: "self" };
    else if (/^\s*(?:des|der|dem|zum|zur|vom|von)\s/.test(line)) {
      const lgbl =
        /^[^.;()]{0,200}?(?:vom \d{1,2}\. \p{L}+ \d{4}[^.;()]{0,160})?,?\s*\(?LGBl\. (\d{4}) Nr\. (\d+)/u.exec(
          line,
        );
      const name = /^\s*(?:des|der)\s+([A-ZÄÖÜ][\p{L}-]+)/u.exec(line)?.[1];
      if (lgbl) act = { kind: "lgbl", value: `${lgbl[1]}.${lgbl[2]!.padStart(3, "0")}` };
      else if (name) act = { kind: "name", value: name };
    } else {
      const abbreviation =
        /^\s*([A-ZÄÖÜ][A-Za-zÄÖÜäöü-]*[A-ZÄÖÜ][A-Za-zÄÖÜäöü-]*(?: [IVX]+)?)(?![\p{L}])/u.exec(
          line,
        )?.[1];
      if (abbreviation) act = { kind: "name", value: abbreviation };
      else if (ALONE.test(line)) act = { kind: "self" };
    }
    out.push({ words: m[0], at, targets: targetsOf(m[0]), act });
  }
  return out;
}

/**
 * What an act may be called in another act: the abbreviation and short title its own title gives
 * in brackets ("(Finanzhaushaltsgesetz; FHG)"), with the genitive the law writes after "des".
 */
export function namesOf(title: string): string[] {
  const last = [...title.matchAll(/\(([^()]+)\)/g)].at(-1)?.[1];
  if (!last) return [];
  return last
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter((s) => /^[A-ZÄÖÜ][\p{L}\d-]*(?: [IVX]+)?$/u.test(s) && s.length > 1)
    .flatMap((s) => (/gesetz$/.test(s) ? [s, `${s}es`] : [s]));
}
