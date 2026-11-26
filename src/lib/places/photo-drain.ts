/**
 * Moves every photograph out of `place_photo_bytes` (Postgres) into the R2
 * bucket, and gives the space back.
 *
 * Runs in the app itself (src/instrumentation.ts), because nobody runs
 * commands on the box: only with a bucket configured, and under a Postgres
 * advisory lock, so one instance drains at a time. It works in small batches,
 * slowly: for each row it writes the object (unless the bucket already holds
 * it), reads its length and content type back with a HEAD (and its MD5, where
 * the bucket's ETag is one), and only when they match deletes the row. Nothing
 * is deleted that the bucket does not provably hold. Errors back off, doubling
 * up to a cap, and the row is tried again on the next pass.
 *
 * When the table is empty it is TRUNCATEd, which returns its files to the disk
 * (a DELETE only marks rows dead). Where the app's role may not truncate, it
 * falls back to VACUUM, and failing that to autovacuum, which truncates a
 * table's empty tail on its own.
 */
import { createHash } from "node:crypto";
import { noteInBucket } from "./photo-bucket-index";
import type { PhotoBucket } from "./photo-keep-r2";
import { objectKeyFor } from "./photo-store";

export interface DrainRow {
  key: string;
  contentType: string;
  bytes: Buffer;
  url: string;
}

/** The table, as the drain sees it. */
export interface DrainStore {
  /** Up to `limit` rows with a key after `after`, by key. */
  batch(after: string, limit: number): Promise<DrainRow[]>;
  remove(key: string): Promise<void>;
  remaining(): Promise<{ rows: number; bytes: number }>;
  /** Give the empty table's space back; says how. Called only when no row is left. */
  reclaim(): Promise<string>;
}

/** An exclusive lock across instances: a release, or null when another holds it. */
export type DrainLock = () => Promise<(() => Promise<void>) | null>;

export interface DrainOptions {
  batchRows: number;
  /** The bandwidth budget: a batch is followed by a pause long enough to keep under it. */
  bytesPerSecond: number;
  /** The least pause between batches. */
  pauseMs: number;
  firstBackoffMs: number;
  maxBackoffMs: number;
  /** Stop after this many passes over the table (tests); unset, until it is empty. */
  maxPasses?: number;
  sleep: (ms: number) => Promise<void>;
  log: (line: string) => void;
}

export interface DrainStatus {
  state: "off" | "waiting" | "running" | "locked" | "done" | "error";
  moved: number;
  movedBytes: number;
  failed: number;
  rowsLeft: number | null;
  bytesLeft: number | null;
  reclaimed: string | null;
  lastError: string | null;
  updatedAt: string | null;
}

const store = globalThis as unknown as { solonPhotoDrain?: DrainStatus };
const initial = (): DrainStatus => ({
  state: "off",
  moved: 0,
  movedBytes: 0,
  failed: 0,
  rowsLeft: null,
  bytesLeft: null,
  reclaimed: null,
  lastError: null,
  updatedAt: null,
});

/** What the drain has done in this process: /api/health shows it. */
export const drainStatus = (): DrainStatus => (store.solonPhotoDrain ??= initial());
// Shown on /api/health: no endpoint (it names the account) in an error.
const plain = (message: string) => message.replace(/https?:\/\/\S+/g, "<url>").slice(0, 300);
const update = (patch: Partial<DrainStatus>) =>
  void (store.solonPhotoDrain = {
    ...drainStatus(),
    ...patch,
    ...(patch.lastError ? { lastError: plain(patch.lastError) } : {}),
    updatedAt: new Date().toISOString(),
  });
export const resetDrainStatus = () => void (store.solonPhotoDrain = undefined);

const md5 = (bytes: Buffer) => createHash("md5").update(bytes).digest("hex");

/** Whether the bucket's object is this row: same length, same type, same MD5 where the ETag is one. */
export function holds(
  head: Awaited<ReturnType<PhotoBucket["head"]>>,
  row: Pick<DrainRow, "bytes" | "contentType">,
): boolean {
  if (!head) return false;
  if (head.length !== row.bytes.length) return false;
  if ((head.contentType ?? "").split(";")[0].trim() !== row.contentType) return false;
  const etag = (head.etag ?? "").replace(/"/g, "");
  return !/^[0-9a-f]{32}$/i.test(etag) || etag.toLowerCase() === md5(row.bytes);
}

/** One row into the bucket, verified, then out of the table. Throws when it cannot verify. */
export async function moveRow(bucket: PhotoBucket, table: DrainStore, row: DrainRow) {
  const objectKey = objectKeyFor(row.key);
  let head = await bucket.head(objectKey);
  if (!holds(head, row)) {
    await bucket.put(objectKey, { bytes: row.bytes, contentType: row.contentType }, row.url);
    head = await bucket.head(objectKey);
  }
  if (!holds(head, row)) {
    throw new Error(
      `${objectKey}: the bucket holds ${head ? `${head.length} bytes of ${head.contentType}` : "nothing"} after writing ${row.bytes.length} bytes of ${row.contentType}`,
    );
  }
  await table.remove(row.key);
  noteInBucket(objectKey);
}

/**
 * Drains the table. Answers how it ended: "locked" (another instance has it),
 * "done" (empty and reclaimed) or "stopped" (maxPasses reached with rows left).
 */
export async function runDrain(
  bucket: PhotoBucket,
  table: DrainStore,
  lock: DrainLock,
  o: DrainOptions,
): Promise<"locked" | "done" | "stopped"> {
  const release = await lock();
  if (!release) {
    update({ state: "locked" });
    o.log("another instance holds the drain lock; this one leaves it");
    return "locked";
  }
  try {
    let left = await table.remaining();
    update({ state: "running", rowsLeft: left.rows, bytesLeft: left.bytes });
    o.log(`${left.rows} photographs (${(left.bytes / 1e6).toFixed(0)} MB) to move`);
    let backoff = o.firstBackoffMs;
    for (let pass = 1; ; pass++) {
      let after = "";
      let failures = 0;
      for (;;) {
        const rows = await table.batch(after, o.batchRows);
        if (rows.length === 0) break;
        let sent = 0;
        for (const row of rows) {
          try {
            await moveRow(bucket, table, row);
            sent += row.bytes.length;
            backoff = o.firstBackoffMs;
            const s = drainStatus();
            update({
              moved: s.moved + 1,
              movedBytes: s.movedBytes + row.bytes.length,
              rowsLeft: s.rowsLeft === null ? null : Math.max(0, s.rowsLeft - 1),
              bytesLeft: s.bytesLeft === null ? null : Math.max(0, s.bytesLeft - row.bytes.length),
            });
          } catch (error) {
            failures++;
            const message = error instanceof Error ? error.message : String(error);
            update({ failed: drainStatus().failed + 1, lastError: message });
            o.log(`${row.key} not moved (${message}); waiting ${Math.round(backoff / 1000)} s`);
            await o.sleep(backoff);
            backoff = Math.min(backoff * 2, o.maxBackoffMs);
          }
        }
        after = rows[rows.length - 1].key;
        const s = drainStatus();
        if (s.moved % 200 < o.batchRows)
          o.log(
            `moved ${s.moved} (${(s.movedBytes / 1e6).toFixed(0)} MB), ${s.rowsLeft ?? "?"} left`,
          );
        await o.sleep(Math.max(o.pauseMs, (sent / o.bytesPerSecond) * 1000));
      }
      left = await table.remaining();
      update({ rowsLeft: left.rows, bytesLeft: left.bytes });
      if (left.rows === 0) {
        const how = await table.reclaim();
        update({ state: "done", reclaimed: how });
        o.log(`place_photo_bytes is empty: ${how}`);
        return "done";
      }
      if (o.maxPasses !== undefined && pass >= o.maxPasses) return "stopped";
      o.log(
        `pass ${pass}: ${left.rows} rows left (${failures} failed); next pass in ${Math.round(backoff / 1000)} s`,
      );
      await o.sleep(backoff);
      backoff = Math.min(backoff * 2, o.maxBackoffMs);
    }
  } finally {
    await release().catch(() => undefined);
  }
}
