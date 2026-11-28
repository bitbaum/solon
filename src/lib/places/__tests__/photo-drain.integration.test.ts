/**
 * The place photo drain against a real database: rows leave
 * `place_photo_bytes` only once the bucket holds them, one instance at a time
 * (a session advisory lock), and the empty table is TRUNCATEd so its files go
 * back to the disk.
 *
 * Runs only with INTEGRATION=1 against a migrated database. Plain `pnpm test`
 * skips it.
 */
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { placePhotoBytes } from "@/lib/db/places-schema";
import { runDrain } from "../photo-drain";
import { databaseDrainLock, databaseDrainStore } from "../photo-jobs";
import type { PhotoBucket } from "../photo-keep-r2";
import type { PhotoBytes } from "../photo-store";

const RUN = process.env.INTEGRATION === "1";

function memoryBucket() {
  const objects = new Map<string, PhotoBytes>();
  const bucket: PhotoBucket = {
    get: async (k) => objects.get(k) ?? null,
    put: async (k, read) => void objects.set(k, read),
    head: async (k) => {
      const o = objects.get(k);
      return o ? { length: o.bytes.length, contentType: o.contentType, etag: null } : null;
    },
    copy: async () => undefined,
    list: async () => [...objects.keys()],
  };
  return { bucket, objects };
}

afterAll(async () => {
  if (RUN) await getDb().$client.end();
});

describe.skipIf(!RUN)("draining place_photo_bytes", () => {
  it("holds the lock for one instance only", async () => {
    const release = await databaseDrainLock();
    expect(release).not.toBeNull();
    expect(await databaseDrainLock()).toBeNull();
    await release!();
    const again = await databaseDrainLock();
    expect(again).not.toBeNull();
    await again!();
  });

  it("moves every row into the bucket, then truncates the table", async () => {
    const db = getDb();
    await db.delete(placePhotoBytes);
    await db.insert(placePhotoBytes).values(
      Array.from({ length: 5 }, (_, i) => ({
        key: `Drain test ${i}.jpg@960`,
        contentType: "image/jpeg",
        // Random, so Postgres cannot compress them: 1.5 MB on disk, as photographs are.
        bytes: randomBytes(300_000 + i),
        url: `https://commons.example/${i}`,
      })),
    );
    const table = databaseDrainStore();
    expect(await table.remaining()).toEqual({ rows: 5, bytes: 5 * 300_000 + 10 });

    const { bucket, objects } = memoryBucket();
    const ended = await runDrain(bucket, table, databaseDrainLock, {
      batchRows: 2,
      bytesPerSecond: 1e9,
      pauseMs: 0,
      firstBackoffMs: 1,
      maxBackoffMs: 1,
      maxPasses: 3,
      sleep: async () => undefined,
      log: () => undefined,
    });
    expect(ended).toBe("done");
    expect(objects.size).toBe(5);
    expect(await table.remaining()).toEqual({ rows: 0, bytes: 0 });
    const [{ size }] = (
      await db.execute(sql`SELECT pg_total_relation_size('place_photo_bytes')::int AS size`)
    ).rows as { size: number }[];
    // TRUNCATE leaves the table's empty files only: nothing of the 1.5 MB it held.
    expect(size).toBeLessThan(40_000);
  });
});
