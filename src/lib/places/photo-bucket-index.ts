/**
 * Which place photographs this process knows to be in the bucket, by object
 * key. A page draws a photograph straight from the bucket only when its key is
 * here; anything else goes through Solon's route, which reads (or copies) it
 * into the bucket and adds it. Filled from a listing of the bucket at start
 * and every so often (src/instrumentation.ts), and by every write this process
 * makes. Empty, or stale by a few minutes, it is only slower, never wrong: a
 * key is added only once the object exists.
 *
 * Kept on globalThis: instrumentation and the routes are bundled apart, and
 * must share one index.
 */
interface BucketIndex {
  keys: Set<string>;
  listedAt: number | null;
}

const store = globalThis as unknown as { solonPlacePhotoIndex?: BucketIndex };
const index = (): BucketIndex =>
  (store.solonPlacePhotoIndex ??= { keys: new Set(), listedAt: null });

/** Whether the object is known to be in the bucket. */
export const bucketHas = (objectKey: string) => index().keys.has(objectKey);

/** Record an object this process has just written (or verified). */
export const noteInBucket = (objectKey: string) => void index().keys.add(objectKey);

/** Replace the index with a fresh listing (keys written meanwhile are kept). */
export function replaceBucketIndex(listed: Iterable<string>, now = Date.now()) {
  const i = index();
  for (const key of listed) i.keys.add(key);
  i.listedAt = now;
}

export const bucketIndexSize = () => ({ keys: index().keys.size, listedAt: index().listedAt });

/** For tests. */
export const resetBucketIndex = () => void (store.solonPlacePhotoIndex = undefined);
