/**
 * Fills the R2 bucket with every place photograph the pages draw, so they can
 * be served straight from it (NEXT_PUBLIC_MEDIA_BASE, src/lib/places/photo-store.ts):
 *
 *   pnpm run places:photos:to-r2                   dry run: counts what is where, changes nothing
 *   pnpm run places:photos:to-r2 --apply           copies, then reads the rest from Commons
 *   pnpm run places:photos:to-r2 --apply --no-commons   copies from the database only
 *
 * With DATABASE_URL and the deployment's PHOTOS_S3_* settings. First, every
 * photograph held in `place_photo_bytes` (Postgres) and not yet in the bucket
 * is copied there. Then every photograph data/world/photos.json names, at the
 * widths a page draws it (`shownWidths`), that is in neither is read from
 * Wikimedia Commons once, politely, straight into the bucket. A key already in
 * the bucket is skipped, so a rerun only finishes what an interrupted run left
 * (and after `pnpm run places:photos` adds photographs, a rerun adds them).
 *
 * Nothing is deleted. When the bucket holds everything and the site is
 * verified serving from it, a later change drops `place_photo_bytes` (expand
 * first, contract later: a drop in the same deploy would block every deploy
 * after it).
 */
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { inArray } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { placePhotoBytes } from "@/lib/db/places-schema";
import { objectKeep, objectKeyFor, photoBucketConfig } from "@/lib/places/photo-keep-r2";
import { photoBytes, photoKey, shownWidths } from "@/lib/places/photo-store";
import { allPlacePhotos, type PlacePhoto } from "@/lib/places/place-photo";

const BATCH = 50;

async function bucketKeys(client: S3Client, bucket: string): Promise<Set<string>> {
  const prefix = objectKeyFor("");
  const keys = new Set<string>();
  let token: string | undefined;
  do {
    const page = await client.send(
      new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }),
    );
    for (const o of page.Contents ?? []) if (o.Key) keys.add(o.Key.slice(prefix.length));
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return keys;
}

async function main() {
  const apply = process.argv.includes("--apply");
  const commons = !process.argv.includes("--no-commons");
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

  const inBucket = await bucketKeys(client, cfg.bucket);
  const inDb = new Set(
    (await db.select({ key: placePhotoBytes.key }).from(placePhotoBytes)).map((r) => r.key),
  );
  const fromDb = [...inDb].filter((k) => !inBucket.has(k)).sort();

  const wanted = new Map<string, { photo: PlacePhoto; width: number }>();
  for (const photo of allPlacePhotos())
    for (const width of shownWidths(photo))
      wanted.set(photoKey(photo.file, width), { photo, width });
  const fromCommons = [...wanted.keys()].filter((k) => !inBucket.has(k) && !inDb.has(k));

  console.log(
    `bucket holds ${inBucket.size}; database holds ${inDb.size}, ${fromDb.length} of them not in the bucket; ` +
      `pages draw ${wanted.size}, ${fromCommons.length} of them in neither`,
  );
  if (!apply) {
    console.log("dry run: nothing changed (--apply to copy and read)");
    process.exit(0);
  }

  let copied = 0;
  let bytes = 0;
  for (let i = 0; i < fromDb.length; i += BATCH) {
    const rows = await db
      .select({
        key: placePhotoBytes.key,
        url: placePhotoBytes.url,
        bytes: placePhotoBytes.bytes,
        contentType: placePhotoBytes.contentType,
      })
      .from(placePhotoBytes)
      .where(inArray(placePhotoBytes.key, fromDb.slice(i, i + BATCH)));
    for (const row of rows) {
      await bucket.put(row.key, row.url, { bytes: row.bytes, contentType: row.contentType });
      copied++;
      bytes += row.bytes.length;
    }
    console.log(`copied ${copied} of ${fromDb.length}, ${(bytes / 1e6).toFixed(0)} MB so far`);
  }

  const unread: string[] = [];
  if (commons) {
    let read = 0;
    for (const key of fromCommons) {
      const { photo, width } = wanted.get(key)!;
      const got = await photoBytes(bucket, photo, width).catch(() => null);
      if (got) read++;
      else unread.push(key);
      if ((read + unread.length) % 100 === 0)
        console.log(`read ${read} of ${fromCommons.length} from Commons, ${unread.length} failed`);
    }
    console.log(`read ${read} from Commons`);
  }
  console.log(
    `done: copied ${copied} from the database; ${unread.length} not read` +
      (commons ? "" : `; ${fromCommons.length} left for Commons (run without --no-commons)`),
  );
  for (const key of unread) console.log(`not read: ${key}`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
