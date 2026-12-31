/**
 * The model texts held in this repository are written into the law tables
 * when the server starts, like the curated statistics records
 * (src/lib/statistics/startup-sync.ts): a template merged is on the site with
 * the deploy that carries it, and nobody runs a command on the box. The hourly
 * call of /api/cron/places writes them too. Writing twice writes nothing.
 */
import type { ModelSyncReport } from "./sync";

/** After the statistics records: one thing at a time asks the database at start. */
const START_DELAY_MS = 35_000;

/** What a sync wrote, in one line for the log. */
export function modelSyncSummary(report: ModelSyncReport): string {
  const problems = report.problems.length
    ? `, ${report.problems.length} refused (${report.problems[0]})`
    : "";
  return `model texts: ${report.stored.length} stored, ${report.unchanged} unchanged${problems}`;
}

const state = globalThis as unknown as { solonModelTextsSync?: boolean };

/** Once per process, in production only: a developer's server writes nothing by itself. */
export function startModelTextsSync(): void {
  if (process.env.NODE_ENV !== "production" || state.solonModelTextsSync) return;
  state.solonModelTextsSync = true;
  const timer = setTimeout(() => {
    void (async () => {
      try {
        const [{ db }, { MODEL_TEXTS }, { syncModelTexts }, { defaultSnapshotStore }] =
          await Promise.all([
            import("@/lib/db/client"),
            import("@/lib/config/law/models"),
            import("./sync"),
            import("@/lib/places/importer/snapshots"),
          ]);
        const report = await syncModelTexts(db, MODEL_TEXTS, {
          snapshots: defaultSnapshotStore(),
        });
        console.log(modelSyncSummary(report));
      } catch (error) {
        console.error("model texts: not written at start", error);
      }
    })();
  }, START_DELAY_MS);
  timer.unref();
}
