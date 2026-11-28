/**
 * Makes sure the world list's photographs are held, so no reader is the first
 * to ask for one: `pnpm run places:photos:warm`
 * (BASE=https://solon.orangecat.ch for production; the deploy's follow-up runs
 * it). With a public base (NEXT_PUBLIC_MEDIA_BASE or MEDIA_PUBLIC_BASE) set, a photograph already in the bucket is
 * only looked at there (one HEAD, nothing through the app); one that is not is
 * asked of the site's route, which reads it from Wikimedia once and keeps it.
 * A subdivision's photograph, one of thousands, is filled by
 * `pnpm run places:photos:to-r2 --apply`, or else read the first time its page
 * or tile is opened while the route serves.
 */
import { worldPlacePhotos } from "@/lib/places/place-photo";
import { photoRouteUrl, photoUrl, placePhotoBase } from "@/lib/places/photo-store";

/** The widths the pages ask for: a tile, the share card, the hero. */
const WIDTHS = [960, 1280, 1920];
const base = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const bucket = placePhotoBase(
  process.env.NEXT_PUBLIC_MEDIA_BASE ?? process.env.MEDIA_PUBLIC_BASE,
  "1",
);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const photos = worldPlacePhotos();
  const failed: string[] = [];
  let read = 0;
  for (const photo of photos) {
    for (const width of WIDTHS) {
      if (bucket) {
        const head = await fetch(
          photoUrl(photo, width, bucket, () => true),
          {
            method: "HEAD",
            signal: AbortSignal.timeout(30_000),
          },
        ).catch(() => null);
        if (head?.ok) {
          read++;
          continue;
        }
      }
      const url = base + photoRouteUrl(photo, width);
      let ok = false;
      for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
        const response = await fetch(url, { signal: AbortSignal.timeout(120_000) }).catch(
          () => null,
        );
        ok = Boolean(response?.ok);
        await response?.arrayBuffer().catch(() => undefined);
        if (!ok) await sleep(30_000);
      }
      if (ok) read++;
      else failed.push(`${photo.file} @${width}`);
    }
  }
  console.log(`${read} of ${photos.length * WIDTHS.length} held`);
  for (const f of failed) console.log(`not read: ${f}`);
  if (failed.length > photos.length) process.exit(1);
}

void main();
