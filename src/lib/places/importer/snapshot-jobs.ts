/**
 * Keeps the snapshot folder empty: started from src/instrumentation.ts, it
 * moves what the importers wrote into the bucket (snapshot-move.ts), two
 * minutes after the app starts and every hour from then on. Needs the
 * PHOTOS_S3_* settings, PLACES_SNAPSHOT_DIR's folder and a database (for the
 * lock). `SNAPSHOT_MOVE=0` stops it.
 */
import { advisoryLock } from "@/lib/places/photo-jobs";
import { snapshotBucket } from "./snapshot-bucket";
import { moveSnapshots, moveStatus, plainError, setMoveStatus } from "./snapshot-move";
import { snapshotDir } from "./snapshots";

const START_DELAY_MS = 2 * 60_000;
const EVERY_MS = 60 * 60_000;
const AFTER_ERROR_MS = 10 * 60_000;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms).unref?.());

const started = globalThis as unknown as { solonSnapshotJobs?: boolean };

export function startSnapshotJobs(env: Record<string, string | undefined> = process.env): void {
  if (started.solonSnapshotJobs) return;
  started.solonSnapshotJobs = true;
  const bucket = snapshotBucket(env);
  if (!bucket || !env.DATABASE_URL || env.SNAPSHOT_MOVE === "0") return;
  if (!env.PLACES_SNAPSHOT_DIR) {
    setMoveStatus({ lastError: "PLACES_SNAPSHOT_DIR is not set" });
    return;
  }
  setMoveStatus({ state: "waiting" });
  const lock = advisoryLock("solon:snapshot-move");
  void (async () => {
    await sleep(START_DELAY_MS);
    for (;;) {
      let wait = EVERY_MS;
      try {
        const release = await lock();
        if (!release) setMoveStatus({ state: "locked" });
        else {
          try {
            await moveSnapshots(bucket, snapshotDir(), {
              atOnce: 4,
              bytesPerSecond: 3 * 1024 * 1024,
              maxFailedBatches: 5,
              sleep,
            });
          } finally {
            await release().catch(() => undefined);
          }
        }
      } catch (error) {
        setMoveStatus({ state: "error", lastError: plainError(error) });
        console.log(`[snapshots] move stopped (${moveStatus().lastError}); again in ten minutes`);
        wait = AFTER_ERROR_MS;
      }
      await sleep(wait);
    }
  })();
}
