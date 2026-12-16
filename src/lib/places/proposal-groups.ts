/**
 * The groups founded for a proposed place, most active first (design
 * 2026-12-peaceful-change.md §5 D.1). The link is `organization_proposals`,
 * written when a group is founded from the proposal's page, never inferred
 * from a name. Several groups may work for one proposal; none is the proposal.
 */
import { and, count, desc, eq, inArray, sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { members, organizations, proposals } from "@/lib/db/schema";
import { organizationProposals } from "@/lib/db/places-schema";
import { publicProposals } from "@/lib/domain/law-visibility";

export interface ProposalGroup {
  slug: string;
  name: string;
  description: string | null;
  /** Active members. */
  members: number;
  /** Proposals open for a vote now. */
  open: number;
}

/** The groups working for a proposal, at most `limit`, with how many there are in all. */
export async function loadProposalGroups(
  db: Database,
  proposalSlug: string,
  limit = 12,
): Promise<{ groups: ProposalGroup[]; total: number }> {
  const linked = await db
    .select({ organizationId: organizationProposals.organizationId })
    .from(organizationProposals)
    .where(eq(organizationProposals.proposalSlug, proposalSlug));
  if (!linked.length) return { groups: [], total: 0 };
  const orgIds = linked.map((l) => l.organizationId);
  const memberCount = db
    .select({ org: members.organizationId, memberN: count().as("member_n") })
    .from(members)
    .where(and(inArray(members.organizationId, orgIds), eq(members.status, "ACTIVE")))
    .groupBy(members.organizationId)
    .as("m");
  const openCount = db
    .select({ org: proposals.organizationId, openN: count().as("open_n") })
    .from(proposals)
    .where(
      and(inArray(proposals.organizationId, orgIds), eq(proposals.status, "OPEN"), publicProposals),
    )
    .groupBy(proposals.organizationId)
    .as("p");
  const rows = await db
    .select({
      slug: organizations.slug,
      name: organizations.name,
      description: organizations.description,
      members: sql<number>`coalesce(${memberCount.memberN}, 0)::int`,
      open: sql<number>`coalesce(${openCount.openN}, 0)::int`,
    })
    .from(organizations)
    .leftJoin(memberCount, eq(memberCount.org, organizations.id))
    .leftJoin(openCount, eq(openCount.org, organizations.id))
    .where(inArray(organizations.id, orgIds))
    .orderBy(
      desc(sql`coalesce(${openCount.openN}, 0)`),
      desc(sql`coalesce(${memberCount.memberN}, 0)`),
    )
    .limit(limit);
  return {
    total: orgIds.length,
    groups: rows.map((r) => ({ ...r, members: Number(r.members), open: Number(r.open) })),
  };
}
