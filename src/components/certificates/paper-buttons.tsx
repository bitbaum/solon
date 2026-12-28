"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BIG } from "./look";

/** Print it, or copy its address to send on. */
export default function PaperButtons() {
  const t = useTranslations("Certificates");
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-3 print:hidden">
      <button type="button" className={`btn-primary ${BIG}`} onClick={() => window.print()}>
        {t("print")}
      </button>
      <button
        type="button"
        className={`btn-secondary ${BIG}`}
        onClick={() =>
          navigator.clipboard.writeText(`${location.origin}${location.pathname}`).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        <span role="status">{t(copied ? "copied" : "copy")}</span>
      </button>
    </div>
  );
}
