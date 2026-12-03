/**
 * The curated statistics records (law events, links from a series to the law)
 * are written into their log when the server starts, so records merged reach
 * the site with the deploy that carries them. The hourly call of
 * /api/cron/places writes them too; on 2026-11-28 the 708 law events of the
 * federal votes had not appeared more than an hour after their deploy, and
 * a record must not depend on a timer nobody watches. Writing twice writes
 * nothing the second time.
 */
import type { StatisticsSyncReport } from "./sync";

/** Long enough for the server to be answering before the database is asked. */
const START_DELAY_MS = 20_000;

/** What a sync wrote, in one line for the log. */
export function syncSummary(report: StatisticsSyncReport): string {
  const skipped = report.skipped.length
    ? `, ${report.skipped.length} skipped (${report.skipped[0]!.key}: ${report.skipped[0]!.reason})`
    : "";
  return `statistics records: ${report.asserted.length} asserted, ${report.retracted.length} retracted, ${report.unchanged} unchanged${skipped}`;
}

const state = globalThis as unknown as { solonStatisticsSync?: boolean };

/** Once per process, in production only: a developer's server writes nothing by itself. */
export function startStatisticsSync(): void {
  if (process.env.NODE_ENV !== "production" || state.solonStatisticsSync) return;
  state.solonStatisticsSync = true;
  const timer = setTimeout(() => {
    void (async () => {
      try {
        const [{ db }, { STATISTIC_RECORDS }, { syncStatisticRecords }] = await Promise.all([
          import("@/lib/db/client"),
          import("@/lib/config/statistics/records"),
          import("./sync"),
        ]);
        const report = await syncStatisticRecords(db, STATISTIC_RECORDS, {
          gitSha: process.env.GIT_SHA ?? null,
        });
        console.log(syncSummary(report));
      } catch (error) {
        console.error("statistics records: not written at start", error);
      }
    })();
  }, START_DELAY_MS);
  timer.unref();
}

/**
 * The statistics overview reads a log that takes seconds to build and holds the
 * process while it does (quality-log.ts). Built here, for the first language
 * given only, it is ready before the first reader asks in the default language.
 * Not one per language: the logs are large, and eight of them held at once
 * were most of the memory the process ran out of on 2026-12-03. Another
 * language's log is built when someone asks for it, and at most two are kept.
 */
export function warmStatistics(locales: readonly string[]): void {
  if (process.env.NODE_ENV !== "production") return;
  const locale = locales[0];
  if (!locale) return;
  const timer = setTimeout(() => {
    void (async () => {
      try {
        const [{ db }, { placesConfig }, { loadQualityLog }] = await Promise.all([
          import("@/lib/db/client"),
          import("@/lib/config/places"),
          import("./quality-log"),
        ]);
        await loadQualityLog(db, placesConfig, locale);
      } catch (error) {
        console.error(`statistics: log not warmed for ${locale}`, error);
      }
    })();
  }, START_DELAY_MS + 10_000);
  timer.unref();
}
