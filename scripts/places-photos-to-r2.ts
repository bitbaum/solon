/**
 * Fills the R2 bucket with every place photograph the pages draw that it does
 * not hold yet, reading each from Wikimedia Commons once, politely:
 *
 *   pnpm run places:photos:to-r2           dry run: counts what is missing, changes nothing
 *   pnpm run places:photos:to-r2 --apply   reads the missing ones into the bucket
 *
 * With the deployment's PHOTOS_S3_* settings (and DATABASE_URL, which is only
 * read). Optional: the running app moves what `place_photo_bytes` holds by
 * itself (src/lib/places/photo-drain.ts), and the route reads any other
 * photograph from Commons the first time it is asked for. This only does that
 * ahead of readers, for example after `pnpm run places:photos` adds some.
 */
import { photoBucket, placePhotoKeep } from "@/lib/places/photo-keep-r2";
import {
  OBJECT_PREFIX,
  objectKeyFor,
  photoBytes,
  photoKey,
  shownWidths,
} from "@/lib/places/photo-store";
import { allPlacePhotos, type PlacePhoto } from "@/lib/places/place-photo";

async function main() {
  const apply = process.argv.includes("--apply");
  const bucket = photoBucket();
  if (!bucket)
    throw new Error(
      "PHOTOS_S3_ENDPOINT, _BUCKET, _ACCESS_KEY_ID and _SECRET_ACCESS_KEY are required",
    );
  const held = new Set(await bucket.list(OBJECT_PREFIX));
  const missing: { photo: PlacePhoto; width: number; key: string }[] = [];
  let wanted = 0;
  for (const photo of allPlacePhotos())
    for (const width of shownWidths(photo)) {
      wanted++;
      const key = photoKey(photo.file, width);
      if (!held.has(objectKeyFor(key))) missing.push({ photo, width, key });
    }
  console.log(
    `bucket holds ${held.size}; pages draw ${wanted}, ${missing.length} not in the bucket`,
  );
  if (!apply) {
    console.log("dry run: nothing changed (--apply to read them)");
    process.exit(0);
  }
  const keep = placePhotoKeep();
  const unread: string[] = [];
  let read = 0;
  for (const m of missing) {
    const got = await photoBytes(keep, m.photo, m.width).catch(() => null);
    if (got) read++;
    else unread.push(m.key);
    if ((read + unread.length) % 100 === 0)
      console.log(`read ${read} of ${missing.length}, ${unread.length} failed`);
  }
  console.log(`done: read ${read}; ${unread.length} not read`);
  for (const key of unread) console.log(`not read: ${key}`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
