"use client";

import {
  PlanTable,
  type PlanCard,
  type PlanTableLabels,
  type WaitlistResult,
} from "@bitbaum/sitekit/react";
import { useLocale } from "next-intl";

/**
 * The plan cards on /pricing: `@bitbaum/sitekit`'s `PlanTable`, as in every
 * bitbaum product that shows what it offers. Solon's part is the words (the
 * page builds the cards) and this call to its own waitlist route.
 */
export function PricingPlans({
  plans,
  labels,
  label,
  source = "pricing",
}: {
  plans: PlanCard[];
  labels: PlanTableLabels;
  label: string;
  /** Where on the site this table stands, kept with the request. */
  source?: string;
}) {
  const locale = useLocale();
  async function join(tier: string, email: string): Promise<WaitlistResult> {
    const res = await fetch("/api/plans/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, tier, locale, source }),
    });
    const body = (await res.json().catch(() => null)) as { ok?: boolean; already?: boolean } | null;
    if (!res.ok || !body?.ok) return "failed";
    return body.already ? "already" : "added";
  }
  return <PlanTable plans={plans} onJoin={join} labels={labels} label={label} />;
}
