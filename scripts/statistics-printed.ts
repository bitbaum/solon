/**
 * Are the figures kept from a statistics office's printed books what the books print?
 *
 *   pnpm run statistics:printed                 fetch every book, read every figure, compare
 *   pnpm run statistics:printed --write         the same, and write the files
 *   pnpm run statistics:printed --books=DIR     read the books from DIR/<office>-<year>.pdf,
 *                                               fetching and keeping there what is missing
 *   pnpm run statistics:printed --office=so     one office
 *
 * Exits 1 when a book is no longer the file that was read (its hash differs), or a kept figure is
 * not the one read. Says what a book prints that was not taken, and why. Needs no database, no
 * secrets and no model: the rows are named in src/lib/config/statistics/printed*.ts.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import prettier from "prettier";
import { PRINTED_OFFICES } from "@/lib/config/statistics/printed";
import { openPdf } from "@/lib/law/text/pdf";
import { collectAll, type PrintedEdition } from "@/lib/statistics/printed/collect";
import { toCsv, toReadings } from "@/lib/statistics/printed/files";
import { pageLines, type PrintedLine, type TextPiece } from "@/lib/statistics/printed/table";

const USER_AGENT = "Solon statistics reader (solon.orangecat.ch)";
const option = (name: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

async function bytesOf(office: string, book: PrintedEdition, dir: string | undefined) {
  const kept = dir && join(dir, `${office}-${book.year}.pdf`);
  if (kept && existsSync(kept)) return new Uint8Array(readFileSync(kept));
  const answer = await fetch(book.url, {
    headers: { "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(120_000),
  });
  if (!answer.ok) throw new Error(`${book.url}: HTTP ${answer.status}`);
  const bytes = new Uint8Array(await answer.arrayBuffer());
  if (kept) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(kept, bytes);
  }
  return bytes;
}

async function linesOf(bytes: Uint8Array): Promise<PrintedLine[]> {
  const pdf = await openPdf(bytes);
  const lines: PrintedLine[] = [];
  for (let page = 1; page <= pdf.numPages; page++) {
    const { items } = await (await pdf.getPage(page)).getTextContent();
    const pieces = items.flatMap((item): TextPiece[] => {
      if (!("str" in item)) return [];
      const [, skew, , scale, x, y] = item.transform as number[];
      const height = Math.abs(scale!) || Math.abs(skew!) || 10;
      return [{ x: x!, y: y!, width: item.width, height, text: item.str }];
    });
    lines.push(...pageLines(page, pieces));
  }
  return lines;
}

async function main(): Promise<number> {
  const write = process.argv.includes("--write");
  let wrong = 0;
  for (const office of PRINTED_OFFICES.filter(
    (o) => !option("office") || o.key === option("office"),
  )) {
    const books: { edition: number; lines: PrintedLine[] }[] = [];
    for (const book of office.books) {
      const bytes = await bytesOf(office.key, book, option("books"));
      const hash = createHash("sha256").update(bytes).digest("hex");
      if (hash !== book.sha256) {
        wrong++;
        console.log(`CHANGED ${book.url}\n  read ${office.read} as ${book.sha256}, now ${hash}`);
      }
      books.push({ edition: book.year, lines: await linesOf(bytes) });
    }
    const readings: Record<string, ReturnType<typeof toReadings>> = {};
    const collected = collectAll(
      books,
      office.files.flatMap((f) => f.series),
    );
    for (const { file, series } of office.files) {
      const own = new Set(series.map((s) => `${s.place} ${s.column}`));
      const figures = collected.filter((f) => own.has(`${f.place} ${f.column}`));
      for (const f of figures)
        for (const remark of f.remarks)
          console.log(`${f.place} ${f.column} ${f.year}: ${f.value ?? "none taken"}; ${remark}`);
      readings[file.split("/").at(-1)!] = toReadings(figures);
      const csv = toCsv(series, figures);
      const held = existsSync(file) ? readFileSync(file, "utf8") : "";
      const same = held === csv;
      const filled = figures.filter((f) => f.value !== null).length;
      console.log(`${same ? "ok  " : write ? "wrote" : "DIFFERS"} ${file}: ${filled} figures`);
      if (same) continue;
      if (write) writeFileSync(file, csv);
      else {
        wrong++;
        const kept = new Set(held.split("\n"));
        for (const line of csv.split("\n").filter((l) => !kept.has(l)))
          console.log(`  read ${line}`);
      }
    }
    const json = await prettier.format(JSON.stringify(readings), {
      parser: "json",
      printWidth: 100,
    });
    const heldJson = existsSync(office.readings) ? readFileSync(office.readings, "utf8") : "";
    if (json !== heldJson) {
      if (write) writeFileSync(office.readings, json);
      else {
        wrong++;
        console.log(`DIFFERS ${office.readings}`);
      }
    }
  }
  return wrong > 0 ? 1 : 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
