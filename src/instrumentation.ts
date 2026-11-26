/**
 * Runs once when the server starts (Next's instrumentation hook). Starts the
 * place-photograph work the app does on its own (src/lib/places/photo-jobs.ts):
 * nobody runs commands on the box. Not during `next build`, not on the edge.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  const { startPlacePhotoJobs } = await import("./lib/places/photo-jobs");
  startPlacePhotoJobs();
}
