/**
 * People who asked to be told when a paid tier can be bought (/pricing).
 * One row per person and tier: asking twice changes nothing. The address is
 * used to write to them once when the tier opens, and for nothing else.
 */
import { index, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const planWaitlist = pgTable(
  "plan_waitlist",
  {
    /** Trimmed and lower-cased before it is stored (paykit `readWaitlistEntry`). */
    email: text("email").notNull(),
    /** A tier id from lib/config/plans.ts. */
    tier: text("tier").notNull(),
    /** The language they read the page in, to write to them in it. */
    locale: text("locale"),
    /** Where on the site they asked: "pricing", "model-sheet". */
    source: text("source"),
    createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.email, t.tier] }),
    index("plan_waitlist_tier_created_at_idx").on(t.tier, t.createdAt),
  ],
);
