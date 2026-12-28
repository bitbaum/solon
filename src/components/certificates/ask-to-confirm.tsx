"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { BIG } from "./look";

/** Hands the ready message to the reader's own messenger, or copies it where there is none. */
export default function AskToConfirm({ message, path }: { message: string; path: string }) {
  const t = useTranslations("Confirm");
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const send = async () => {
    const url = `${location.origin}${getPathname({ href: path, locale })}`;
    const text = `${message} ${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (error) {
        // Closed without choosing anybody: that is an answer too.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await navigator.clipboard.writeText(text).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  };
  return (
    <div className="space-y-4">
      <blockquote className="rounded-surface border border-default bg-surface-base p-5 text-lg text-fg-primary">
        {message}
      </blockquote>
      <button type="button" className={`btn-primary ${BIG}`} onClick={() => void send()}>
        {t("send")}
      </button>
      <p role="status" className="text-base text-fg-primary">
        {copied ? t("copied") : ""}
      </p>
    </div>
  );
}
