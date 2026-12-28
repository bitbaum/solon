"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { nextStep, type SavedPlan } from "@/lib/government/my-file";

export const ROW =
  "flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-surface border border-default bg-surface-base px-5 py-4 hover:border-strong";

/** Each plan the reader has begun that still has something to do, with its next step and date. */
export default function PlanRows({ plans }: { plans: readonly SavedPlan[] }) {
  const t = useTranslations("Government.mine");
  const format = useFormatter();
  const date = (day: string) =>
    format.dateTime(new Date(`${day}T12:00:00Z`), { dateStyle: "long", timeZone: "UTC" });
  return plans.map((plan) => {
    const next = nextStep(plan);
    return (
      next && (
        <Link key={plan.key} href={plan.href} className={ROW} data-my-plan={plan.key}>
          <span className="font-semibold text-fg-primary">{plan.title}</span>
          <span className="text-sm text-fg-secondary">
            {t("next", { step: next.title })} {next.by && t("nextBy", { date: date(next.by) })}
          </span>
        </Link>
      )
    );
  });
}
