/**
 * Who runs Solon's back office and writes its blog: the human members of
 * Solon's own organization (the first one founded), active ones only. Agents
 * are members too, and are left out, as they are of every decision closed to
 * them. A seat comes from a vote, never from this file: adding or removing an
 * editor is a membership proposal in that organization.
 */
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { MemberStatus, MemberType } from "@/lib/db/enums";
import { members } from "@/lib/db/schema";
import { primaryOrg } from "@/lib/domain/org";

export interface Editor {
  actorId: string;
  name: string;
  /** adminkit's role: every editor sees every screen. */
  role: "admin";
  orgSlug: string;
}

/** The people who may open the back office, for its People screen. */
export async function editors(): Promise<{ orgSlug: string; people: Editor[] } | null> {
  const org = await primaryOrg();
  if (!org) return null;
  const rows = await db
    .select({ actorId: members.ocActorId, name: members.displayName })
    .from(members)
    .where(
      and(
        eq(members.organizationId, org.id),
        eq(members.memberType, MemberType.HUMAN),
        eq(members.status, MemberStatus.ACTIVE),
      ),
    );
  return {
    orgSlug: org.slug,
    people: rows
      .filter((r): r is { actorId: string; name: string } => Boolean(r.actorId))
      .map((r) => ({ ...r, role: "admin" as const, orgSlug: org.slug })),
  };
}

/** The signed-in person, when they may open the back office; otherwise null (the page answers 404). */
export async function editorFor(): Promise<Editor | null> {
  const session = await getSession().catch(() => null);
  const actorId = session?.user?.actorId;
  if (!actorId) return null;
  const all = await editors().catch(() => null);
  return all?.people.find((p) => p.actorId === actorId) ?? null;
}
