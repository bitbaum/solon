import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { bucketHas, resetBucketIndex } from "../photo-bucket-index";
import {
  drainStatus,
  holds,
  resetDrainStatus,
  runDrain,
  type DrainLock,
  type DrainOptions,
  type DrainRow,
  type DrainStore,
} from "../photo-drain";
import type { PhotoBucket } from "../photo-keep-r2";
import { objectKeyFor, type PhotoBytes } from "../photo-store";

const row = (key: string, size = 3, contentType = "image/jpeg"): DrainRow => ({
  key,
  contentType,
  bytes: Buffer.alloc(size, key.length),
  url: `https://commons.example/${key}`,
});

function memoryTable(rows: DrainRow[]) {
  const held = new Map(rows.map((r) => [r.key, r]));
  const reclaim = vi.fn(async () => "truncated");
  const table: DrainStore = {
    batch: async (after, limit) =>
      [...held.values()]
        .filter((r) => r.key > after)
        .sort((a, b) => (a.key < b.key ? -1 : 1))
        .slice(0, limit),
    remove: async (key) => void held.delete(key),
    remaining: async () => ({
      rows: held.size,
      bytes: [...held.values()].reduce((n, r) => n + r.bytes.length, 0),
    }),
    reclaim,
  };
  return { table, held, reclaim };
}

/** A bucket in memory. `mangle` makes it keep something other than what was sent. */
function memoryBucket(opts: { failPuts?: number; mangle?: (k: string) => boolean } = {}) {
  const objects = new Map<string, PhotoBytes & { etag: string }>();
  let failPuts = opts.failPuts ?? 0;
  const bucket: PhotoBucket = {
    get: async (k) => objects.get(k) ?? null,
    put: async (k, read) => {
      if (failPuts > 0) {
        failPuts--;
        throw new Error("bucket unavailable");
      }
      const bytes = opts.mangle?.(k) ? read.bytes.subarray(1) : read.bytes;
      const etag = `"${createHash("md5").update(bytes).digest("hex")}"`;
      objects.set(k, { bytes, contentType: read.contentType, etag });
    },
    head: async (k) => {
      const o = objects.get(k);
      return o ? { length: o.bytes.length, contentType: o.contentType, etag: o.etag } : null;
    },
    copy: async () => undefined,
    list: async () => [...objects.keys()],
  };
  return { bucket, objects };
}

const free: DrainLock = async () => async () => undefined;

function options(extra: Partial<DrainOptions> = {}) {
  const sleeps: number[] = [];
  const o: DrainOptions = {
    batchRows: 2,
    bytesPerSecond: 1_000_000,
    pauseMs: 10,
    firstBackoffMs: 100,
    maxBackoffMs: 400,
    maxPasses: 5,
    sleep: async (ms) => void sleeps.push(ms),
    log: () => undefined,
    ...extra,
  };
  return { o, sleeps };
}

beforeEach(() => {
  resetDrainStatus();
  resetBucketIndex();
});

describe("the place photo drain", () => {
  it("moves every row, verified, then deletes it and truncates the empty table", async () => {
    const { table, held, reclaim } = memoryTable([row("A.jpg@960"), row("B.jpg@960", 5)]);
    const { bucket, objects } = memoryBucket();
    expect(await runDrain(bucket, table, free, options().o)).toBe("done");
    expect(held.size).toBe(0);
    expect(objects.get(objectKeyFor("B.jpg@960"))?.bytes.length).toBe(5);
    expect(bucketHas(objectKeyFor("A.jpg@960"))).toBe(true);
    expect(reclaim).toHaveBeenCalledOnce();
    expect(drainStatus()).toMatchObject({ state: "done", moved: 2, rowsLeft: 0, bytesLeft: 0 });
  });

  it("never deletes a row the bucket does not hold byte for byte", async () => {
    const { table, held, reclaim } = memoryTable([row("A.jpg@960"), row("B.jpg@960")]);
    const { bucket } = memoryBucket({ mangle: (k) => k === objectKeyFor("B.jpg@960") });
    expect(await runDrain(bucket, table, free, options({ maxPasses: 2 }).o)).toBe("stopped");
    expect([...held.keys()]).toEqual(["B.jpg@960"]);
    expect(reclaim).not.toHaveBeenCalled();
    expect(drainStatus().lastError).toContain("after writing");
  });

  it("does not trust an object of the right length but the wrong type", () => {
    const r = row("A.jpg@960");
    expect(holds({ length: 3, contentType: "image/png", etag: null }, r)).toBe(false);
    expect(holds({ length: 3, contentType: "image/jpeg; charset=x", etag: null }, r)).toBe(true);
    expect(holds({ length: 3, contentType: "image/jpeg", etag: `"${"0".repeat(32)}"` }, r)).toBe(
      false,
    );
    expect(holds(null, r)).toBe(false);
  });

  it("backs off on errors, doubling up to the cap, and recovers", async () => {
    const { table, held } = memoryTable([row("A.jpg@960"), row("B.jpg@960"), row("C.jpg@960")]);
    const { bucket } = memoryBucket({ failPuts: 4 });
    const { o, sleeps } = options();
    expect(await runDrain(bucket, table, free, o)).toBe("done");
    expect(held.size).toBe(0);
    const backoffs = sleeps.filter((ms) => ms >= 100);
    expect(backoffs.slice(0, 4)).toEqual([100, 200, 400, 400]);
    expect(drainStatus().failed).toBe(4);
  });

  it("leaves the table alone while another instance holds the lock", async () => {
    const { table, held, reclaim } = memoryTable([row("A.jpg@960")]);
    const { bucket, objects } = memoryBucket();
    expect(await runDrain(bucket, table, async () => null, options().o)).toBe("locked");
    expect(held.size).toBe(1);
    expect(objects.size).toBe(0);
    expect(reclaim).not.toHaveBeenCalled();
    expect(drainStatus().state).toBe("locked");
  });

  it("releases the lock however it ends", async () => {
    const release = vi.fn(async () => undefined);
    const { table } = memoryTable([row("A.jpg@960")]);
    table.batch = async () => {
      throw new Error("database gone");
    };
    await expect(
      runDrain(memoryBucket().bucket, table, async () => release, options().o),
    ).rejects.toThrow("database gone");
    expect(release).toHaveBeenCalledOnce();
  });

  it("truncates at once when the table is already empty", async () => {
    const { table, reclaim } = memoryTable([]);
    expect(await runDrain(memoryBucket().bucket, table, free, options().o)).toBe("done");
    expect(reclaim).toHaveBeenCalledOnce();
  });

  it("keeps to its bandwidth: a batch is followed by a pause in proportion", async () => {
    const { table } = memoryTable([row("A.jpg@960", 1000), row("B.jpg@960", 1000)]);
    const { o, sleeps } = options({ bytesPerSecond: 1000 });
    await runDrain(memoryBucket().bucket, table, free, o);
    expect(sleeps).toContain(2000);
  });

  it("does not resend an object the bucket already holds", async () => {
    const r = row("A.jpg@960");
    const { table } = memoryTable([r]);
    const { bucket } = memoryBucket();
    await bucket.put(objectKeyFor(r.key), { bytes: r.bytes, contentType: r.contentType });
    const put = vi.spyOn(bucket, "put");
    await runDrain(bucket, table, free, options().o);
    expect(put).not.toHaveBeenCalled();
  });
});
