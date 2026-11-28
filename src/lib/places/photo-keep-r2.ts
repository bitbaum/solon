import {
  CopyObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { db } from "@/lib/db/client";
import { noteInBucket } from "./photo-bucket-index";
import {
  databaseKeep,
  legacyObjectKeyFor,
  objectKeyFor,
  readOnly,
  type PhotoBytes,
  type PhotoKeep,
} from "./photo-store";

/**
 * Where Solon keeps the place photographs it read from Wikimedia Commons: the
 * Cloudflare R2 bucket.
 *
 * Photographs are files, so they belong in object storage, not in Postgres:
 * in `place_photo_bytes` they were 1.7 GB of a 4.3 GB database, copied into
 * every nightly backup until the off-site store was full (2026-11-16).
 *
 * With a bucket configured, the bucket is the only place a photograph is
 * written. The database is read, never written: a photograph found only there
 * is copied into the bucket the first time it is asked for, and the drain
 * (photo-drain.ts) moves the rest and empties the table.
 */

export { objectKeyFor };

/** What Solon asks of the bucket: an S3-compatible one in production, a map in tests. */
export interface PhotoBucket {
  get(objectKey: string): Promise<PhotoBytes | null>;
  put(objectKey: string, read: PhotoBytes, source?: string): Promise<void>;
  head(
    objectKey: string,
  ): Promise<{ length: number; contentType: string | null; etag: string | null } | null>;
  copy(fromKey: string, toKey: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

const IMMUTABLE = "public, max-age=31536000, immutable";
const notFound = (error: unknown) => {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return e?.name === "NoSuchKey" || e?.name === "NotFound" || e?.$metadata?.httpStatusCode === 404;
};

/** An S3-compatible bucket (R2). */
export const s3Bucket = (client: S3Client, bucket: string): PhotoBucket => ({
  async get(objectKey) {
    try {
      const out = await client.send(new GetObjectCommand({ Bucket: bucket, Key: objectKey }));
      if (!out.Body) return null;
      const bytes = Buffer.from(await out.Body.transformToByteArray());
      return { bytes, contentType: out.ContentType ?? "application/octet-stream" };
    } catch (error) {
      if (notFound(error)) return null;
      throw error;
    }
  },
  async put(objectKey, read, source) {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: objectKey,
        Body: read.bytes,
        ContentType: read.contentType,
        CacheControl: IMMUTABLE,
        ...(source ? { Metadata: { source: encodeURI(source) } } : {}),
      }),
    );
  },
  async head(objectKey) {
    try {
      const out = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: objectKey }));
      return {
        length: out.ContentLength ?? -1,
        contentType: out.ContentType ?? null,
        etag: out.ETag ?? null,
      };
    } catch (error) {
      if (notFound(error)) return null;
      throw error;
    }
  },
  async copy(fromKey, toKey) {
    await client.send(
      new CopyObjectCommand({
        Bucket: bucket,
        Key: toKey,
        CopySource: `${bucket}/${encodeURIComponent(fromKey)}`,
        CacheControl: IMMUTABLE,
        MetadataDirective: "COPY",
      }),
    );
  },
  async list(prefix) {
    const keys: string[] = [];
    let token: string | undefined;
    do {
      const page = await client.send(
        new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }),
      );
      for (const o of page.Contents ?? []) if (o.Key) keys.push(o.Key);
      token = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (token);
    return keys;
  },
});

/**
 * The keep in the bucket, by `<file>@<width>`. A photograph written under the
 * old raw key (before 2026-11-26) is copied to its current key inside the
 * bucket the first time it is read, so no bytes pass through the app twice.
 */
export const objectKeep = (bucket: PhotoBucket): PhotoKeep => ({
  async get(key) {
    const current = objectKeyFor(key);
    const held = await bucket.get(current);
    if (held) {
      noteInBucket(current);
      return held;
    }
    const legacy = await bucket.get(legacyObjectKeyFor(key));
    if (!legacy) return null;
    await bucket
      .copy(legacyObjectKeyFor(key), current)
      .then(() => noteInBucket(current))
      .catch(() => undefined);
    return legacy;
  },
  async put(key, url, read) {
    const current = objectKeyFor(key);
    await bucket.put(current, read, url || undefined);
    noteInBucket(current);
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

const store = globalThis as unknown as { solonPhotoBucket?: PhotoBucket | null };

/** This deployment's bucket, or null when it has none. One client per process. */
export function photoBucket(): PhotoBucket | null {
  if (store.solonPhotoBucket !== undefined) return store.solonPhotoBucket;
  const cfg = photoBucketConfig();
  store.solonPhotoBucket = cfg
    ? s3Bucket(
        new S3Client({
          region: "auto",
          endpoint: cfg.endpoint,
          credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
        }),
        cfg.bucket,
      )
    : null;
  return store.solonPhotoBucket;
}

/**
 * The keep the route uses. With a bucket: the bucket, over the database read
 * only (no photograph is written to Postgres any more). Without one (a
 * developer's machine): the database.
 */
export function placePhotoKeep(): PhotoKeep {
  const bucket = photoBucket();
  if (!bucket) return databaseKeep(db);
  return layeredKeep(objectKeep(bucket), readOnly(databaseKeep(db)));
}

/** The keep the share card reads: the bucket alone when there is one, never the database. */
export function bucketOnlyKeep(): PhotoKeep {
  const bucket = photoBucket();
  return bucket ? objectKeep(bucket) : databaseKeep(db);
}
