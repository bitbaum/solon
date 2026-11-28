/**
 * The letter as an A4 PDF to print, sign by hand and post, made where it is
 * called: in the writer's browser, so the name and address in it are never
 * sent anywhere. The recipient sits on the right, about where an envelope
 * with a right-hand window shows it; the rest flows over as many pages as it
 * needs.
 */
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import type { Letter } from "./letter";

const MM = 72 / 25.4;
const A4 = { width: 210 * MM, height: 297 * MM };
const MARGIN = { left: 25 * MM, right: 20 * MM, top: 20 * MM, bottom: 22 * MM };
/** Where the recipient's block starts: on the right, below the sender. */
const WINDOW = { left: 118 * MM, top: 52 * MM };
const SIZE = { text: 11, small: 8.5, heading: 11 };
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

/** The letter as PDF bytes. */
export async function letterPdf(letter: Letter, meta: { title: string }): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(winAnsi(meta.title));
  doc.setCreator("Solon");
  doc.setProducer("Solon");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const width = A4.width - MARGIN.left - MARGIN.right;

  let page: PDFPage = doc.addPage([A4.width, A4.height]);
  /** Distance from the top of the page to the next line's baseline. */
  let y = MARGIN.top;

  const newPage = () => {
    page = doc.addPage([A4.width, A4.height]);
    y = MARGIN.top;
  };
  const write = (
    lines: string[],
    opts: { font?: PDFFont; size?: number; x?: number; gapAfter?: number } = {},
  ) => {
    const font = opts.font ?? regular;
    const size = opts.size ?? SIZE.text;
    const step = size * LEADING;
    for (const line of lines) {
      if (y + step > A4.height - MARGIN.bottom) newPage();
      y += step;
      page.drawText(line, { x: opts.x ?? MARGIN.left, y: A4.height - y, size, font });
    }
    y += opts.gapAfter ?? 0;
  };

  // The sender, small, at the top left.
  write(
    letter.sender.flatMap((l) => wrap(l, regular, SIZE.text, width / 2)),
    { gapAfter: 0 },
  );
  // The recipient in the envelope's window.
  const senderEnd = y;
  y = Math.max(WINDOW.top - SIZE.text, senderEnd + SIZE.text);
  write(
    letter.recipient.flatMap((l) =>
      wrap(l, regular, SIZE.text, A4.width - WINDOW.left - MARGIN.right),
    ),
    { x: WINDOW.left },
  );
  y += SIZE.text * 3;
  write(wrap(letter.placeAndDate, regular, SIZE.text, width), { gapAfter: SIZE.text * 1.5 });
  write(wrap(letter.subject, bold, SIZE.heading, width), { font: bold, gapAfter: SIZE.text });

  for (const block of letter.body) {
    switch (block.kind) {
      case "heading":
        y += SIZE.text * 0.4;
        write(wrap(block.text, bold, SIZE.heading, width), { font: bold, gapAfter: 2 });
        break;
      case "quote":
        write(wrap(block.text, regular, SIZE.text, width - 8 * MM), {
          x: MARGIN.left + 8 * MM,
          gapAfter: SIZE.text * 0.7,
        });
        break;
      case "small":
        write(wrap(block.text, regular, SIZE.small, width), {
          size: SIZE.small,
          gapAfter: SIZE.text * 0.7,
        });
        break;
      default:
        write(wrap(block.text, regular, SIZE.text, width), { gapAfter: SIZE.text * 0.7 });
    }
  }

  // Room to sign by hand, a line, and the name under it.
  const signatureSpace = SIZE.text * LEADING * 4;
  if (y + signatureSpace + SIZE.text * LEADING * 2 > A4.height - MARGIN.bottom) newPage();
  y += signatureSpace;
  page.drawLine({
    start: { x: MARGIN.left, y: A4.height - y },
    end: { x: MARGIN.left + 70 * MM, y: A4.height - y },
    thickness: 0.5,
  });
  write(letter.signature.flatMap((l) => wrap(l, regular, SIZE.text, width)));

  const pages = doc.getPages();
  if (pages.length > 1) {
    pages.forEach((p, i) => {
      const label = `${i + 1}/${pages.length}`;
      p.drawText(label, {
        x: A4.width - MARGIN.right - regular.widthOfTextAtSize(label, SIZE.small),
        y: MARGIN.bottom / 2,
        size: SIZE.small,
        font: regular,
      });
    });
  }
  return doc.save();
}
