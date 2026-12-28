/**
 * Certificates in the database (design: docs/design/2026-12-certificates.md).
 * Whose a certifier is comes only from the signed-in account. A certificate is
 * read by its code alone: nothing here lists the people who hold one, except to
 * whoever gave it.
 */
import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, isNull, sql, notInArray } from "drizzle-orm";
import {
  certificateAcceptors,
  certificateKinds,
  certificates,
  certifiers,
} from "@/lib/db/certificates-schema";
import type { Database } from "@/lib/db/client";
import { CONFIRM_TITLES } from "./confirm";
import {
  cleanAsks,
  cleanLine,
  codeFrom,
  isLawAnswer,
  isPayer,
  KINDS_MAX,
  looksOfficial,
  type LawAnswer,
  type Payer,
} from "./rules";

export const PROBLEMS = [
  "name",
  "official",
  "reach",
  "what",
  "asks",
  "price",
  "law",
  "who",
  "paid",
  "full",
  "gone",
  "workMail",
] as const;
export type CertificateProblem = (typeof PROBLEMS)[number];
/** A refusal the page says in the reader's language (`Certificates.problems`). */
export class CertificateError extends Error {
  constructor(readonly problem: CertificateProblem) {
    super(problem);
  }
}
const must = <T>(value: T | null, problem: CertificateProblem): T => {
  if (value === null) throw new CertificateError(problem);
  return value;
};

/** Who acts: the account, and the firm its confirmed address belongs to. */
export interface Acting {
  accountId: string;
  domain: string | null;
}

export interface Kind {
  id: string;
  title: string;
  asks: string[];
  price: string;
  law: LawAnswer;
  closed: boolean;
  by: { name: string; reach: string; domain: string | null; hidden: boolean };
  given: number;
  stopped: number;
}
export interface Certificate {
  code: string;
  holder: string;
  paidBy: Payer;
  givenOn: string;
  stoppedOn: string | null;
}

const kindColumns = {
  id: certificateKinds.id,
  title: certificateKinds.title,
  asks: certificateKinds.asks,
  price: certificateKinds.price,
  law: certificateKinds.law,
  closed: certificateKinds.closed,
  by: {
    name: certifiers.name,
    reach: certifiers.reach,
    domain: certifiers.domain,
    hidden: certifiers.hidden,
  },
  given: sql<number>`(select count(*)::int from ${certificates} where ${certificates.kindId} = ${certificateKinds.id})`,
  stopped: sql<number>`(select count(*)::int from ${certificates} where ${certificates.kindId} = ${certificateKinds.id} and ${certificates.stoppedOn} is not null)`,
};
const kindsFrom = (db: Database) =>
  db
    .select(kindColumns)
    .from(certificateKinds)
    .innerJoin(certifiers, eq(certifiers.id, certificateKinds.certifierId));

/** Everything a person can ask a stranger for today, the most given first. */
export const openKinds = (db: Database): Promise<Kind[]> =>
  kindsFrom(db)
    .where(
      and(
        eq(certificateKinds.closed, false),
        eq(certifiers.hidden, false),
        notInArray(certificateKinds.title, [...CONFIRM_TITLES]),
      ),
    )
    .orderBy(desc(kindColumns.given), asc(certificateKinds.title))
    .limit(200);

/** One of them, with who says they accept it. */
export async function kindById(
  db: Database,
  id: string,
  /** Also one that was taken off the site: for the people who run it. */
  evenHidden = false,
): Promise<(Kind & { acceptors: string[] }) | null> {
  const [kind] = await kindsFrom(db)
    .where(and(eq(certificateKinds.id, id), evenHidden ? undefined : eq(certifiers.hidden, false)))
    .limit(1);
  if (!kind) return null;
  const rows = await db
    .select({ domain: certificateAcceptors.domain })
    .from(certificateAcceptors)
    .where(eq(certificateAcceptors.kindId, id))
    .orderBy(asc(certificateAcceptors.domain));
  return { ...kind, acceptors: rows.map((r) => r.domain) };
}

/** What a code stands for. One of a certifier taken off the site is not known any more. */
export async function certificateBy(
  db: Database,
  code: string,
): Promise<(Certificate & { kind: Kind }) | null> {
  const [row] = await db.select().from(certificates).where(eq(certificates.code, code)).limit(1);
  const kind = row && (await kindById(db, row.kindId));
  if (!row || !kind) return null;
  const { holder, paidBy, givenOn, stoppedOn } = row;
  return { code, holder, paidBy, givenOn, stoppedOn, kind };
}

const own = async (db: Pick<Database, "select">, accountId: string) =>
  (await db.select().from(certifiers).where(eq(certifiers.ownerAccount, accountId)).limit(1)).at(
    0,
  ) ?? null;

export interface OwnKind extends Omit<Kind, "by"> {
  /** The latest, for whoever gave them. */
  latest: Certificate[];
}
/** What the signed-in person checks and has given. */
export async function ownWork(
  db: Database,
  accountId: string,
): Promise<{ name: string; hidden: boolean; kinds: OwnKind[] } | null> {
  const me = await own(db, accountId);
  if (!me) return null;
  const kinds = await kindsFrom(db)
    .where(eq(certificateKinds.certifierId, me.id))
    .orderBy(asc(certificateKinds.closed), desc(certificateKinds.createdAt));
  return {
    name: me.name,
    hidden: me.hidden,
    kinds: await Promise.all(
      kinds.map(async ({ by: _, ...kind }) => ({
        ...kind,
        latest: await db
          .select({
            code: certificates.code,
            holder: certificates.holder,
            paidBy: certificates.paidBy,
            givenOn: certificates.givenOn,
            stoppedOn: certificates.stoppedOn,
          })
          .from(certificates)
          .where(eq(certificates.kindId, kind.id))
          .orderBy(desc(certificates.createdAt))
          .limit(100),
      })),
    ),
  };
}

export interface KindInput {
  /** Asked the first time only. */
  name?: string;
  reach?: string;
  what: string;
  asks: string;
  price: string;
  law: string;
}
/** Writes down something this person checks; the first time, also who they are. */
export async function addKind(db: Database, who: Acting, input: KindInput): Promise<string> {
  const title = must(cleanLine(input.what), "what");
  const asks = must(cleanAsks(input.asks), "asks");
  const price = must(cleanLine(input.price), "price");
  if (!isLawAnswer(input.law)) throw new CertificateError("law");
  const law = input.law;
  return db.transaction(async (tx) => {
    let me = await own(tx, who.accountId);
    if (!me) {
      const name = must(cleanLine(input.name ?? ""), "name");
      if (looksOfficial(name)) throw new CertificateError("official");
      const reach = must(cleanLine(input.reach ?? ""), "reach");
      await tx
        .insert(certifiers)
        .values({ ownerAccount: who.accountId, name, reach, domain: who.domain })
        .onConflictDoNothing();
      me = (await own(tx, who.accountId))!;
    }
    const held = await tx.$count(certificateKinds, eq(certificateKinds.certifierId, me.id));
    if (held >= KINDS_MAX) throw new CertificateError("full");
    const [kind] = await tx
      .insert(certificateKinds)
      .values({ certifierId: me.id, title, asks, price, law })
      .returning({ id: certificateKinds.id });
    return kind!.id;
  });
}

/** One of the person's own kinds; else a refusal that does not say whether it exists. */
async function ownKind(db: Database, accountId: string, kindId: string) {
  const [row] = await db
    .select({ id: certificateKinds.id, closed: certificateKinds.closed, hidden: certifiers.hidden })
    .from(certificateKinds)
    .innerJoin(certifiers, eq(certifiers.id, certificateKinds.certifierId))
    .where(and(eq(certificateKinds.id, kindId), eq(certifiers.ownerAccount, accountId)))
    .limit(1);
  return must(row ?? null, "gone");
}

export async function closeKind(db: Database, who: Acting, kindId: string): Promise<void> {
  await ownKind(db, who.accountId, kindId);
  await db.update(certificateKinds).set({ closed: true }).where(eq(certificateKinds.id, kindId));
}

/** Gives a certificate to somebody by name; what it returns is its code. */
export async function give(
  db: Database,
  who: Acting,
  input: { kindId: string; holder: string; paidBy: string },
  today: string,
): Promise<string> {
  const kind = await ownKind(db, who.accountId, input.kindId);
  if (kind.closed || kind.hidden) throw new CertificateError("gone");
  const holder = must(cleanLine(input.holder), "who");
  if (!isPayer(input.paidBy)) throw new CertificateError("paid");
  const code = codeFrom(randomBytes(64));
  await db
    .insert(certificates)
    .values({ code, kindId: kind.id, holder, paidBy: input.paidBy, givenOn: today });
  return code;
}

/** Stops a certificate for good and, where asked, deletes the name on it. */
export async function stop(
  db: Database,
  who: Acting,
  input: { code: string; forget: boolean },
  today: string,
): Promise<void> {
  const [row] = await db
    .select({ kindId: certificates.kindId })
    .from(certificates)
    .where(eq(certificates.code, input.code))
    .limit(1);
  await ownKind(db, who.accountId, must(row ?? null, "gone").kindId);
  await db.transaction(async (tx) => {
    await tx
      .update(certificates)
      .set({ stoppedOn: today })
      .where(and(eq(certificates.code, input.code), isNull(certificates.stoppedOn)));
    if (input.forget)
      await tx.update(certificates).set({ holder: "" }).where(eq(certificates.code, input.code));
  });
}

/** Says for the firm of a confirmed work address that it accepts these, or no longer does. */
export async function accept(
  db: Database,
  who: Acting,
  input: { kindId: string; accepts: boolean },
): Promise<void> {
  const domain = must(who.domain, "workMail");
  const kind = must(await kindById(db, input.kindId), "gone");
  if (input.accepts)
    await db.insert(certificateAcceptors).values({ kindId: kind.id, domain }).onConflictDoNothing();
  else
    await db
      .delete(certificateAcceptors)
      .where(
        and(eq(certificateAcceptors.kindId, kind.id), eq(certificateAcceptors.domain, domain)),
      );
}

/** Takes a certifier off the site, or puts it back. For the people who run it (the caller checks). */
export async function setCertifierHidden(
  db: Database,
  kindId: string,
  hidden: boolean,
): Promise<void> {
  const [row] = await db
    .select({ id: certificateKinds.certifierId })
    .from(certificateKinds)
    .where(eq(certificateKinds.id, kindId))
    .limit(1);
  if (row) await db.update(certifiers).set({ hidden }).where(eq(certifiers.id, row.id));
}

/**
 * When an account is deleted: nobody acts for the certifier any more, how to
 * reach them goes, and nothing new is given. The certificates and the name on
 * them stay, because other people rely on them.
 */
export async function leaveCertifier(db: Database, accountId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const me = await own(tx, accountId);
    if (!me) return;
    await tx
      .update(certificateKinds)
      .set({ closed: true })
      .where(eq(certificateKinds.certifierId, me.id));
    await tx
      .update(certifiers)
      .set({ ownerAccount: null, reach: "" })
      .where(eq(certifiers.id, me.id));
  });
}
