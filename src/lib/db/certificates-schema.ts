/**
 * Certificates anybody may give (design: docs/design/2026-12-certificates.md):
 * who checks, what they ask a person to show, the certificates they gave, and
 * who says they accept them. None of it is the state's, and every page says so.
 *
 * What a certificate asks for never changes once written (there is no column
 * that says it did): whoever asks for something else writes a new one, so an
 * old certificate still means what it meant on the day it was given.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";
import { LAW_ANSWERS, PAYERS, type LawAnswer, type Payer } from "@/lib/certificates/rules";

const oneOf = (values: readonly string[]) => sql.raw(values.map((v) => `'${v}'`).join(", "));
const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID());
const createdAt = () =>
  timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow();

/** Who checks: a person or a firm, by the name they give. One for each account. */
export const certifiers = pgTable(
  "certifiers",
  {
    id: id(),
    /** The account that acts for it, never shown. Null once that account is deleted. */
    ownerAccount: text("owner_account"),
    name: text("name").notNull(),
    /** How people reach them, in their own words: public by their choice. */
    reach: text("reach").notNull(),
    /** The part after the @ of a confirmed work address; null where nobody has confirmed anything. */
    domain: text("domain"),
    /** Taken off the site by the people who run it. */
    hidden: boolean("hidden").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("certifiers_owner_account_key").on(t.ownerAccount)],
);

/** One thing somebody checks, and what a person must show for it. */
export const certificateKinds = pgTable(
  "certificate_kinds",
  {
    id: id(),
    certifierId: text("certifier_id")
      .notNull()
      .references(() => certifiers.id),
    title: text("title").notNull(),
    asks: text("asks").array().notNull(),
    price: text("price").notNull(),
    /** Whether the law wants a paper of the state for this, as the certifier answered. */
    law: text("law").$type<LawAnswer>().notNull(),
    closed: boolean("closed").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("certificate_kinds_certifier_idx").on(t.certifierId),
    check("certificate_kinds_law_check", sql`${t.law} IN (${oneOf(LAW_ANSWERS)})`),
    check("certificate_kinds_asks_check", sql`cardinality(${t.asks}) > 0`),
  ],
);

/** One certificate, found only by its code. */
export const certificates = pgTable(
  "certificates",
  {
    code: text("code").primaryKey(),
    kindId: text("kind_id")
      .notNull()
      .references(() => certificateKinds.id),
    /** Empty once the name was deleted, and only a stopped certificate may be without one. */
    holder: text("holder").notNull(),
    paidBy: text("paid_by").$type<Payer>().notNull(),
    givenOn: date("given_on", { mode: "string" }).notNull(),
    stoppedOn: date("stopped_on", { mode: "string" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("certificates_kind_idx").on(t.kindId),
    check("certificates_paid_by_check", sql`${t.paidBy} IN (${oneOf(PAYERS)})`),
    check("certificates_holder_check", sql`${t.holder} <> '' OR ${t.stoppedOn} IS NOT NULL`),
  ],
);

/** Somebody with a confirmed work address says their firm accepts it. Only the domain is kept. */
export const certificateAcceptors = pgTable(
  "certificate_acceptors",
  {
    kindId: text("kind_id")
      .notNull()
      .references(() => certificateKinds.id),
    domain: text("domain").notNull(),
  },
  (t) => [primaryKey({ columns: [t.kindId, t.domain] })],
);
