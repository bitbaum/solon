import { count } from "drizzle-orm";
import type { MoneyFigure } from "@bitbaum/adminkit";
import { Money } from "@bitbaum/adminkit/react";
import { Link } from "@/i18n/navigation";
import { brand } from "@/lib/brand/brand";
import { OfficeFrame, BASE, gate } from "@/components/manage/office";
import { TIERS } from "@/lib/config/plans";
import { db } from "@/lib/db/client";
import { planWaitlist } from "@/lib/db/waitlist-schema";

export const dynamic = "force-dynamic";
export const metadata = { title: "Money — Manage Solon", robots: { index: false } };

/**
 * What Solon has for money: no tier can be bought yet, so the figures are the
 * people waiting for each one. The treasury is watch-only by design: a label
 * and an address, with no code path that can spend.
 */
export default async function ManageMoney() {
  const editor = await gate("money");
  const waiting = await db
    .select({ tier: planWaitlist.tier, n: count() })
    .from(planWaitlist)
    .groupBy(planWaitlist.tier)
    .catch(() => null);
  const figures: MoneyFigure[] | null = waiting
    ? TIERS.filter((t) => t.access === "waitlist").map((t) => ({
        label: `Waiting to buy ${t.id}`,
        value: Number(waiting.find((w) => w.tier === t.id)?.n ?? 0),
      }))
    : null;
  return (
    <OfficeFrame current="money" editor={editor}>
      <Money
        product="Solon"
        base={BASE}
        figures={figures}
        links={[
          {
            title: "Plans and prices",
            body: "What each tier costs and what it gives; paid tiers open from the waitlist.",
            href: "/pricing",
          },
          {
            title: "Spending safety",
            body: `Can anything cost ${brand.name} money today? Every way it could run up a bill, and its switch.`,
            href: "/manage/money/safety",
          },
          {
            title: "The treasury",
            body: "Watch-only: the addresses Solon's organization holds, which nothing here can spend.",
            href: "/treasury",
          },
        ]}
        Link={Link}
      />
    </OfficeFrame>
  );
}
