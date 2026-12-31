/** What people of a town say they need, and who says they can give it (./../db/wants-schema.ts). */
import { createHmac } from "node:crypto";
import { and, count, eq, inArray } from "drizzle-orm";
import { townOf } from "@/lib/config/places/towns";
import { wantById } from "@/lib/config/services/doors";
import type { db as Db } from "@/lib/db/client";
import { profiles } from "@/lib/db/people-schema";
import { wants } from "@/lib/db/wants-schema";
import { recordKey } from "@/lib/law/amend/pseudonym";
import { ownerTags } from "@/lib/people/owner";

type Database = typeof Db;

export type WantProblem = "unknown" | "notYours";
export class WantError extends Error {
  constructor(readonly problem: WantProblem) {
    super(problem);
  }
}

/** One device's word, so that it counts once: the word itself is never stored. */
export const needTag = (device: string): string =>
  createHmac("sha256", recordKey()).update(`solon/want-need/v1\0${device}`).digest("hex");

function ours(town: string, want: string) {
  if (!townOf(town) || !wantById(want)) throw new WantError("unknown");
}
const row = (town: string, want: string, kind: "need" | "offer", who: string) =>
  and(eq(wants.town, town), eq(wants.want, want), eq(wants.kind, kind), eq(wants.who, who));

export async function sayNeed(
  db: Database,
  said: { town: string; want: string; device: string; on: boolean },
  day: string,
): Promise<void> {
  ours(said.town, said.want);
  const who = needTag(said.device);
  if (!said.on) return void (await db.delete(wants).where(row(said.town, said.want, "need", who)));
  await db
    .insert(wants)
    .values({ town: said.town, want: said.want, kind: "need", who, saidOn: day })
    .onConflictDoNothing();
}

/** An offer stands under one of the account's own public profiles, and only that account takes it back. */
export async function sayOffer(
  db: Database,
  said: { town: string; want: string; accountId: string; profileId: string; on: boolean },
  day: string,
): Promise<void> {
  ours(said.town, said.want);
  const [own] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(
      and(eq(profiles.id, said.profileId), inArray(profiles.ownerTag, ownerTags(said.accountId))),
    )
    .limit(1);
  if (!own) throw new WantError("notYours");
  if (!said.on)
    return void (await db.delete(wants).where(row(said.town, said.want, "offer", own.id)));
  await db
    .insert(wants)
    .values({ town: said.town, want: said.want, kind: "offer", who: own.id, saidOn: day })
    .onConflictDoNothing();
}

export interface Said {
  need: number;
  offers: { name: string; handle: string }[];
}

/** What has been said in a town, by want. A hidden or deleted profile's offer is not shown. */
export async function saidIn(db: Database, town: string): Promise<Record<string, Said>> {
  const [needs, offers] = await Promise.all([
    db
      .select({ want: wants.want, n: count() })
      .from(wants)
      .where(and(eq(wants.town, town), eq(wants.kind, "need")))
      .groupBy(wants.want),
    db
      .select({
        want: wants.want,
        name: profiles.name,
        handle: profiles.handle,
        tag: profiles.ownerTag,
      })
      .from(wants)
      .innerJoin(profiles, and(eq(profiles.id, wants.who), eq(profiles.hidden, false)))
      .where(and(eq(wants.town, town), eq(wants.kind, "offer"))),
  ]);
  const out: Record<string, Said> = {};
  const at = (want: string) => (out[want] ??= { need: 0, offers: [] });
  for (const { want, n } of needs) at(want).need = n;
  for (const { want, name, handle, tag } of offers) if (tag) at(want).offers.push({ name, handle });
  return out;
}
