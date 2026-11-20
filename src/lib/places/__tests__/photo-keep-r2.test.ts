import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/client", () => ({ db: {} }));

import { layeredKeep, objectKeyFor, photoBucketConfig } from "../photo-keep-r2";
import type { PhotoBytes, PhotoKeep } from "../photo-store";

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
    expect(objectKeyFor("Cervino cloud.jpg@960")).toBe("place-photos/Cervino cloud.jpg@960");
  });
});
