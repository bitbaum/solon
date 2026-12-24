import { count, eq } from "drizzle-orm";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { profileFor } from "@/lib/config/governance-profiles";
import { db } from "@/lib/db/client";
import { members } from "@/lib/db/schema";
import { listPublicOrganizations } from "@/lib/domain/organization";

export const metadata = { title: "Groups" };
export const dynamic = "force-dynamic";

/** Every group that decides here, each with who decides in it: what a person asks before joining. */
export default async function GroupsPage() {
  const [groups, seats] = await Promise.all([
    listPublicOrganizations(),
    db
      .select({ group: members.organizationId, n: count() })
      .from(members)
      .where(eq(members.status, "ACTIVE"))
      .groupBy(members.organizationId),
  ]);
  const held = new Map(seats.map((s) => [s.group, s.n]));
  return (
    <PageLayout
      title="Groups"
      description="Communities people chose. Each decides under its own rules, keeps its record in the open, and lets anyone leave."
    >
      <div className="max-w-3xl space-y-8">
        <ul className="divide-y divide-subtle border-y border-subtle">
          {groups.map((g) => {
            const n = held.get(g.id) ?? 0;
            return (
              <li key={g.slug}>
                <Link
                  href={`/orgs/${g.slug}`}
                  className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-6 py-4 hover:underline"
                >
                  <span className="font-medium text-fg-primary">{g.name}</span>
                  <span className="text-sm text-fg-secondary">
                    {profileFor(g.governanceProfile).label} ·{" "}
                    {n === 1 ? "1 member" : `${n} members`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/orgs/new" className="btn-primary">
          Start a group
        </Link>
      </div>
    </PageLayout>
  );
}
