/**
 * Public profiles: the names people speak under (design:
 * docs/design/2026-12-profiles-and-heteronyms.md). One person may hold
 * several, and nothing stored here says so: no account id, no value two
 * profiles of one person share, and no times that would pair them up.
 *
 * Everything in these tables is public by the person's own choice, except
 * `owner_tag`, which means nothing without the server's key. What a person
 * keeps to themselves is not stored: there is no private column to leak.
 */
import { sql } from "drizzle-orm";
import { boolean, check, index, pgTable, primaryKey, text, uniqueIndex } from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";
import { lawAmendments } from "./amendments-schema";
import { jurisdictions } from "./places-schema";

export const profiles = pgTable(
  "profiles",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    /**
     * A keyed hash of the account and one of its few numbered slots
     * (src/lib/people/owner.ts): different for every profile a person holds.
     * Null once the profile is deleted.
     */
    ownerTag: text("owner_tag"),
    /** The profile's address, /people/<handle>. Of a deleted one, a keyed hash, so nobody takes it over. */
    handle: text("handle").notNull(),
    name: text("name").notNull(),
    bio: text("bio").notNull().default(""),
    /** Taken off the site by the people who run it. */
    hidden: boolean("hidden").notNull().default(false),
  },
  (t) => [
    uniqueIndex("profiles_owner_tag_key").on(t.ownerTag),
    uniqueIndex("profiles_handle_key").on(t.handle),
    check(
      "profiles_deleted_check",
      sql`(${t.ownerTag} IS NULL) = (${t.handle} LIKE '~%') AND (${t.ownerTag} IS NOT NULL OR (${t.name} = '' AND ${t.bio} = ''))`,
    ),
  ],
);

/** The places a profile says it lives under or follows. A row exists only when it is to be shown. */
export const profilePlaces = pgTable(
  "profile_places",
  {
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    jurisdictionId: text("jurisdiction_id")
      .notNull()
      .references(() => jurisdictions.id),
    kind: text("kind").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.profileId, t.jurisdictionId] }),
    index("profile_places_jurisdiction_idx").on(t.jurisdictionId),
    check("profile_places_kind_check", sql`${t.kind} IN ('live', 'follow')`),
  ],
);

/**
 * The one name a person speaks under on one proposal. `voice` is their name in
 * the public record there (`anon:…`, different on every proposal), so the key
 * holds each person to one profile per proposal without knowing the person.
 * Kept when the name is taken off, so another of theirs cannot follow it and
 * give both away. The record itself never learns the profile's name.
 */
export const profileVoices = pgTable(
  "profile_voices",
  {
    amendmentId: text("amendment_id")
      .notNull()
      .references(() => lawAmendments.id),
    voice: text("voice").notNull(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id),
    shown: boolean("shown").notNull().default(true),
  },
  (t) => [
    primaryKey({ columns: [t.amendmentId, t.voice] }),
    index("profile_voices_profile_idx").on(t.profileId),
    check("profile_voices_voice_check", sql`${t.voice} LIKE 'anon:%'`),
  ],
);
