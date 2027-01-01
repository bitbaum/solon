/**
 * Profiles in the database (design: docs/design/2026-12-profiles-and-heteronyms.md).
 *
 * Whose a profile is comes only from `ownerTags`, computed for the signed-in
 * account; no function here answers "who else is this person", and none takes
 * two profiles at once.
 */
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { Actor } from "@/lib/domain/proof";
import type { Database, Tx } from "@/lib/db/client";
import {
  lawAmendmentRevisions,
  lawAmendmentSupports,
  lawAmendments,
} from "@/lib/db/amendments-schema";
import { profilePlaces, profileVoices, profiles } from "@/lib/db/people-schema";
import { wants } from "@/lib/db/wants-schema";
import { jurisdictions } from "@/lib/db/places-schema";
import type { PlacesConfig } from "@/lib/config/places/schema";
import { listAmendments, type AmendmentSummary } from "@/lib/law/amend/store";
import { namesOn, pseudonym } from "@/lib/law/amend/pseudonym";
import { canonicalPathSql, findPlace } from "@/lib/places/paths";
import type { MyPlaceKind } from "@/lib/places/my-places";
import { placeLabels } from "@/lib/statistics/read";
import { ownerTags, retiredHandle } from "./owner";
import {
  PROFILE_PLACES_MAX,
  cleanBio,
  cleanName,
  handleProblem,
  type HandleProblem,
} from "./rules";

export type ProfileProblem =
  HandleProblem | "handleTaken" | "name" | "bio" | "full" | "gone" | "notYours" | "otherName";

/** A refusal the page says in the reader's language (`Profiles.problems`). */
export class ProfileError extends Error {
  constructor(readonly problem: ProfileProblem) {
    super(problem);
  }
}

export interface OwnProfile {
  id: string;
  handle: string;
  name: string;
  bio: string;
  hidden: boolean;
  places: ShownPlace[];
}

export interface ShownPlace {
  path: string;
  name: string;
  kind: MyPlaceKind;
}

/** A name as a proposal or a place shows it. */
export interface PersonName {
  handle: string;
  name: string;
}

type Reader = Pick<Database, "select" | "execute">;

const isUnique = (error: unknown): boolean => {
  const e = error as { code?: string; cause?: { code?: string } } | null;
  return (e?.code ?? e?.cause?.code) === "23505";
};

/** The places each of these profiles shows: homes first, then by name. */
async function placesOf(
  db: Database,
  config: PlacesConfig,
  profileIds: readonly string[],
  locale: string,
): Promise<Map<string, ShownPlace[]>> {
  const out = new Map<string, ShownPlace[]>();
  if (profileIds.length === 0) return out;
  const rows = await db
    .select({
      profileId: profilePlaces.profileId,
      kind: profilePlaces.kind,
      id: jurisdictions.id,
      path: canonicalPathSql,
    })
    .from(profilePlaces)
    .innerJoin(jurisdictions, eq(jurisdictions.id, profilePlaces.jurisdictionId))
    .where(inArray(profilePlaces.profileId, [...profileIds]));
  const labels = await placeLabels(db, config, [...new Set(rows.map((r) => r.id))], locale);
  for (const r of rows) {
    if (!r.path) continue;
    const list = out.get(r.profileId) ?? [];
    list.push({
      path: r.path,
      name: labels.get(r.id)?.name ?? r.path,
      kind: r.kind as MyPlaceKind,
    });
    out.set(r.profileId, list);
  }
  for (const list of out.values())
    list.sort((a, b) =>
      a.kind === b.kind ? a.name.localeCompare(b.name, locale) : a.kind === "live" ? -1 : 1,
    );
  return out;
}

/** The profiles of the signed-in account, by name. Shown to nobody else. */
export async function ownProfiles(
  db: Database,
  config: PlacesConfig,
  accountId: string,
  locale: string,
): Promise<OwnProfile[]> {
  const rows = await db
    .select()
    .from(profiles)
    .where(inArray(profiles.ownerTag, ownerTags(accountId)));
  const places = await placesOf(
    db,
    config,
    rows.map((r) => r.id),
    locale,
  );
  return rows
    .map(({ id, handle, name, bio, hidden }) => ({
      id,
      handle,
      name,
      bio,
      hidden,
      places: places.get(id) ?? [],
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

/** The profile, if it is this account's; else a refusal that does not say whether it exists. */
async function ownedBy(db: Reader, accountId: string, profileId: string) {
  const [row] = await db
    .select()
    .from(profiles)
    .where(and(eq(profiles.id, profileId), inArray(profiles.ownerTag, ownerTags(accountId))))
    .limit(1);
  if (!row) throw new ProfileError("notYours");
  return row;
}

function words(input: { name: string; bio: string }) {
  const name = cleanName(input.name);
  if (!name) throw new ProfileError("name");
  const bio = cleanBio(input.bio);
  if (bio === null) throw new ProfileError("bio");
  return { name, bio };
}

/** A new name to speak under, in the account's first free slot. */
export async function createProfile(
  db: Database,
  accountId: string,
  input: { handle: string; name: string; bio: string },
): Promise<{ id: string; handle: string }> {
  const { name, bio } = words(input);
  const handle = input.handle.trim().toLowerCase();
  const problem = handleProblem(handle);
  if (problem) throw new ProfileError(problem);
  const [taken] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(inArray(profiles.handle, [handle, retiredHandle(handle)]))
    .limit(1);
  if (taken) throw new ProfileError("handleTaken");
  const tags = ownerTags(accountId);
  const held = new Set(
    (
      await db
        .select({ tag: profiles.ownerTag })
        .from(profiles)
        .where(inArray(profiles.ownerTag, tags))
    ).map((r) => r.tag),
  );
  for (const ownerTag of tags.filter((tag) => !held.has(tag))) {
    // Two requests at once may choose one slot: the index lets one in, the other takes the next.
    try {
      const [made] = await db
        .insert(profiles)
        .values({ ownerTag, handle, name, bio })
        .onConflictDoNothing({ target: profiles.ownerTag })
        .returning({ id: profiles.id, handle: profiles.handle });
      if (made) return made;
    } catch (error) {
      if (isUnique(error)) throw new ProfileError("handleTaken");
      throw error;
    }
  }
  throw new ProfileError("full");
}

/** What the profile says, and the places it shows, replaced as one. Its address stays. */
export async function updateProfile(
  db: Database,
  config: PlacesConfig,
  accountId: string,
  profileId: string,
  input: { name: string; bio: string; places: readonly { path: string; kind: MyPlaceKind }[] },
): Promise<{ handle: string }> {
  const said = words(input);
  const { handle } = await ownedBy(db, accountId, profileId);
  const places = new Map<string, MyPlaceKind>();
  for (const { path, kind } of input.places.slice(0, PROFILE_PLACES_MAX)) {
    const place = await findPlace(db, config, path);
    if (place) places.set(place.id, kind);
  }
  await db.transaction(async (tx) => {
    await tx.update(profiles).set(said).where(eq(profiles.id, profileId));
    await tx.delete(profilePlaces).where(eq(profilePlaces.profileId, profileId));
    if (places.size > 0)
      await tx
        .insert(profilePlaces)
        .values([...places].map(([jurisdictionId, kind]) => ({ profileId, jurisdictionId, kind })));
  });
  return { handle };
}

async function erase(tx: Tx, rows: readonly { id: string; handle: string }[]): Promise<void> {
  for (const { id, handle } of rows) {
    await tx.delete(profilePlaces).where(eq(profilePlaces.profileId, id));
    await tx.delete(wants).where(and(eq(wants.kind, "offer"), eq(wants.who, id)));
    await tx.update(profileVoices).set({ shown: false }).where(eq(profileVoices.profileId, id));
    await tx
      .update(profiles)
      .set({ ownerTag: null, handle: retiredHandle(handle), name: "", bio: "", hidden: true })
      .where(eq(profiles.id, id));
  }
}

/**
 * Deletes a profile: its name, words and places are gone and its name comes
 * off every proposal. An empty row stays, so nobody can take its address and
 * be mistaken for it.
 */
export async function deleteProfile(
  db: Database,
  accountId: string,
  profileId: string,
): Promise<void> {
  const row = await ownedBy(db, accountId, profileId);
  await db.transaction((tx) => erase(tx, [row]));
}

/** Every profile of an account that is gone. */
export async function deleteProfilesOf(db: Database, accountId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: profiles.id, handle: profiles.handle })
      .from(profiles)
      .where(inArray(profiles.ownerTag, ownerTags(accountId)));
    await erase(tx, rows);
  });
}

/** Takes a profile off the site, or puts it back. For the people who run it (the caller checks). */
export async function setHidden(db: Database, handle: string, hidden: boolean): Promise<void> {
  await db.update(profiles).set({ hidden }).where(eq(profiles.handle, handle));
}

/** The latest word of each of these voices on the given revisions: who stands behind one now. */
async function standing(db: Reader, revisionIds: readonly string[], voices: readonly string[]) {
  const latest = new Map<string, string>();
  if (revisionIds.length === 0 || voices.length === 0) return latest;
  const rows = await db
    .select({
      revisionId: lawAmendmentSupports.revisionId,
      voice: lawAmendmentSupports.supporter,
      kind: lawAmendmentSupports.kind,
    })
    .from(lawAmendmentSupports)
    .where(
      and(
        inArray(lawAmendmentSupports.revisionId, [...revisionIds]),
        inArray(lawAmendmentSupports.supporter, [...voices]),
      ),
    )
    .orderBy(asc(lawAmendmentSupports.recordedAt));
  for (const r of rows) latest.set(`${r.revisionId}#${r.voice}`, r.kind);
  return latest;
}

const stands = (latest: Map<string, string>, revisionIds: readonly string[], voice: string) =>
  revisionIds.some((id) => latest.get(`${id}#${voice}`) === "support");

/**
 * The names people chose to show on a proposal: its author's, and those of the
 * people behind the latest revision, by name. Never in the order they came:
 * beside the public log's times, that would say which entry is whose.
 */
export async function namesOnProposal(
  db: Reader,
  proposal: { id: string; author: string; revisionId: string },
  locale: string,
): Promise<{ author: PersonName | null; supporters: PersonName[] }> {
  const rows = await db
    .select({ voice: profileVoices.voice, handle: profiles.handle, name: profiles.name })
    .from(profileVoices)
    .innerJoin(profiles, eq(profiles.id, profileVoices.profileId))
    .where(
      and(
        eq(profileVoices.amendmentId, proposal.id),
        eq(profileVoices.shown, true),
        eq(profiles.hidden, false),
      ),
    );
  const latest = await standing(
    db,
    [proposal.revisionId],
    rows.map((r) => r.voice),
  );
  const person = ({ handle, name }: PersonName): PersonName => ({ handle, name });
  const author = rows.find((r) => r.voice === proposal.author);
  return {
    author: author ? person(author) : null,
    supporters: rows
      .filter((r) => stands(latest, [proposal.revisionId], r.voice))
      .map(person)
      .sort((a, b) => a.name.localeCompare(b.name, locale)),
  };
}

const revisionIdsOf = async (db: Reader, amendmentId: string) =>
  (
    await db
      .select({ id: lawAmendmentRevisions.id })
      .from(lawAmendmentRevisions)
      .where(eq(lawAmendmentRevisions.amendmentId, amendmentId))
  ).map((r) => r.id);

/** The person's part in a proposal: whether they may put a name to it, and the one they have used. */
export async function voiceOn(
  db: Reader,
  actorId: string,
  proposal: { id: string; author: string },
): Promise<{ takesPart: boolean; profileId: string | null; shown: boolean }> {
  // Rows from before pseudonyms carry the account itself, the same on every proposal it touched:
  // a name put to one would be a name put to all, so none can be.
  const voice = pseudonym(actorId, proposal.id);
  const revisions = await revisionIdsOf(db, proposal.id);
  const [used] = await db
    .select({ profileId: profileVoices.profileId, shown: profileVoices.shown })
    .from(profileVoices)
    .where(and(eq(profileVoices.amendmentId, proposal.id), eq(profileVoices.voice, voice)))
    .limit(1);
  return {
    takesPart:
      proposal.author === voice || stands(await standing(db, revisions, [voice]), revisions, voice),
    profileId: used?.profileId ?? null,
    shown: used?.shown ?? false,
  };
}

/**
 * Puts one of the person's names to what they did on a proposal. The first
 * name used there is the only one they can use there: another would tell
 * everyone who saw both that they are one person.
 */
export async function showName(
  db: Database,
  who: { accountId: string; actor: Extract<Actor, { via: "account" }> },
  input: { amendmentId: string; profileId: string },
): Promise<void> {
  await ownedBy(db, who.accountId, input.profileId);
  const [proposal] = await db
    .select({ id: lawAmendments.id, author: lawAmendments.author })
    .from(lawAmendments)
    .where(eq(lawAmendments.id, input.amendmentId))
    .limit(1);
  if (!proposal) throw new ProfileError("gone");
  if (!(await voiceOn(db, who.actor.actorId, proposal)).takesPart) throw new ProfileError("gone");
  const voice = pseudonym(who.actor.actorId, proposal.id);
  // The first name wins, also between two requests at once: only its own row is ever shown again.
  const [row] = await db
    .insert(profileVoices)
    .values({ amendmentId: proposal.id, voice, profileId: input.profileId })
    .onConflictDoUpdate({
      target: [profileVoices.amendmentId, profileVoices.voice],
      set: { shown: true },
      setWhere: eq(profileVoices.profileId, input.profileId),
    })
    .returning({ profileId: profileVoices.profileId });
  if (!row) throw new ProfileError("otherName");
}

/** Takes the person's name off a proposal. What they did stays counted, without a name. */
export async function hideName(db: Database, actorId: string, amendmentId: string): Promise<void> {
  await db
    .update(profileVoices)
    .set({ shown: false })
    .where(
      and(
        eq(profileVoices.amendmentId, amendmentId),
        eq(profileVoices.voice, pseudonym(actorId, amendmentId)),
      ),
    );
}

/** How many proposals are looked through for a person's own: each costs one keyed hash. */
const OWN_LOOKED_AT = 20_000;

export interface OwnPart {
  proposal: AmendmentSummary;
  /** They filed it; otherwise they support it. */
  filed: boolean;
}

/**
 * What the signed-in person filed or supports, newest first, for their own page only. The record
 * names them differently on every proposal, so theirs are found by computing the name they
 * would carry on each: nothing stored lists them.
 */
export async function ownParts(db: Database, actorId: string): Promise<OwnPart[]> {
  const all = await db
    .select({ id: lawAmendments.id, author: lawAmendments.author })
    .from(lawAmendments)
    .orderBy(desc(lawAmendments.recordedAt))
    .limit(OWN_LOOKED_AT);
  const names = new Map(
    all.map(({ id }) => [id, new Set<string>(namesOn({ via: "account", actorId }, id))]),
  );
  const filed = new Set(all.filter((a) => names.get(a.id)!.has(a.author)).map((a) => a.id));
  const supported = new Set<string>();
  const voices = [...names.values()].flatMap((n) => [...n]);
  // In parts: a query holds a bounded number of values.
  for (let at = 0; at < voices.length; at += 5000) {
    const rows = await db
      .select({
        amendmentId: lawAmendmentRevisions.amendmentId,
        revisionId: lawAmendmentSupports.revisionId,
        voice: lawAmendmentSupports.supporter,
        kind: lawAmendmentSupports.kind,
      })
      .from(lawAmendmentSupports)
      .innerJoin(
        lawAmendmentRevisions,
        eq(lawAmendmentRevisions.id, lawAmendmentSupports.revisionId),
      )
      .where(inArray(lawAmendmentSupports.supporter, [...new Set(voices.slice(at, at + 5000))]))
      .orderBy(asc(lawAmendmentSupports.recordedAt));
    const latest = new Map(
      rows
        .filter((r) => names.get(r.amendmentId)?.has(r.voice))
        .map((r) => [`${r.revisionId}#${r.voice}`, r]),
    );
    for (const r of latest.values()) if (r.kind === "support") supported.add(r.amendmentId);
  }
  const ids = all.map((a) => a.id).filter((id) => filed.has(id) || supported.has(id));
  if (ids.length === 0) return [];
  return (await listAmendments(db, { ids, limit: 200 })).map((proposal) => ({
    proposal,
    filed: filed.has(proposal.id),
  }));
}

export interface PersonPage extends PersonName {
  bio: string;
  hidden: boolean;
  places: ShownPlace[];
  proposed: AmendmentSummary[];
  supports: AmendmentSummary[];
}

/** A profile's public page: what it says, its places, and what it put its name to. */
export async function loadPerson(
  db: Database,
  config: PlacesConfig,
  handle: string,
  locale: string,
): Promise<PersonPage | null> {
  if (handleProblem(handle)) return null;
  const [row] = await db.select().from(profiles).where(eq(profiles.handle, handle)).limit(1);
  if (!row) return null;
  const [places, voices] = await Promise.all([
    placesOf(db, config, [row.id], locale),
    db
      .select({
        amendmentId: profileVoices.amendmentId,
        voice: profileVoices.voice,
        author: lawAmendments.author,
      })
      .from(profileVoices)
      .innerJoin(lawAmendments, eq(lawAmendments.id, profileVoices.amendmentId))
      .where(and(eq(profileVoices.profileId, row.id), eq(profileVoices.shown, true))),
  ]);
  const ids = voices.map((v) => v.amendmentId);
  const [summaries, revisions] = ids.length
    ? await Promise.all([
        listAmendments(db, { ids, limit: 200 }),
        db
          .select({
            id: lawAmendmentRevisions.id,
            amendmentId: lawAmendmentRevisions.amendmentId,
          })
          .from(lawAmendmentRevisions)
          .where(inArray(lawAmendmentRevisions.amendmentId, ids)),
      ])
    : [[], []];
  const latest = await standing(
    db,
    revisions.map((r) => r.id),
    voices.map((v) => v.voice),
  );
  const proposed = new Set(voices.filter((v) => v.voice === v.author).map((v) => v.amendmentId));
  const supports = new Set(
    voices
      .filter((v) =>
        stands(
          latest,
          revisions.filter((r) => r.amendmentId === v.amendmentId).map((r) => r.id),
          v.voice,
        ),
      )
      .map((v) => v.amendmentId),
  );
  return {
    handle: row.handle,
    name: row.name,
    bio: row.bio,
    hidden: row.hidden,
    places: places.get(row.id) ?? [],
    proposed: summaries.filter((s) => proposed.has(s.id)),
    supports: summaries.filter((s) => supports.has(s.id) && !proposed.has(s.id)),
  };
}

/** The profiles that say they live in a place, by name. */
export async function peopleOfPlace(
  db: Reader,
  jurisdictionId: string,
  limit: number,
): Promise<PersonName[]> {
  return db
    .select({ handle: profiles.handle, name: profiles.name })
    .from(profilePlaces)
    .innerJoin(profiles, eq(profiles.id, profilePlaces.profileId))
    .where(
      and(
        eq(profilePlaces.jurisdictionId, jurisdictionId),
        eq(profilePlaces.kind, "live"),
        eq(profiles.hidden, false),
      ),
    )
    .orderBy(asc(profiles.name), asc(profiles.handle))
    .limit(limit);
}
