/**
 * Whose profile is whose, without the database being able to say (design:
 * docs/design/2026-12-profiles-and-heteronyms.md §3).
 *
 * An account has a few numbered slots. A profile carries the keyed hash of its
 * account and slot, so two profiles of one person share no value at all: a copy
 * of the database cannot pair them, while the server, which holds the key,
 * finds a signed-in person's by computing the tags. The slots are also the
 * limit on how many one person may hold, held by the unique index.
 *
 * The account id is the account system's own (`user.id`), the one it names
 * when an account is deleted, so a person's profiles can go with it.
 */
import { createHmac } from "node:crypto";
import { recordKey } from "@/lib/law/amend/pseudonym";

/** How many profiles one account may hold at a time. */
export const PROFILES_PER_ACCOUNT = 8;

const mac = (what: string, ...parts: string[]) =>
  createHmac("sha256", recordKey())
    .update([`solon/${what}/v1`, ...parts].join("\0"))
    .digest("hex");

/** The tags of every profile this account could hold, slot by slot. */
export const ownerTags = (accountId: string): string[] =>
  Array.from({ length: PROFILES_PER_ACCOUNT }, (_, slot) =>
    mac("profile-owner", accountId, String(slot)),
  );

/** What stands in a deleted profile's address: enough to refuse it to others, nothing to read. */
export const retiredHandle = (handle: string): string => `~${mac("retired-handle", handle)}`;
