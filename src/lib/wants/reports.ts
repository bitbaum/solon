/** Residents' cost and waiting time for a want, and the middle of what they said. */
import { and, count, eq, sql } from "drizzle-orm";
import { townOf } from "@/lib/config/places/towns";
import { wantById } from "@/lib/config/services/doors";
import type { db as Db } from "@/lib/db/client";
import { wantReports } from "@/lib/db/wants-schema";
import { needTag, WantError } from "./store";

type Database = typeof Db;

export const MAX_COST = 1_000_000;
export const MAX_DAYS = 3650;

export interface Reported {
  /** How many devices said something. */
  n: number;
  cost: number | null;
  days: number | null;
}

/** Saying neither number takes one's report back. */
export async function report(
  db: Database,
  said: { town: string; want: string; device: string; cost: number | null; days: number | null },
  day: string,
): Promise<void> {
  if (!townOf(said.town) || !wantById(said.want)) throw new WantError("unknown");
  const { town, want, cost, days } = said;
  const who = needTag(said.device);
  if (cost === null && days === null)
    return void (await db
      .delete(wantReports)
      .where(
        and(eq(wantReports.town, town), eq(wantReports.want, want), eq(wantReports.who, who)),
      ));
  await db
    .insert(wantReports)
    .values({ town, want, who, cost, days, saidOn: day })
    .onConflictDoUpdate({
      target: [wantReports.town, wantReports.want, wantReports.who],
      set: { cost, days, saidOn: day },
    });
}

const median = (column: typeof wantReports.cost | typeof wantReports.days) =>
  sql<number | null>`percentile_cont(0.5) within group (order by ${column})`;

/** By want: the median, so that one wild number does not move what a town is said to cost. */
export async function reportsIn(db: Database, town: string): Promise<Record<string, Reported>> {
  const rows = await db
    .select({
      want: wantReports.want,
      n: count(),
      cost: median(wantReports.cost),
      days: median(wantReports.days),
    })
    .from(wantReports)
    .where(eq(wantReports.town, town))
    .groupBy(wantReports.want);
  const round = (x: number | null) => (x === null ? null : Math.round(Number(x)));
  return Object.fromEntries(
    rows.map((r) => [r.want, { n: r.n, cost: round(r.cost), days: round(r.days) }]),
  );
}
