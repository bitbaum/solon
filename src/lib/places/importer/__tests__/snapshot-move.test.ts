import { mkdtemp, mkdir, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { beforeEach, describe, expect, it } from "vitest";
import { snapshotBucketConfig, type SnapshotBucket } from "../snapshot-bucket";
import { moveSnapshots, moveStatus, plainError, resetMoveStatus } from "../snapshot-move";
import { FileSnapshotStore, sha256Hex } from "../snapshots";

const tmp = () => mkdtemp(join(tmpdir(), "snapshot-move-"));
const options = {
  atOnce: 2,
  bytesPerSecond: 1e9,
  maxFailedBatches: 2,
  sleep: async () => undefined,
};

function memoryBucket(opts: { mangle?: boolean; down?: boolean } = {}) {
  const objects = new Map<string, Buffer>();
  let made = 0;
  const bucket: SnapshotBucket = {
    ready: async () => void made++,
    get: async (key) => objects.get(key) ?? null,
    put: async (key, gzipped) => {
      if (opts.down) throw new Error("no answer from https://account.example/solon-sources");
      objects.set(key, opts.mangle ? gzipped.subarray(1) : gzipped);
    },
  };
  return { bucket, objects, made: () => made };
}

const put = async (dir: string, text: string) => {
  const bytes = new TextEncoder().encode(text);
  const key = await new FileSnapshotStore(dir).put(sha256Hex(bytes), bytes);
  return { key, bytes };
};

describe("moveSnapshots", () => {
  beforeEach(resetMoveStatus);

  it("moves gzipped and plain snapshots off the disk; the store still reads them", async () => {
    const dir = await tmp();
    const { bucket, objects } = memoryBucket();
    const kept = await Promise.all(["one", "two", "three"].map((t) => put(dir, t)));
    const plain = new TextEncoder().encode("from before compression");
    const sha = sha256Hex(plain);
    await mkdir(join(dir, sha.slice(0, 2)), { recursive: true });
    await writeFile(join(dir, sha.slice(0, 2), sha), plain);
    kept.push({ key: `${sha.slice(0, 2)}/${sha}`, bytes: plain });

    await moveSnapshots(bucket, dir, options);

    expect(moveStatus()).toMatchObject({ state: "done", moved: 4, failed: 0, filesLeft: 0 });
    expect(objects.size).toBe(4);
    const store = new FileSnapshotStore(dir, bucket);
    for (const { key, bytes } of kept) {
      expect(await readdir(join(dir, key.slice(0, 2)))).toEqual([]);
      expect(await store.get(key)).toEqual(Buffer.from(bytes));
    }
    await expect(new FileSnapshotStore(dir).get(kept[0].key)).rejects.toThrow(/ENOENT/);
  });

  it("keeps the file when the bucket does not hand back the same bytes", async () => {
    const dir = await tmp();
    const { key } = await put(dir, "a law");
    await moveSnapshots(memoryBucket({ mangle: true }).bucket, dir, options);
    expect(await readdir(join(dir, key.slice(0, 2)))).toHaveLength(1);
    expect(moveStatus()).toMatchObject({ moved: 0, failed: 1, filesLeft: 1 });
  });

  it("stops the pass when nothing gets through, and says why without the address", async () => {
    const dir = await tmp();
    for (let i = 0; i < 9; i++) await put(dir, `law ${i}`);
    await expect(
      moveSnapshots(memoryBucket({ down: true }).bucket, dir, options),
    ).rejects.toThrow();
    expect(moveStatus().failed).toBe(4);
    expect(moveStatus().lastError).toBe("Error: no answer from <url>");
  });

  it("leaves alone what is damaged, half-written or not a snapshot", async () => {
    const dir = await tmp();
    const { bucket, objects } = memoryBucket();
    const wrong = "ab".repeat(32);
    await mkdir(join(dir, "ab"));
    await writeFile(join(dir, "ab", `${wrong}.gz`), gzipSync("not what the name says"));
    await writeFile(join(dir, "ab", `${wrong}.gz.12.partial`), "half");
    await mkdir(join(dir, "geometry"));
    await writeFile(join(dir, "geometry", `${wrong}.topojson`), "{}");

    await moveSnapshots(bucket, dir, options);

    expect(objects.size).toBe(0);
    expect(moveStatus()).toMatchObject({ state: "done", damaged: 1, filesLeft: 1 });
    expect(await readdir(join(dir, "ab"))).toHaveLength(2);
    expect(await readdir(join(dir, "geometry"))).toHaveLength(1);
  });

  it("asks nothing of the bucket when there is nothing to move", async () => {
    const { bucket, made } = memoryBucket();
    await moveSnapshots(bucket, await tmp(), options);
    expect(made()).toBe(0);
  });
});

describe("snapshotBucketConfig", () => {
  const four = {
    PHOTOS_S3_ENDPOINT: "https://account.example",
    PHOTOS_S3_BUCKET: "photos",
    PHOTOS_S3_ACCESS_KEY_ID: "id",
    PHOTOS_S3_SECRET_ACCESS_KEY: "secret",
  };
  it("is a bucket of its own, never the public photos bucket", () => {
    expect(snapshotBucketConfig({})).toBeNull();
    expect(snapshotBucketConfig(four)?.bucket).toBe("solon-sources");
    expect(snapshotBucketConfig({ ...four, SNAPSHOTS_S3_BUCKET: "photos" })).toBeNull();
  });
  it("names no account in an error", () => {
    expect(plainError(new Error("getaddrinfo abc.r2.cloudflarestorage.com"))).toBe(
      "Error: getaddrinfo <url>",
    );
  });
});
