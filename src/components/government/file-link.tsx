"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { readFile, stateOf, today, useFileText } from "@/lib/government/my-file";
import PlanRows, { ROW } from "./plan-rows";

/**
 * The way to the reader's own file: the next step of each plan they have begun first, then how
 * many answers are open and how many are late.
 */
export default function FileLink() {
  const t = useTranslations("Government.mine");
  const text = useFileText();
  const { open, late, plans } = useMemo(() => {
    const { cases, plans } = readFile(text);
    const states = cases.map((c) => stateOf(c, today()));
    return {
      open: states.filter((s) => s !== "answered").length,
      late: states.filter((s) => s === "late").length,
      plans,
    };
  }, [text]);
  return (
    <div className="space-y-3">
      <PlanRows plans={plans} />
      <Link href="/government/mine" className={ROW} data-my-file>
        <span className="font-semibold text-fg-primary">{t("title")}</span>
        <span className="text-sm text-fg-secondary">
          {late > 0
            ? t("late", { count: late })
            : open > 0
              ? t("open", { count: open })
              : t("empty")}
        </span>
      </Link>
    </div>
  );
}
