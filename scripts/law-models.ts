/**
 * Write the model texts held in this repository (src/lib/config/law/models)
 * into the law tables. The server does this itself when it starts in
 * production; this is for a developer's database.
 *
 *   pnpm run law:models
 */
import { MODEL_TEXTS } from "@/lib/config/law/models";
import { db } from "@/lib/db/client";
import { modelSyncSummary } from "@/lib/law/models/startup-sync";
import { syncModelTexts } from "@/lib/law/models/sync";
import { defaultSnapshotStore } from "@/lib/places/importer/snapshots";

syncModelTexts(db, MODEL_TEXTS, { snapshots: defaultSnapshotStore() })
  .then((report) => {
    console.log(modelSyncSummary(report));
    for (const problem of report.problems) console.error(problem);
    process.exit(report.problems.length ? 1 : 0);
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
