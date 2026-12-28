/**
 * Where the snapshots end up: a private object-storage bucket (Cloudflare R2),
 * under the same key the disk uses. The importers write to the disk; the app
 * moves each file here (snapshot-move.ts); a reader looks on the disk first and
 * then here (snapshots.ts).
 *
 * It uses the account of the PHOTOS_S3_* settings and a bucket of its own,
 * `solon-sources` unless SNAPSHOTS_S3_BUCKET names another. Never the photos
 * bucket: that one has a public address.
 */
import type { S3Client } from "@aws-sdk/client-s3";

export interface SnapshotBucket {
  /** Makes sure the bucket is there; creates it (private) when it is not. */
  ready(): Promise<void>;
  /** The gzipped bytes held for a key, or null. */
  get(key: string): Promise<Buffer | null>;
  put(key: string, gzipped: Buffer): Promise<void>;
}

export const SNAPSHOT_BUCKET = "solon-sources";

/** The bucket's settings, or null when this deployment has none (then: the disk only). */
export function snapshotBucketConfig(env: Record<string, string | undefined> = process.env) {
  const endpoint = env.PHOTOS_S3_ENDPOINT;
  const accessKeyId = env.PHOTOS_S3_ACCESS_KEY_ID;
  const secretAccessKey = env.PHOTOS_S3_SECRET_ACCESS_KEY;
  const bucket = env.SNAPSHOTS_S3_BUCKET || SNAPSHOT_BUCKET;
  if (!endpoint || !accessKeyId || !secretAccessKey || bucket === env.PHOTOS_S3_BUCKET) return null;
  return { endpoint, accessKeyId, secretAccessKey, bucket };
}

const missing = (error: unknown) => {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return e?.name === "NoSuchKey" || e?.name === "NotFound" || e?.$metadata?.httpStatusCode === 404;
};

/** This deployment's bucket, or null when it has none. */
export function snapshotBucket(
  env: Record<string, string | undefined> = process.env,
): SnapshotBucket | null {
  const cfg = snapshotBucketConfig(env);
  if (!cfg) return null;
  const { bucket: Bucket, endpoint, accessKeyId, secretAccessKey } = cfg;
  // Loaded on first use: most importers never read a snapshot back.
  const sdk = () => import("@aws-sdk/client-s3");
  let client: S3Client | undefined;
  const s3 = async () =>
    (client ??= new (await sdk()).S3Client({
      region: "auto",
      endpoint,
      credentials: { accessKeyId, secretAccessKey },
    }));
  const objectKey = (key: string) => `snapshots/${key}.gz`;
  return {
    async ready() {
      const { HeadBucketCommand, CreateBucketCommand } = await sdk();
      try {
        await (await s3()).send(new HeadBucketCommand({ Bucket }));
      } catch (error) {
        if (!missing(error)) throw error;
        await (await s3()).send(new CreateBucketCommand({ Bucket }));
      }
    },
    async get(key) {
      const { GetObjectCommand } = await sdk();
      try {
        const out = await (await s3()).send(new GetObjectCommand({ Bucket, Key: objectKey(key) }));
        return out.Body ? Buffer.from(await out.Body.transformToByteArray()) : null;
      } catch (error) {
        if (missing(error)) return null;
        throw error;
      }
    },
    async put(key, gzipped) {
      const { PutObjectCommand } = await sdk();
      await (
        await s3()
      ).send(
        new PutObjectCommand({
          Bucket,
          Key: objectKey(key),
          Body: gzipped,
          ContentType: "application/gzip",
        }),
      );
    },
  };
}
