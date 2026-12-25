"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { readFile, stateOf, today, useFileText } from "@/lib/government/my-file";

/** The way to the reader's own file, saying how many answers are open and how many are late. */
export default function FileLink() {
  const t = useTranslations("Government.mine");
  const text = useFileText();
  const { open, late } = useMemo(() => {
    const states = readFile(text).cases.map((c) => stateOf(c, today()));
    return {
      open: states.filter((s) => s !== "answered").length,
      late: states.filter((s) => s === "late").length,
    };
  }, [text]);
  return (
    <Link
      href="/government/zurich/mine"
      className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-surface border border-default bg-surface-base px-5 py-4 hover:border-strong"
      data-my-file
    >
      <span className="font-semibold text-fg-primary">{t("title")}</span>
      <span className="text-sm text-fg-secondary">
        {late > 0 ? t("late", { count: late }) : open > 0 ? t("open", { count: open }) : t("empty")}
      </span>
    </Link>
  );
}
