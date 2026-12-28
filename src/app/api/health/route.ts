import { BUILD_SHA } from "@/lib/build-info";
import { NextResponse } from "next/server";
import { foundingGaps, founderRule } from "@/lib/domain/founder";
import { unfoundedOrganizations } from "@/lib/domain/membership";
import { bucketIndexSize } from "@/lib/places/photo-bucket-index";
import { moveStatus } from "@/lib/places/importer/snapshot-move";
import { drainStatus } from "@/lib/places/photo-drain";
import { requestCounts } from "@/lib/load-count";
import { currentBusy, guardIsUp } from "@/lib/load-shed";

export const dynamic = "force-dynamic";

/**
 * Always 200 while the server answers: the fleet's uptime sweep reads 5xx as
 * down. What an operator must fix — an organization nobody can join — travels
 * as `warnings`, so it is seen before a visitor hits it. `placePhotos` is the
 * move of place photographs out of Postgres into the bucket (rows and bytes
 * left, how the table's space was given back) and how many objects pages may
 * draw straight from the bucket: read from memory, no query. `load` is the
 * share of its time the process is working and what it was asked for in the
 * last minute and the last five: served (with a reader's pass, by a named
 * crawler), asked to earn a pass, told to try again.
 */
/** The process's memory in MB, from the runtime: what a crawler-driven leak shows first. */
export function memoryMb(usage: NodeJS.MemoryUsage = process.memoryUsage()) {
  const mb = (n: number) => Math.round((n / 1024 / 1024) * 10) / 10;
  return {
    heapUsed: mb(usage.heapUsed),
    heapTotal: mb(usage.heapTotal),
    rss: mb(usage.rss),
    external: mb(usage.external),
  };
}

export async function GET() {
  const placePhotos = { drain: drainStatus(), inBucket: bucketIndexSize() };
  // The sources' files on their way from the shared disk into object storage: from memory.
  const sourceFiles = { ...moveStatus() };
  // How busy the process is and what it was asked for (load-shed.ts, load-count.ts): from memory.
  const busy = currentBusy();
  const load = {
    busy: Math.round(busy.busy * 100) / 100,
    busyLong: Math.round(busy.busyLong * 100) / 100,
    // Requests without a reader's pass are being asked to earn one (load-shed.ts `guardUntil`).
    onGuard: guardIsUp(),
    ...requestCounts(),
  };
  try {
    const warnings = foundingGaps(await unfoundedOrganizations(), founderRule()).map(
      (gap) => gap.problem,
    );
    return NextResponse.json({
      status: "ok",
      build: BUILD_SHA,
      warnings,
      placePhotos,
      sourceFiles,
      load,
      memory: memoryMb(),
    });
  } catch (error) {
    console.error("health: founding check failed", error);
    return NextResponse.json({
      status: "ok",
      build: BUILD_SHA,
      warnings: ["founding check failed; see logs"],
      placePhotos,
      sourceFiles,
      load,
      memory: memoryMb(),
    });
  }
}
