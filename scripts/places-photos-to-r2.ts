/**
 * Copies every photograph held in `place_photo_bytes` (Postgres) into the R2
 * bucket, once: `pnpm run places:photos:to-r2` with DATABASE_URL and the
 * PHOTOS_S3_* settings of the deployment. A photograph already in the bucket
 * is skipped, so a rerun only finishes what an interrupted run left.
 *
 * After this has run and the site is verified serving from R2, a later change
 * drops `place_photo_bytes` (expand first, contract later: a drop in the same
 * deploy would block every deploy after it).
 */
import { HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { asc, gt } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { placePhotoBytes } from "@/lib/db/places-schema";
import { objectKeep, objectKeyFor, photoBucketConfig } from "@/lib/places/photo-keep-r2";

const BATCH = 50;

async function main() {
  const cfg = photoBucketConfig();
  if (!cfg)
    throw new Error(
      "PHOTOS_S3_ENDPOINT, _BUCKET, _ACCESS_KEY_ID and _SECRET_ACCESS_KEY are required",
    );
  const client = new S3Client({
    region: "auto",
    endpoint: cfg.endpoint,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });
  const bucket = objectKeep(client, cfg.bucket);
  const inBucket = async (key: string) =>
    client
      .send(new HeadObjectCommand({ Bucket: cfg.bucket, Key: objectKeyFor(key) }))
      .then(() => true)
      .catch(() => false);

  let after = "";
  let copied = 0;
  let skipped = 0;
  let bytes = 0;
  for (;;) {
    const rows = await db
      .select({
        key: placePhotoBytes.key,
        url: placePhotoBytes.url,
        bytes: placePhotoBytes.bytes,
        contentType: placePhotoBytes.contentType,
      })
      .from(placePhotoBytes)
      .where(gt(placePhotoBytes.key, after))
      .orderBy(asc(placePhotoBytes.key))
      .limit(BATCH);
    if (rows.length === 0) break;
    for (const row of rows) {
      if (await inBucket(row.key)) {
        skipped++;
        continue;
      }
      await bucket.put(row.key, row.url, { bytes: row.bytes, contentType: row.contentType });
      copied++;
      bytes += row.bytes.length;
    }
    after = rows[rows.length - 1].key;
    console.log(
      `copied ${copied}, already there ${skipped}, ${(bytes / 1e6).toFixed(0)} MB so far`,
    );
  }
  console.log(`done: copied ${copied}, already there ${skipped}`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
