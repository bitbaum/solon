"use client";

import { useTranslations } from "next-intl";
import { openAssistant } from "./open-assistant";

/**
 * The header's way to the assistant, on every page: a speech bubble in the bar,
 * and in words (`named`) in the phone menu, where the bar has no room for it.
 */
export default function AssistantButton({ named = false }: { named?: boolean }) {
  const t = useTranslations("Assistant");
  return (
    <button
      type="button"
      onClick={openAssistant}
      aria-haspopup="dialog"
      aria-label={t("open")}
      title={t("open")}
      className={
        named
          ? "btn-frame w-full gap-2"
          : "inline-flex h-11 w-11 items-center justify-center text-fg-primary transition-opacity hover:opacity-70"
      }
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M4 5h16v11H10l-4 4v-4H4z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      {named && <span>{t("open")}</span>}
    </button>
  );
}
