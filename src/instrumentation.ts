/**
 * Runs once when the server starts (Next's instrumentation hook). Starts the
 * place-photograph work the app does on its own (src/lib/places/photo-jobs.ts)
 * and the move of source files into object storage (importer/snapshot-jobs.ts):
 * nobody runs commands on the box. Writes the curated statistics records and the
 * model texts held in this repository, so those a deploy carries are on the site
 * with it, and measures the law once. Not during `next build`, not on the edge.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  // First: from here on, only a few explorer pages are drawn at once.
  const { installExploreCap } = await import("./lib/explore-cap");
  installExploreCap();
  const { startPlacePhotoJobs } = await import("./lib/places/photo-jobs");
  startPlacePhotoJobs();
  const { startSnapshotJobs } = await import("./lib/places/importer/snapshot-jobs");
  startSnapshotJobs();
  const { startStatisticsSync, warmStatistics } = await import("./lib/statistics/startup-sync");
  startStatisticsSync();
  const { startModelTextsSync } = await import("./lib/law/models/startup-sync");
  startModelTextsSync();
  const { routing } = await import("./i18n/routing");
  warmStatistics([routing.defaultLocale]);
  const { warmLawNumbers } = await import("./lib/law/numbers");
  warmLawNumbers();
}
