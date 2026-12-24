"use client";

import { useTranslations } from "next-intl";
import { openAssistant } from "./open-assistant";

/** The header's way to the assistant, on every page: a speech bubble, named in words where they fit. */
export default function AssistantButton() {
  const t = useTranslations("Assistant");
  return (
    <button
      type="button"
      onClick={openAssistant}
      aria-haspopup="dialog"
      aria-label={t("open")}
      title={t("open")}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-fg-primary"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M4 5h16v11H10l-4 4v-4H4z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <span className="hidden whitespace-nowrap xl:inline">{t("short")}</span>
    </button>
  );
}
