import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/client", () => ({ db: {} }));

import { bucketHas, resetBucketIndex } from "../photo-bucket-index";
import {
  layeredKeep,
  objectKeep,
  objectKeyFor,
  photoBucketConfig,
  type PhotoBucket,
} from "../photo-keep-r2";
import { legacyObjectKeyFor, readOnly, type PhotoBytes, type PhotoKeep } from "../photo-store";

/** A bucket in memory, by object key. */
function memoryBucket(seed: Record<string, PhotoBytes> = {}) {
  const objects = new Map(Object.entries(seed));
  const bucket: PhotoBucket = {
    get: async (k) => objects.get(k) ?? null,
    put: async (k, read) => void objects.set(k, read),
    head: async (k) => {
      const o = objects.get(k);
      return o ? { length: o.bytes.length, contentType: o.contentType, etag: null } : null;
    },
    copy: async (from, to) => {
      const o = objects.get(from);
      if (!o) throw new Error("NoSuchKey");
      objects.set(to, o);
    },
    list: async (prefix) => [...objects.keys()].filter((k) => k.startsWith(prefix)),
  };
  return { bucket, objects };
}

function memoryKeep(seed: Record<string, PhotoBytes> = {}) {
  const rows = new Map(Object.entries(seed));
  const keep: PhotoKeep = {
    get: async (key) => rows.get(key) ?? null,
    put: async (key, _url, read) => void rows.set(key, read),
  };
  return { keep, rows };
}

const jpeg: PhotoBytes = { bytes: Buffer.from([1, 2, 3]), contentType: "image/jpeg" };

describe("layered photo keep", () => {
  it("answers from the bucket when the photograph is there", async () => {
    const bucket = memoryKeep({ "A.jpg@960": jpeg });
    const database = memoryKeep();
    const getFromDb = vi.spyOn(database.keep, "get");
    expect(await layeredKeep(bucket.keep, database.keep).get("A.jpg@960")).toEqual(jpeg);
    expect(getFromDb).not.toHaveBeenCalled();
  });

  it("copies a photograph found only in the database into the bucket", async () => {
    const bucket = memoryKeep();
    const database = memoryKeep({ "A.jpg@960": jpeg });
    expect(await layeredKeep(bucket.keep, database.keep).get("A.jpg@960")).toEqual(jpeg);
    expect(bucket.rows.get("A.jpg@960")).toEqual(jpeg);
  });

  it("still answers when copying into the bucket fails", async () => {
    const database = memoryKeep({ "A.jpg@960": jpeg });
    const broken: PhotoKeep = {
      get: async () => null,
      put: async () => {
        throw new Error("bucket unavailable");
      },
    };
    expect(await layeredKeep(broken, database.keep).get("A.jpg@960")).toEqual(jpeg);
  });

  it("writes new photographs to the bucket only", async () => {
    const bucket = memoryKeep();
    const database = memoryKeep();
    await layeredKeep(bucket.keep, database.keep).put("B.jpg@500", "https://x", jpeg);
    expect(bucket.rows.has("B.jpg@500")).toBe(true);
    expect(database.rows.size).toBe(0);
  });

  it("is a miss in both when neither holds it", async () => {
    expect(await layeredKeep(memoryKeep().keep, memoryKeep().keep).get("C.jpg@500")).toBeNull();
  });
});

describe("photo bucket settings", () => {
  const full = {
    PHOTOS_S3_ENDPOINT: "https://example.r2.cloudflarestorage.com",
    PHOTOS_S3_BUCKET: "solon-photos",
    PHOTOS_S3_ACCESS_KEY_ID: "id",
    PHOTOS_S3_SECRET_ACCESS_KEY: "secret",
  };

  it("uses the bucket only when every setting is present", () => {
    expect(photoBucketConfig(full)?.bucket).toBe("solon-photos");
    for (const missing of Object.keys(full)) {
      expect(photoBucketConfig({ ...full, [missing]: "" })).toBeNull();
    }
  });

  it("keeps photographs under one prefix", () => {
    expect(objectKeyFor("Cervino cloud.jpg@960")).toMatch(/^place-photos\/v2\//);
  });
});

describe("the bucket keep", () => {
  it("writes under the current key and remembers the object is there", async () => {
    resetBucketIndex();
    const { bucket, objects } = memoryBucket();
    await objectKeep(bucket).put("A.jpg@960", "https://x", jpeg);
    expect(objects.get(objectKeyFor("A.jpg@960"))).toEqual(jpeg);
    expect(bucketHas(objectKeyFor("A.jpg@960"))).toBe(true);
  });

  it("copies an object stored under the old raw key to the current one, inside the bucket", async () => {
    resetBucketIndex();
    const { bucket, objects } = memoryBucket({ [legacyObjectKeyFor("A b.jpg@960")]: jpeg });
    expect(await objectKeep(bucket).get("A b.jpg@960")).toEqual(jpeg);
    expect(objects.get(objectKeyFor("A b.jpg@960"))).toEqual(jpeg);
    expect(bucketHas(objectKeyFor("A b.jpg@960"))).toBe(true);
  });

  it("never writes the database once a bucket is configured", async () => {
    const { bucket } = memoryBucket();
    const database = memoryKeep({ "A.jpg@960": jpeg });
    const keep = layeredKeep(objectKeep(bucket), readOnly(database.keep));
    await keep.put("B.jpg@500", "https://x", jpeg);
    expect(await keep.get("A.jpg@960")).toEqual(jpeg);
    expect([...database.rows.keys()]).toEqual(["A.jpg@960"]);
  });
});
