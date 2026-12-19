/**
 * Private drafts of a law change. A draft is seen only by its owner and by the
 * founder; it becomes public only when the founder approves it, as a row in
 * `proposals`. Every read goes through src/lib/domain/law-drafts.ts, which
 * takes the viewer.
 */
import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";
import { organizations, proposals } from "./schema";

export const lawDrafts = pgTable(
  "law_drafts",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    /** Later filing kinds widen the check below. */
    kind: text("kind").notNull().default("proposal"),
    /** The signed-in account. No foreign key: an owner need not be a member. */
    ownerActorId: text("owner_actor_id").notNull(),
    /** The account's display name when saved. Shown to the founder. */
    ownerName: text("owner_name").notNull(),
    organizationId: text("organization_id").notNull(),
    /** `draft` is unused until a flow asks the owner to confirm; saving submits. */
    status: text("status").notNull().default("submitted"),
    /** law:<jurisdiction>:<register number>#<anchor> */
    target: text("target").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    proposedContent: jsonb("proposed_content").notNull(),
    contentHash: text("content_hash").notNull(),
    source: text("source").notNull().default("direct"),
    sourceUrl: text("source_url"),
    proposalId: text("proposal_id"),
    decisionReason: text("decision_reason"),
    decidedByActorId: text("decided_by_actor_id"),
    createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
    submittedAt: timestamp("submitted_at", { precision: 3, mode: "date" }),
    decidedAt: timestamp("decided_at", { precision: 3, mode: "date" }),
    updatedAt: timestamp("updated_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      columns: [t.organizationId],
      foreignColumns: [organizations.id],
      name: "law_drafts_organization_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.proposalId],
      foreignColumns: [proposals.id],
      name: "law_drafts_proposal_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    uniqueIndex("law_drafts_proposal_id_key").on(t.proposalId),
    index("law_drafts_owner_idx").on(t.ownerActorId, t.createdAt.desc()),
    index("law_drafts_status_idx").on(t.status, t.submittedAt),
    check("law_drafts_kind_check", sql`${t.kind} IN ('proposal')`),
    check(
      "law_drafts_status_check",
      sql`${t.status} IN ('draft', 'submitted', 'approved', 'rejected')`,
    ),
    check("law_drafts_source_check", sql`${t.source} IN ('direct', 'biaslens')`),
    check(
      "law_drafts_decided_check",
      sql`(${t.status} IN ('approved', 'rejected')) = (${t.decidedAt} IS NOT NULL)`,
    ),
    check(
      "law_drafts_reason_check",
      sql`${t.status} <> 'rejected' OR ${t.decisionReason} IS NOT NULL`,
    ),
    check(
      "law_drafts_proposal_check",
      sql`${t.status} = 'approved' OR ${t.proposalId} IS NULL`,
    ),
  ],
);

export type LawDraftRow = typeof lawDrafts.$inferSelect;
