/**
 * Solon's waitlist table behind paykit's `WaitlistStore`: one statement that
 * is safe to repeat. The same person asking again about the same tier is
 * `already`, never a second row.
 */
import type { WaitlistStore } from "@bitbaum/paykit/plans";
import type { db as Db } from "@/lib/db/client";
import { planWaitlist } from "@/lib/db/waitlist-schema";

export function waitlistStore(db: typeof Db): WaitlistStore {
  return {
    async add(entry) {
      const rows = await db
        .insert(planWaitlist)
        .values({
          email: entry.email,
          tier: entry.tier,
          locale: entry.locale ?? null,
          source: entry.source ?? null,
          createdAt: new Date(entry.at),
        })
        .onConflictDoNothing()
        .returning({ email: planWaitlist.email });
      return rows.length ? "added" : "already";
    },
  };
}
