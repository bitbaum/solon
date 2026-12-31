/**
 * Amendments to the law (design: docs/design/2026-11-amending-the-law.md).
 *
 * Nothing here is ever updated or deleted: an amendment and its revisions are
 * written once, support and withdrawal are both new rows, and every act is an
 * event in one hash-chained log. Status is derived on read, never stored.
 */
import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";
import { legalActVersions, legalActs } from "./law-schema";

const uuid = () => randomUUID();
const recordedAt = () =>
  timestamp("recorded_at", { precision: 3, mode: "date" }).notNull().defaultNow();

/** One proposed change to one act, stable across its revisions. */
export const lawAmendments = pgTable(
  "law_amendments",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    /** Key in config LAW_AUTHORITIES. */
    authority: text("authority").notNull(),
    actId: text("act_id").notNull(),
    /** Who started it: `actor:<id>` or `btc:<address>`. Only they may file its next revision. */
    author: text("author").notNull(),
    /** The revision this one was forked from, when it is a fork. */
    forkedFromRevisionId: text("forked_from_revision_id"),
    recordedAt: recordedAt(),
  },
  (t) => [
    index("law_amendments_act_idx").on(t.actId),
    index("law_amendments_authority_idx").on(t.authority),
    foreignKey({
      columns: [t.actId],
      foreignColumns: [legalActs.id],
      name: "law_amendments_act_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/** What an amendment says at one revision. Immutable; support binds to its hash. */
export const lawAmendmentRevisions = pgTable(
  "law_amendment_revisions",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    amendmentId: text("amendment_id").notNull(),
    /** 1, 2, 3 … within the amendment. */
    revision: integer("revision").notNull(),
    /** BCP 47; the language of the act version it amends. */
    lang: text("lang").notNull(),
    /** The act version the changes were written against. */
    baseVersionId: text("base_version_id").notNull(),
    title: text("title").notNull(),
    rationale: text("rationale").notNull(),
    /** The changes: see ChangeSchema in src/lib/law/amend/changes.ts. */
    changes: jsonb("changes").notNull(),
    /** sha256 of the canonical revision content (src/lib/law/amend/hash.ts). */
    contentHash: text("content_hash").notNull(),
    /** `actor:<id>` or `btc:<address>`; the amendment's author. */
    author: text("author").notNull(),
    /** ACCOUNT or BIP137. */
    proof: text("proof").notNull(),
    /** Bitcoin signed-message signature over amendmentMessage(act: "file"); null for ACCOUNT. */
    signature: text("signature"),
    recordedAt: recordedAt(),
  },
  (t) => [
    uniqueIndex("law_amendment_revisions_amendment_revision_key").on(t.amendmentId, t.revision),
    check("law_amendment_revisions_revision_check", sql`${t.revision} >= 1`),
    check("law_amendment_revisions_proof_check", sql`${t.proof} IN ('ACCOUNT', 'BIP137')`),
    check(
      "law_amendment_revisions_signature_check",
      sql`(${t.proof} = 'BIP137') = (${t.signature} IS NOT NULL)`,
    ),
    foreignKey({
      columns: [t.amendmentId],
      foreignColumns: [lawAmendments.id],
      name: "law_amendment_revisions_amendment_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.baseVersionId],
      foreignColumns: [legalActVersions.id],
      name: "law_amendment_revisions_base_version_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/** A person standing behind a revision, or no longer. Append-only; the latest row per supporter counts. */
export const lawAmendmentSupports = pgTable(
  "law_amendment_supports",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    revisionId: text("revision_id").notNull(),
    /** `actor:<id>` or `btc:<address>`. */
    supporter: text("supporter").notNull(),
    /** support | withdraw */
    kind: text("kind").notNull(),
    proof: text("proof").notNull(),
    signature: text("signature"),
    recordedAt: recordedAt(),
  },
  (t) => [
    index("law_amendment_supports_revision_idx").on(t.revisionId, t.supporter),
    check("law_amendment_supports_kind_check", sql`${t.kind} IN ('support', 'withdraw')`),
    check("law_amendment_supports_proof_check", sql`${t.proof} IN ('ACCOUNT', 'BIP137')`),
    check(
      "law_amendment_supports_signature_check",
      sql`(${t.proof} = 'BIP137') = (${t.signature} IS NOT NULL)`,
    ),
    foreignKey({
      columns: [t.revisionId],
      foreignColumns: [lawAmendmentRevisions.id],
      name: "law_amendment_supports_revision_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/**
 * Every act on an amendment, in one chain: each event carries the hash of the
 * one before it (src/lib/law/amend/hash.ts), so anyone holding the log can
 * tell if an event was removed or altered.
 */
export const lawAmendmentEvents = pgTable(
  "law_amendment_events",
  {
    seq: bigint("seq", { mode: "number" }).primaryKey(),
    prevHash: text("prev_hash").notNull(),
    hash: text("hash").notNull(),
    /** filed | revised | forked | supported | withdrawn */
    type: text("type").notNull(),
    amendmentId: text("amendment_id").notNull(),
    payload: jsonb("payload").notNull(),
    recordedAt: recordedAt(),
  },
  (t) => [
    uniqueIndex("law_amendment_events_hash_key").on(t.hash),
    uniqueIndex("law_amendment_events_prev_hash_key").on(t.prevHash),
    index("law_amendment_events_amendment_idx").on(t.amendmentId, t.seq),
    check("law_amendment_events_seq_check", sql`${t.seq} >= 1`),
  ],
);

/**
 * An amendment that is a draft for another place: the act it amends is the
 * model, and this row says which authority the result is proposed for
 * (design: docs/design/2026-12-law-as-model.md). One row per amendment, written
 * with it and never changed, so an amendment has one target for good.
 */
export const lawAdoptions = pgTable(
  "law_adoptions",
  {
    amendmentId: text("amendment_id").primaryKey(),
    /** Key in config LAW_AUTHORITIES: the authority the draft is proposed for. */
    forAuthority: text("for_authority").notNull(),
    /** The act of that authority the draft would take the place of, when one is named. */
    replacesActId: text("replaces_act_id"),
    recordedAt: recordedAt(),
  },
  (t) => [
    index("law_adoptions_for_authority_idx").on(t.forAuthority),
    foreignKey({
      columns: [t.amendmentId],
      foreignColumns: [lawAmendments.id],
      name: "law_adoptions_amendment_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
    foreignKey({
      columns: [t.replacesActId],
      foreignColumns: [legalActs.id],
      name: "law_adoptions_replaces_act_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

/**
 * A reform programme at one revision: an aim for one authority and an ordered
 * list of drafts that together pursue it, each named by the exact revision it
 * is (design: docs/design/2026-12-reform-programme.md). The only table of a
 * programme: a programme is its revisions, its status and its counts are
 * derived, and support is the support rows of its items. Insert-only.
 */
export const lawProgrammeRevisions = pgTable(
  "law_programme_revisions",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    /** Stable across the programme's revisions; chosen by the client so a signer can name it. */
    programmeId: text("programme_id").notNull(),
    /** 1, 2, 3 … within the programme. */
    revision: integer("revision").notNull(),
    /** Key in config LAW_AUTHORITIES: the authority the programme is for. */
    authority: text("authority").notNull(),
    title: text("title").notNull(),
    /** The aim, in the author's one sentence. */
    aim: text("aim").notNull(),
    /** The items in order: see ProgrammeItem in src/lib/law/programme/hash.ts. */
    items: jsonb("items").notNull(),
    /** sha256 of the canonical programme content (src/lib/law/programme/hash.ts). */
    contentHash: text("content_hash").notNull(),
    /** `anon:<name>` or `btc:<address>`; only they file the programme's next revision. */
    author: text("author").notNull(),
    /** ACCOUNT or BIP137. */
    proof: text("proof").notNull(),
    /** Bitcoin signed-message signature over programmeMessage(act: "file"); null for ACCOUNT. */
    signature: text("signature"),
    /** The programme revision this programme started from, when it is a variant. Set on revision 1 only. */
    forkedFromRevisionId: text("forked_from_revision_id"),
    recordedAt: recordedAt(),
  },
  (t) => [
    uniqueIndex("law_programme_revisions_programme_revision_key").on(t.programmeId, t.revision),
    index("law_programme_revisions_authority_idx").on(t.authority),
    check("law_programme_revisions_revision_check", sql`${t.revision} >= 1`),
    check("law_programme_revisions_proof_check", sql`${t.proof} IN ('ACCOUNT', 'BIP137')`),
    check(
      "law_programme_revisions_signature_check",
      sql`(${t.proof} = 'BIP137') = (${t.signature} IS NOT NULL)`,
    ),
    check(
      "law_programme_revisions_fork_check",
      sql`${t.forkedFromRevisionId} IS NULL OR ${t.revision} = 1`,
    ),
    foreignKey({
      columns: [t.forkedFromRevisionId],
      foreignColumns: [t.id],
      name: "law_programme_revisions_forked_from_revision_id_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export type LawAmendment = typeof lawAmendments.$inferSelect;
export type LawAdoption = typeof lawAdoptions.$inferSelect;
export type LawAmendmentRevision = typeof lawAmendmentRevisions.$inferSelect;
export type LawAmendmentSupport = typeof lawAmendmentSupports.$inferSelect;
export type LawAmendmentEvent = typeof lawAmendmentEvents.$inferSelect;
export type LawProgrammeRevision = typeof lawProgrammeRevisions.$inferSelect;
