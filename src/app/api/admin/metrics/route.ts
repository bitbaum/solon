import { accountUsage } from "@bitbaum/accountkit/auth/usage";
import { usageReport } from "@bitbaum/adminkit/numbers";
import { answerMetrics, productMetrics } from "@bitbaum/adminkit/products";
import { editors } from "@/lib/blog/editors";
import { getDb } from "@/lib/db/client";

export const dynamic = "force-dynamic";

const run = async (text: string, params: readonly unknown[]) =>
  (await getDb().$client.query(text, [...params])).rows as Record<string, unknown>[];

/**
 * GET /api/admin/metrics: how many people have an account on Solon, for the
 * owner's page of all products (Loki, Business). Counts only: names and
 * addresses are not even read (`who: false`), and public profiles are not
 * looked at. Without the token, or while none is set, the answer is "not
 * found" and nothing is read.
 */
export const GET = (request: Request) =>
  answerMetrics(request, process.env.ADMIN_METRICS_TOKEN, async () => {
    const [accounts, office] = await Promise.all([accountUsage(run, { who: false }), editors()]);
    // Who runs Solon is named by actor id: the account's own id, or the
    // OrangeCat id of somebody who came in that way (lib/auth/index.ts).
    const actors = (office?.people ?? []).map((p) => p.actorId);
    const team = await run(
      "select user_id as id from accounts where provider_id = 'orangecat' and account_id = any($1)",
      [actors],
    );
    return productMetrics({
      app: "solon",
      report: usageReport(
        {
          people: accounts.people,
          use: [],
          team: [...accounts.team, ...actors, ...team.map((row) => String(row.id))],
        },
        new Date(),
      ),
    });
  });
