import { GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { db } from "@/lib/db/client";
import { databaseKeep, type PhotoBytes, type PhotoKeep } from "./photo-store";

/**
 * Where Solon keeps the place photographs it read from Wikimedia Commons.
 *
 * Photographs are files, so they belong in object storage (Cloudflare R2), not
 * in Postgres: in `place_photo_bytes` they were 1.7 GB of a 4.3 GB database,
 * copied into every nightly backup until the off-site store was full
 * (2026-11-16). R2 holds them without filling the app box's disk, and serving
 * them costs nothing per download.
 *
 * Until every photograph has moved, the keep is layered: R2 first, then the
 * database, and a photograph found only in the database is copied to R2 the
 * first time it is asked for. New photographs go to R2 only.
 */

/** An object key per photograph: `place-photos/<file>@<width>`. */
export const objectKeyFor = (key: string) => `place-photos/${key}`;

/** The keep in an S3-compatible bucket (R2). */
export const objectKeep = (client: S3Client, bucket: string): PhotoKeep => ({
  async get(key) {
    try {
      const out = await client.send(
        new GetObjectCommand({ Bucket: bucket, Key: objectKeyFor(key) }),
      );
      if (!out.Body) return null;
      const bytes = Buffer.from(await out.Body.transformToByteArray());
      return { bytes, contentType: out.ContentType ?? "application/octet-stream" };
    } catch (error) {
      if (error instanceof NoSuchKey || (error as { name?: string })?.name === "NoSuchKey")
        return null;
      throw error;
    }
  },
  async put(key, url, read) {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: objectKeyFor(key),
        Body: read.bytes,
        ContentType: read.contentType,
        CacheControl: "public, max-age=31536000, immutable",
        Metadata: { source: url },
      }),
    );
  },
});

/**
 * Read from `primary`; on a miss, read from `fallback` and copy what it held
 * into `primary`, so the fallback empties out as photographs are asked for.
 * Writes go to `primary` only. A failed copy never fails the read.
 */
export const layeredKeep = (primary: PhotoKeep, fallback: PhotoKeep): PhotoKeep => ({
  async get(key) {
    const held = await primary.get(key);
    if (held) return held;
    const old: PhotoBytes | null = await fallback.get(key);
    if (old) await primary.put(key, "", old).catch(() => undefined);
    return old;
  },
  put: (key, url, read) => primary.put(key, url, read),
});

/** The R2 settings, or null when this deployment has none (then: the database only). */
export function photoBucketConfig(env: Record<string, string | undefined> = process.env) {
  const endpoint = env.PHOTOS_S3_ENDPOINT;
  const bucket = env.PHOTOS_S3_BUCKET;
  const accessKeyId = env.PHOTOS_S3_ACCESS_KEY_ID;
  const secretAccessKey = env.PHOTOS_S3_SECRET_ACCESS_KEY;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null;
  return { endpoint, bucket, accessKeyId, secretAccessKey };
}

let client: S3Client | null = null;

/** The keep the routes use: R2 layered over the database when R2 is configured. */
export function placePhotoKeep(): PhotoKeep {
  const cfg = photoBucketConfig();
  if (!cfg) return databaseKeep(db);
  client ??= new S3Client({
    region: "auto",
    endpoint: cfg.endpoint,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });
  return layeredKeep(objectKeep(client, cfg.bucket), databaseKeep(db));
}
