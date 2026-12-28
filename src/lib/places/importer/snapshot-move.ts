/**
 * Moves the snapshots from the disk every site shares into their bucket
 * (snapshot-bucket.ts). They were 7.5 GB of a 150 GB disk that was 93% full
 * (28 December 2026), and no backup held them.
 *
 * Runs in the app itself (snapshot-jobs.ts), one instance at a time. For each
 * file: its bytes must match the sha256 that is its name, then it is written to
 * the bucket, read back, and compared byte for byte; only then does the file
 * go. A file that does not match its name stays where it is and is counted.
 * Anything else in the folder (the map shapes in `geometry/`, half-written
 * files) is not a snapshot and is left alone.
 */
import { createHash } from "node:crypto";
import { readdir, readFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import { createGunzip, gzip } from "node:zlib";
import type { SnapshotBucket } from "./snapshot-bucket";
import { GZIP_SUFFIX } from "./snapshots";

const gzipAsync = promisify(gzip);
const SHARD = /^[0-9a-f]{2}$/;
const SNAPSHOT = /^([0-9a-f]{64})(\.gz)?$/;

export interface MoveStatus {
  state: "off" | "waiting" | "running" | "locked" | "done" | "error";
  moved: number;
  movedBytes: number;
  /** Left on the disk: the bytes are not what the name says. */
  damaged: number;
  failed: number;
  filesLeft: number | null;
  lastError: string | null;
  updatedAt: string | null;
}

const store = globalThis as unknown as { solonSnapshotMove?: MoveStatus };

/** What the move has done in this process: /api/health shows it. */
export const moveStatus = (): MoveStatus =>
  (store.solonSnapshotMove ??= {
    state: "off",
    moved: 0,
    movedBytes: 0,
    damaged: 0,
    failed: 0,
    filesLeft: null,
    lastError: null,
    updatedAt: null,
  });
export const resetMoveStatus = () => void (store.solonSnapshotMove = undefined);

/** Shown on /api/health: no address (it names the account) and no path in an error. */
export const plainError = (error: unknown): string => {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  const text = error instanceof Error ? `${e.name}: ${error.message}` : String(error);
  const status = e?.$metadata?.httpStatusCode;
  return `${status ? `${status} ` : ""}${text}`
    .replace(/https?:\/\/\S+/g, "<url>")
    .replace(/[\w.-]+\.r2\.cloudflarestorage\.com/g, "<url>")
    .slice(0, 200);
};

export function setMoveStatus(patch: Partial<MoveStatus>): void {
  Object.assign(moveStatus(), patch, { updatedAt: new Date().toISOString() });
}

const gunzippedSha256 = async (gzipped: Buffer): Promise<string | null> => {
  const hash = createHash("sha256");
  try {
    // Streamed: a large source is never held unpacked in the app's memory.
    await pipeline(Readable.from([gzipped]), createGunzip(), hash);
    return hash.digest("hex");
  } catch {
    return null;
  }
};

/** One file into the bucket, checked, then off the disk. Throws when the copy is not the same. */
export async function moveSnapshot(
  bucket: SnapshotBucket,
  dir: string,
  shard: string,
  file: string,
): Promise<{ moved: number } | "damaged"> {
  const sha = SNAPSHOT.exec(file)?.[1];
  if (!sha) throw new Error("not a snapshot");
  const path = join(dir, shard, file);
  const bytes = await readFile(path);
  const gzipped = file.endsWith(GZIP_SUFFIX) ? bytes : await gzipAsync(bytes);
  if (!sha.startsWith(shard) || (await gunzippedSha256(gzipped)) !== sha) return "damaged";
  const key = `${shard}/${sha}`;
  await bucket.put(key, gzipped);
  const held = await bucket.get(key);
  if (!held?.equals(gzipped)) {
    throw new Error(
      `the bucket holds ${held?.length ?? 0} bytes after ${gzipped.length} were sent`,
    );
  }
  await unlink(path);
  return { moved: bytes.length };
}

export interface MoveOptions {
  /** Files moved side by side. */
  atOnce: number;
  /** The bandwidth budget: a batch is followed by a pause long enough to keep under it. */
  bytesPerSecond: number;
  /** After this many failed batches in a row the pass ends; the next one tries again. */
  maxFailedBatches: number;
  sleep: (ms: number) => Promise<void>;
}

/** One pass over the folder. Files that could not be moved stay for the next. */
export async function moveSnapshots(
  bucket: SnapshotBucket,
  dir: string,
  o: MoveOptions,
): Promise<void> {
  const files: Array<[shard: string, file: string]> = [];
  for (const shard of (await readdir(dir).catch(() => [])).filter((n) => SHARD.test(n)).sort()) {
    for (const file of await readdir(join(dir, shard))) {
      if (SNAPSHOT.test(file)) files.push([shard, file]);
    }
  }
  setMoveStatus({ state: "running", damaged: 0, filesLeft: files.length });
  if (files.length > 0) await bucket.ready();
  let failedInARow = 0;
  for (let i = 0; i < files.length; i += o.atOnce) {
    const batch = files.slice(i, i + o.atOnce);
    const results = await Promise.allSettled(
      batch.map(([shard, file]) => moveSnapshot(bucket, dir, shard, file)),
    );
    const s = moveStatus();
    let sent = 0;
    let ok = 0;
    for (const result of results) {
      if (result.status === "rejected") {
        s.failed += 1;
        s.lastError = plainError(result.reason);
      } else if (result.value === "damaged") {
        s.damaged += 1;
        ok += 1;
      } else {
        s.moved += 1;
        s.movedBytes += result.value.moved;
        s.filesLeft = Math.max(0, (s.filesLeft ?? 0) - 1);
        sent += result.value.moved;
        ok += 1;
      }
    }
    setMoveStatus({});
    failedInARow = ok > 0 ? 0 : failedInARow + 1;
    if (failedInARow >= o.maxFailedBatches)
      throw new Error(s.lastError ?? "nothing could be moved");
    await o.sleep(Math.max(10, (sent / o.bytesPerSecond) * 1000));
  }
  setMoveStatus({ state: "done" });
}
