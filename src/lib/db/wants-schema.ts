/**
 * What people in a town say they need and nobody is found to give, and who says
 * they can (design: docs/design/2026-12-six-doors.md). Nothing a person typed is
 * kept: a row names one want of our own list. A need carries a keyed hash of a
 * random word kept on the person's device, so one device counts once; an offer
 * carries the public profile it was made under.
 */
import { sql } from "drizzle-orm";
import { check, date, pgTable, primaryKey, text } from "drizzle-orm/pg-core";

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
