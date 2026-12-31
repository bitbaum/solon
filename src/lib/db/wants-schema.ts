/**
 * What people in a town say they need and nobody is found to give, and who says
 * they can (design: docs/design/2026-12-six-doors.md). Nothing a person typed is
 * kept: a row names one want of our own list. A need carries a keyed hash of a
 * random word kept on the person's device, so one device counts once; an offer
 * carries the public profile it was made under.
 */
import { sql } from "drizzle-orm";
import { check, date, integer, pgTable, primaryKey, text } from "drizzle-orm/pg-core";

export const wants = pgTable(
  "wants",
  {
    town: text("town").notNull(),
    want: text("want").notNull(),
    kind: text("kind").$type<"need" | "offer">().notNull(),
    who: text("who").notNull(),
    saidOn: date("said_on", { mode: "string" }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.town, t.want, t.kind, t.who] }),
    check("wants_kind_check", sql`${t.kind} IN ('need', 'offer')`),
  ],
);

/**
 * What residents say a want cost them and how long it took, as two numbers: nothing typed. One row a
 * device for each want of a town, so it counts once and can be changed or taken back.
 */
export const wantReports = pgTable(
  "want_reports",
  {
    town: text("town").notNull(),
    want: text("want").notNull(),
    who: text("who").notNull(),
    /** In whole units of the town's currency; null where they did not say. */
    cost: integer("cost"),
    days: integer("days"),
    saidOn: date("said_on", { mode: "string" }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.town, t.want, t.who] }),
    check("want_reports_said_check", sql`${t.cost} IS NOT NULL OR ${t.days} IS NOT NULL`),
    check(
      "want_reports_range_check",
      sql`coalesce(${t.cost}, 0) >= 0 AND coalesce(${t.days}, 0) >= 0`,
    ),
  ],
);
