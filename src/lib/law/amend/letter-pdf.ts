/**
 * The letter as an A4 PDF to print, sign by hand and post, made where it is
 * called: in the writer's browser, so the name and address in it are never
 * sent anywhere. The recipient sits on the right, about where an envelope
 * with a right-hand window shows it; the rest flows over as many pages as it
 * needs.
 */
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import { brand } from "@/lib/brand/brand";
import type { Letter, LetterBlock } from "./letter";

const MM = 72 / 25.4;
const A4 = { width: 210 * MM, height: 297 * MM };
const MARGIN = { left: 25 * MM, right: 20 * MM, top: 20 * MM, bottom: 22 * MM };
/** Where the recipient's block starts: on the right, below the sender. */
const WINDOW = { left: 118 * MM, top: 52 * MM };
const SIZE = { text: 11, small: 8.5, heading: 11, title: 16 };
const WIDTH = A4.width - MARGIN.left - MARGIN.right;
const LEADING = 1.4;

/**
 * The standard PDF fonts write WinAnsi (Windows-1252) only. A character it
 * cannot write is replaced by its plain letter where it has one (ő → o), and
 * by "?" where it has none, so a name never breaks the file.
 */
const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");
export function winAnsi(text: string): string {
  let out = "";
  for (const ch of text.replace(/\r\n?/g, "\n")) {
    const code = ch.codePointAt(0)!;
    if (ch === "\n" || (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) {
      out += ch;
    } else if (WIN_ANSI_EXTRA.has(ch)) {
      out += ch;
    } else if (ch === "\t") {
      out += " ";
    } else {
      const plain = ch.normalize("NFKD").replace(/[̀-ͯ]/g, "");
      out += plain && [...plain].every((c) => c.charCodeAt(0) < 0x7f) ? plain : "?";
    }
  }
  return out;
}

/** Break text into lines no wider than `width` at `size`, keeping the text's own line ends. */
export function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of winAnsi(text).split("\n")) {
    let line = "";
    for (const word of paragraph.split(/ +/)) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= width) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      // A word wider than the line (a URL, a hash) is cut where it must be.
      let rest = word;
      while (font.widthOfTextAtSize(rest, size) > width) {
        let cut = rest.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(rest.slice(0, cut), size) > width) cut--;
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      line = rest;
    }
    lines.push(line);
  }
  return lines;
}

type Font = "regular" | "bold";
interface Sheet {
  /** Lines from the text, broken to the width. */
  write: (
    text: string | readonly string[],
    opts?: { font?: Font; size?: number; x?: number; width?: number; gapAfter?: number },
  ) => void;
  /** Room to sign by hand, a line, and what stands under it. */
  sign: (under: readonly string[]) => void;
  /** Distance from the top of the page to the last line's baseline. */
  y: number;
  save: () => Promise<Uint8Array>;
}

/** An A4 page that starts the next one when it is full, and numbers them when there are several. */
async function sheet(title: string): Promise<Sheet> {
  const doc = await PDFDocument.create();
  doc.setTitle(winAnsi(title));
  doc.setCreator(brand.name);
  doc.setProducer(brand.name);
  const fonts: Record<Font, PDFFont> = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
  };
  let page: PDFPage = doc.addPage([A4.width, A4.height]);
  const newPage = () => {
    page = doc.addPage([A4.width, A4.height]);
    self.y = MARGIN.top;
  };
  const self: Sheet = {
    y: MARGIN.top,
    write(text, opts = {}) {
      const font = fonts[opts.font ?? "regular"];
      const size = opts.size ?? SIZE.text;
      const step = size * LEADING;
      const width = opts.width ?? WIDTH;
      for (const line of [text].flat().flatMap((l) => wrap(l, font, size, width))) {
        if (self.y + step > A4.height - MARGIN.bottom) newPage();
        self.y += step;
        page.drawText(line, { x: opts.x ?? MARGIN.left, y: A4.height - self.y, size, font });
      }
      self.y += opts.gapAfter ?? 0;
    },
    sign(under) {
      const space = SIZE.text * LEADING * 4;
      if (self.y + space + SIZE.text * LEADING * 2 > A4.height - MARGIN.bottom) newPage();
      self.y += space;
      page.drawLine({
        start: { x: MARGIN.left, y: A4.height - self.y },
        end: { x: MARGIN.left + 70 * MM, y: A4.height - self.y },
        thickness: 0.5,
      });
      self.write(under);
    },
    save() {
      const pages = doc.getPages();
      if (pages.length > 1)
        pages.forEach((p, i) => {
          const label = `${i + 1}/${pages.length}`;
          p.drawText(label, {
            x: A4.width - MARGIN.right - fonts.regular.widthOfTextAtSize(label, SIZE.small),
            y: MARGIN.bottom / 2,
            size: SIZE.small,
            font: fonts.regular,
          });
        });
      return doc.save();
    },
  };
  return self;
}

function blocks(on: Sheet, body: readonly LetterBlock[]): void {
  for (const block of body) {
    switch (block.kind) {
      case "heading":
        on.y += SIZE.text * 0.4;
        on.write(block.text, { font: "bold", size: SIZE.heading, gapAfter: 2 });
        break;
      case "quote":
        on.write(block.text, {
          x: MARGIN.left + 8 * MM,
          width: WIDTH - 8 * MM,
          gapAfter: SIZE.text * 0.7,
        });
        break;
      case "small":
        on.write(block.text, { size: SIZE.small, gapAfter: SIZE.text * 0.7 });
        break;
      default:
        on.write(block.text, { gapAfter: SIZE.text * 0.7 });
    }
  }
}

/** The letter as PDF bytes. */
export async function letterPdf(letter: Letter, meta: { title: string }): Promise<Uint8Array> {
  const on = await sheet(meta.title);
  // The sender, small, at the top left.
  on.write(letter.sender, { width: WIDTH / 2 });
  // The recipient in the envelope's window.
  on.y = Math.max(WINDOW.top - SIZE.text, on.y + SIZE.text);
  on.write(letter.recipient, { x: WINDOW.left, width: A4.width - WINDOW.left - MARGIN.right });
  on.y += SIZE.text * 3;
  on.write(letter.placeAndDate, { gapAfter: SIZE.text * 1.5 });
  on.write(letter.subject, { font: "bold", size: SIZE.heading, gapAfter: SIZE.text });
  blocks(on, letter.body);
  on.sign(letter.signature);
  return on.save();
}

/** A paper that is no letter: a title, its text, and a line for everyone who signs. */
export interface Paper {
  title: string;
  body: LetterBlock[];
  /** What stands under each signature. */
  signatures: string[][];
}
export async function paperPdf(paper: Paper): Promise<Uint8Array> {
  const on = await sheet(paper.title);
  on.write(paper.title, { font: "bold", size: SIZE.title, gapAfter: SIZE.title });
  blocks(on, paper.body);
  paper.signatures.forEach((under) => on.sign(under));
  return on.save();
}
