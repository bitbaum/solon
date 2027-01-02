/**
 * Cuts the acts already held again, from the bytes they were read from, when a
 * cutter improves (cantonal.ts, eurlex.ts): no publisher is asked again.
 * A version is re-cut once per reader version; its provisions are replaced
 * only when the new cut finds more of them, or, for a reader that judges its
 * headings (headings.ts), when it only takes false ones out and changes no
 * word. Every provision's text still comes from the
 * snapshot its version cites.
 */
import { and, eq, inArray, isNull, notInArray, sql } from "drizzle-orm";
import { CANTONAL_DOCUMENTS, EURLEX, GII, PARLIAMENTRSO, UKLEG } from "@/lib/config/law";
import type { Database } from "@/lib/db/client";
import { legalActs, legalActVersions, legalProvisions } from "@/lib/db/law-schema";
import { sources } from "@/lib/db/places-schema";
import type { SnapshotStore } from "@/lib/places/importer/snapshots";
import { onlyDropsHeadings } from "./headings";
import { cleanPdfText, documentText, parseCantonalProvisions } from "./cantonal";
import { parseEurLexHtml } from "./eurlex";
import { UKLEG_IMPORTER_VERSION } from "./import-ukleg";
import { parseClml } from "./ukleg";
import type { Provision } from "./fedlex";
import { CANTONAL_IMPORTER_VERSION, cantonalAuthorities } from "./import-cantonal";
import { EURLEX_IMPORTER_VERSION } from "./import-eurlex";
import { PUBLISHERS } from "@/lib/law/publishers";
import { PUBLISHER_IMPORTER_VERSION } from "@/lib/law/publishers/load";
import { provisionsOfPdf } from "./pdf-provisions";
import { GII_IMPORTER_VERSION } from "./import-gii";
import { parseGiiXml } from "./gii";
import { LILEX_IMPORTER_VERSION } from "./import-lilex";
import { parseLilexProvisions } from "./lilex";
import { LILEX } from "@/lib/config/law";
import { documentText as wordText } from "./attached";
import { SO_TEXT_IMPORTER_VERSION } from "./import-so-text";
import { cutProvisions, linesOf, parseNode } from "./so-text";

export interface RecutReport {
  status: "applied" | "dry_run";
  examined: number;
  improved: number;
  provisionsBefore: number;
  provisionsAfter: number;
  remaining: number;
  failures: { version: string; reason: string }[];
}

interface RecutOptions {
  snapshots: SnapshotStore;
  authority?: string;
  limit?: number;
  dryRun?: boolean;
  onProgress?: (message: string) => void;
}

/** What a recut needs to know about one reader: whose texts, its current version, how it cuts. */
interface Reader {
  sourceKey: string;
  importerVersion: string;
  authorities: string[];
  /** Other importer versions that need no cut: marks of a text read another way (OCR). */
  alsoCurrent?: string[];
  cut: (bytes: Uint8Array, format: string) => Promise<Provision[]>;
  /**
   * The reader tells a heading from a line that names another act's (headings.ts), so a cut with
   * fewer provisions is the better one when all it does is take headings out.
   */
  judgesHeadings?: boolean;
}

export async function recutCantonalText(db: Database, options: RecutOptions): Promise<RecutReport> {
  return recutTexts(db, options, {
    sourceKey: CANTONAL_DOCUMENTS.key,
    importerVersion: CANTONAL_IMPORTER_VERSION,
    authorities: options.authority ? [options.authority] : cantonalAuthorities(),
    cut: async (bytes, format) =>
      parseCantonalProvisions(
        cleanPdfText(await documentText(bytes, format === "pdf" ? "pdf" : "html")),
      ),
  });
}

/** The EU acts held, cut again from the EUR-Lex pages they were read from (eurlex.ts). */
export async function recutEurLexText(db: Database, options: RecutOptions): Promise<RecutReport> {
  return recutTexts(db, options, {
    sourceKey: EURLEX.key,
    importerVersion: EURLEX_IMPORTER_VERSION,
    authorities: [EURLEX.authority],
    cut: async (bytes) => parseEurLexHtml(new TextDecoder().decode(bytes)),
  });
}

/** The UK acts held, cut again from the CLML they were read from (ukleg.ts). */
export async function recutUkLegText(db: Database, options: RecutOptions): Promise<RecutReport> {
  return recutTexts(db, options, {
    sourceKey: UKLEG.key,
    importerVersion: UKLEG_IMPORTER_VERSION,
    authorities: [UKLEG.authority],
    cut: async (bytes) =>
      parseClml(new TextDecoder().decode(bytes), new Date().toISOString().slice(0, 10)).provisions,
  });
}

/** The German federal acts held, cut again from the portal's XML they were read from (gii.ts). */
/** Liechtenstein's acts held, cut again from the gesetze.li pages they were read from (lilex.ts). */
export async function recutLilexText(db: Database, options: RecutOptions): Promise<RecutReport> {
  return recutTexts(db, options, {
    sourceKey: LILEX.key,
    importerVersion: LILEX_IMPORTER_VERSION,
    authorities: [LILEX.authority],
    cut: async (bytes) => parseLilexProvisions(new TextDecoder().decode(bytes)),
  });
}

/**
 * The South Ossetian Parliament's acts held, cut again from what they were read from: the Word
 * file a code's page links, or the page itself (so-text.ts). The first cut missed every heading
 * the file indents or prints without a space ("Статья148."), so their articles sat inside the
 * article before them; the second took a sentence about another act's article or chapter for a
 * heading of its own.
 */
export async function recutSoText(db: Database, options: RecutOptions): Promise<RecutReport> {
  return recutTexts(db, options, {
    sourceKey: PARLIAMENTRSO.key,
    importerVersion: SO_TEXT_IMPORTER_VERSION,
    authorities: [PARLIAMENTRSO.authority],
    judgesHeadings: true,
    cut: async (bytes, format) => {
      if (format === "doc" || format === "docx") return cutProvisions(await wordText(bytes));
      const node = parseNode(new TextDecoder().decode(bytes));
      if (!node) throw new Error("not an act page");
      return cutProvisions(linesOf(node.bodyHtml));
    },
  });
}

export async function recutGiiText(db: Database, options: RecutOptions): Promise<RecutReport> {
  return recutTexts(db, options, {
    sourceKey: GII.key,
    importerVersion: GII_IMPORTER_VERSION,
    authorities: [GII.authority],
    cut: async (bytes) => parseGiiXml(new TextDecoder().decode(bytes)),
  });
}

/**
 * The municipal and other publishers' PDFs held, cut again from their snapshots.
 * A text read by OCR is left as it was: cutting it again would read the scan again.
 */
export async function recutPublisherText(
  db: Database,
  options: RecutOptions,
): Promise<RecutReport> {
  const total: RecutReport = {
    status: options.dryRun ? "dry_run" : "applied",
    examined: 0,
    improved: 0,
    provisionsBefore: 0,
    provisionsAfter: 0,
    remaining: 0,
    failures: [],
  };
  for (const adapter of Object.values(PUBLISHERS)) {
    if (options.authority && adapter.authority !== options.authority) continue;
    const left = (options.limit ?? Infinity) - total.examined;
    if (left <= 0) break;
    const report = await recutTexts(
      db,
      { ...options, limit: left },
      {
        sourceKey: adapter.key,
        importerVersion: PUBLISHER_IMPORTER_VERSION,
        authorities: [adapter.authority],
        cut: async (bytes) => (await provisionsOfPdf(bytes, adapter.locale)).provisions,
      },
    );
    total.examined += report.examined;
    total.improved += report.improved;
    total.provisionsBefore += report.provisionsBefore;
    total.provisionsAfter += report.provisionsAfter;
    total.remaining += report.remaining;
    total.failures.push(...report.failures);
  }
  return total;
}

/** A version's provisions as held, in order. */
const heldProvisions = (db: Database, versionId: string) =>
  db
    .select({ heading: legalProvisions.heading, text: legalProvisions.text })
    .from(legalProvisions)
    .where(eq(legalProvisions.versionId, versionId))
    .orderBy(legalProvisions.ord);

async function recutTexts(
  db: Database,
  options: RecutOptions,
  reader: Reader,
): Promise<RecutReport> {
  const { snapshots, dryRun = false, limit = Infinity } = options;
  const say = options.onProgress ?? (() => undefined);
  const report: RecutReport = {
    status: dryRun ? "dry_run" : "applied",
    examined: 0,
    improved: 0,
    provisionsBefore: 0,
    provisionsAfter: 0,
    remaining: 0,
    failures: [],
  };
  const authorities = reader.authorities;
  // Current: this reader's version, with any mark of how the text was read ("…+archive" from an
  // archive copy, "…+ocr" from a scan read by OCR), which this cut cannot redo and keeps.
  const current = [reader.importerVersion, ...(reader.alsoCurrent ?? [])];
  const todo = await db
    .select({
      versionId: legalActVersions.id,
      format: legalActVersions.format,
      sourceId: sources.id,
      snapshotKey: sources.snapshotKey,
      importerVersion: sources.importerVersion,
      authority: legalActs.authority,
      held: sql<number>`(SELECT count(*)::int FROM legal_provisions p WHERE p.version_id = ${legalActVersions.id})`,
    })
    .from(legalActVersions)
    .innerJoin(sources, eq(sources.id, legalActVersions.sourceId))
    .innerJoin(legalActs, eq(legalActs.id, legalActVersions.actId))
    .where(
      and(
        isNull(legalActVersions.inForceTo),
        eq(sources.sourceKey, reader.sourceKey),
        notInArray(sources.importerVersion, current),
        sql`NOT starts_with(${sources.importerVersion}, ${`${reader.importerVersion}+`})`,
        inArray(legalActs.authority, authorities),
      ),
    );
  for (const row of todo) {
    if (report.examined >= limit) break;
    report.examined++;
    try {
      const bytes = await snapshots.get(row.snapshotKey);
      const provisions = await reader.cut(bytes, row.format);
      report.provisionsBefore += row.held;
      const better =
        provisions.length > row.held ||
        (reader.judgesHeadings === true &&
          provisions.length < row.held &&
          onlyDropsHeadings(await heldProvisions(db, row.versionId), provisions));
      report.provisionsAfter += better ? provisions.length : row.held;
      if (better) {
        report.improved++;
        say(`${row.authority} ${row.versionId}: ${row.held} → ${provisions.length} provisions`);
      }
      if (dryRun) continue;
      await db.transaction(async (tx) => {
        if (better) {
          await tx.delete(legalProvisions).where(eq(legalProvisions.versionId, row.versionId));
          for (let i = 0; i < provisions.length; i += 500)
            await tx.insert(legalProvisions).values(
              provisions.slice(i, i + 500).map((p, j) => ({
                versionId: row.versionId,
                path: p.path,
                heading: p.heading,
                text: p.text,
                headingPath: p.headingPath ?? [],
                ord: i + j,
              })),
            );
        }
        // Read by this reader now, whether or not it found more.
        await tx
          .update(sources)
          .set({
            // The reader's version, keeping every mark of how the text was read (+archive, +ocr).
            importerVersion: (row.importerVersion ?? "").replace(/^[^+]*/, reader.importerVersion),
          })
          .where(eq(sources.id, row.sourceId));
      });
    } catch (error) {
      report.failures.push({
        version: row.versionId,
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }
  report.remaining = todo.length - report.examined;
  return report;
}
