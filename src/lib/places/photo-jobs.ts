/**
 * The place-photograph work the running app does on its own, started from
 * src/instrumentation.ts: nobody runs commands on the box.
 *
 * - The bucket index (photo-bucket-index.ts): a listing of the bucket at start
 *   and every 15 minutes, so pages can draw a photograph straight from the
 *   bucket once it is there. Only with a public base set.
 * - The drain (photo-drain.ts): `place_photo_bytes` into the bucket, then the
 *   table truncated. A minute after start, so it never competes with a deploy's
 *   own start; again an hour after it stops on an error.
 *
 * Both need the PHOTOS_S3_* settings and a database. `PHOTO_DRAIN=0` stops the
 * drain; `PHOTO_DRAIN_KBPS` sets its bandwidth (default 512 kB/s).
 */
import { asc, count, gt, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { placePhotoBytes } from "@/lib/db/places-schema";
import { replaceBucketIndex } from "./photo-bucket-index";
import { runDrain, drainStatus, type DrainLock, type DrainStore } from "./photo-drain";
import { photoBucket, type PhotoBucket } from "./photo-keep-r2";
import { OBJECT_PREFIX, placePhotoBase } from "./photo-store";

const LOCK_KEY = "solon:place-photo-drain";
const INDEX_EVERY_MS = 15 * 60_000;
const DRAIN_DELAY_MS = 60_000;
const RETRY_AFTER_ERROR_MS = 60 * 60_000;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms).unref?.());
const log = (line: string) => console.log(`[place-photos] ${line}`);

/** `place_photo_bytes` in this deployment's database. */
export function databaseDrainStore(): DrainStore {
  const db = getDb();
  return {
    batch: (after, limit) =>
      db
        .select({
          key: placePhotoBytes.key,
          contentType: placePhotoBytes.contentType,
          bytes: placePhotoBytes.bytes,
          url: placePhotoBytes.url,
        })
        .from(placePhotoBytes)
        .where(gt(placePhotoBytes.key, after))
        .orderBy(asc(placePhotoBytes.key))
        .limit(limit),
    remove: async (key) => {
      await db.delete(placePhotoBytes).where(eq(placePhotoBytes.key, key));
    },
    remaining: async () => {
      // octet_length reads a stored value's size from its header: no photograph is read.
      const [row] = await db
        .select({
          rows: count(),
          bytes: sql<string>`coalesce(sum(octet_length(${placePhotoBytes.bytes})), 0)`,
        })
        .from(placePhotoBytes);
      return { rows: Number(row?.rows ?? 0), bytes: Number(row?.bytes ?? 0) };
    },
    reclaim: async () => {
      const onDisk = async () => {
        const result = await db.execute(
          sql`SELECT pg_total_relation_size('place_photo_bytes')::bigint AS size`,
        );
        return Number((result.rows[0] as { size: string | number }).size);
      };
      const mb = (n: number) => `${(n / 1e6).toFixed(1)} MB`;
      const before = await onDisk();
      // Already given back (a later start finds the table empty): no exclusive lock for nothing.
      if (before < 1_000_000) return `already empty (${mb(before)} on disk)`;
      try {
        // Under an exclusive lock, and only if still empty: a row that arrived meanwhile is kept.
        const done = await db.transaction(async (tx) => {
          await tx.execute(sql`LOCK TABLE place_photo_bytes IN ACCESS EXCLUSIVE MODE`);
          const [{ n }] = await tx.select({ n: count() }).from(placePhotoBytes);
          if (Number(n) > 0) return false;
          await tx.execute(sql`TRUNCATE place_photo_bytes`);
          return true;
        });
        if (!done) return "not truncated: a row arrived; the next pass moves it";
        return `truncated: ${mb(before)} on disk became ${mb(await onDisk())}`;
      } catch (error) {
        log(`TRUNCATE refused (${(error as Error).message.split("\n")[0]}); trying VACUUM`);
      }
      // VACUUM by a role that does not own the table only warns and skips: measure, do not trust.
      await db.execute(sql`VACUUM place_photo_bytes`).catch(() => undefined);
      const after = await onDisk();
      if (after < before) return `vacuumed: ${mb(before)} on disk became ${mb(after)}`;
      return `emptied (${mb(after)} on disk): this role may not TRUNCATE or VACUUM it, so autovacuum gives the empty pages back`;
    },
  };
}

/** A session advisory lock by name, held on one pooled connection until it is released. */
export const advisoryLock =
  (name: string): DrainLock =>
  async () => {
    const client = await getDb().$client.connect();
    try {
      const { rows } = await client.query<{ ok: boolean }>(
        "SELECT pg_try_advisory_lock(hashtext($1)) AS ok",
        [name],
      );
      if (!rows[0]?.ok) {
        client.release();
        return null;
      }
    } catch (error) {
      client.release();
      throw error;
    }
    return async () => {
      try {
        await client.query("SELECT pg_advisory_unlock(hashtext($1))", [name]);
      } finally {
        client.release();
      }
    };
  };

export const databaseDrainLock = advisoryLock(LOCK_KEY);

async function refreshIndex(bucket: PhotoBucket) {
  try {
    const keys = await bucket.list(OBJECT_PREFIX);
    replaceBucketIndex(keys);
  } catch (error) {
    log(`listing the bucket failed (${(error as Error).message}); pages keep using the route`);
  }
}

async function drainLoop(bucket: PhotoBucket, kbps: number) {
  for (;;) {
    try {
      const ended = await runDrain(bucket, databaseDrainStore(), databaseDrainLock, {
        batchRows: 8,
        bytesPerSecond: kbps * 1024,
        pauseMs: 1_000,
        firstBackoffMs: 5_000,
        maxBackoffMs: 15 * 60_000,
        sleep,
        log,
      });
      if (ended === "done") return;
      // Another instance drains: look again later, in case it stops.
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      Object.assign(drainStatus(), {
        state: "error",
        lastError: message.replace(/https?:\/\/\S+/g, "<url>").slice(0, 300),
      });
      log(`drain stopped (${message}); again in an hour`);
    }
    await sleep(RETRY_AFTER_ERROR_MS);
  }
}

const started = globalThis as unknown as { solonPlacePhotoJobs?: boolean };

export function startPlacePhotoJobs(env: Record<string, string | undefined> = process.env) {
  if (started.solonPlacePhotoJobs) return;
  started.solonPlacePhotoJobs = true;
  const bucket = photoBucket();
  if (!bucket || !env.DATABASE_URL) return;

  if (placePhotoBase()) {
    void refreshIndex(bucket);
    setInterval(() => void refreshIndex(bucket), INDEX_EVERY_MS).unref?.();
  }
  if (env.PHOTO_DRAIN === "0") return;
  const kbps = Number(env.PHOTO_DRAIN_KBPS) > 0 ? Number(env.PHOTO_DRAIN_KBPS) : 512;
  Object.assign(drainStatus(), { state: "waiting" });
  setTimeout(() => void drainLoop(bucket, kbps), DRAIN_DELAY_MS).unref?.();
}
