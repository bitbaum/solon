/**
 * A PDF someone attaches, read on their own device: its text where it has any,
 * else pictures of its pages (a scan). pdf.js is loaded with the first PDF;
 * its worker is served from /pdfjs/, copied there by the build.
 */
import type { AttachmentReader } from "@bitbaum/chatkit";

/** Four pages to a picture: eight pages of a scan are enough for a letter. */
const MAX_SHEETS = 2;

export async function readPdfFile(
  file: Parameters<AttachmentReader>[0],
  { limits, notes, room, progress }: Parameters<AttachmentReader>[1],
  pagesLeftOut: (shown: number, all: number) => string,
): Promise<Awaited<ReturnType<AttachmentReader>>> {
  if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") return undefined;
  const { PDF_MAX_BYTES, readPdf, sheetName } = await import("@bitbaum/chatkit/pdf");
  if (file.size > PDF_MAX_BYTES) return { attachments: [], note: notes.unreadable(file.name) };
  progress(`${file.name} …`);
  const read = await readPdf(file, { maxSheets: Math.min(room, MAX_SHEETS), assetsUrl: "/pdfjs/" });
  if (read.kind === "text")
    return {
      attachments: [
        { kind: "text", name: file.name, content: read.text.slice(0, limits.maxTextChars) },
      ],
      ...(read.text.length > limits.maxTextChars
        ? { note: notes.textTooLarge(file.name, Math.round(limits.maxTextChars / 1000)) }
        : {}),
    };
  return {
    attachments: read.sheets.map((s) => ({
      kind: "image" as const,
      name: sheetName(file.name, s.firstPage, s.lastPage),
      mimeType: s.dataUrl.slice(5, s.dataUrl.indexOf(";")),
      dataBase64: s.dataUrl.slice(s.dataUrl.indexOf(",") + 1),
    })),
    ...(read.pagesShown < read.pageCount
      ? { note: pagesLeftOut(read.pagesShown, read.pageCount) }
      : {}),
  };
}
