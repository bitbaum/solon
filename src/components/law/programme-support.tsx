"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

/**
 * Support every draft of a programme in one act, or stop. A support is
 * written on each draft the person does not support yet, and one entry says
 * they support all of it; both are new rows, and the latest counts.
 */
export default function ProgrammeSupport(props: {
  programmeId: string;
  revision: number;
  /** How many drafts the act covers. */
  drafts: number;
  supports: boolean;
  signedIn: boolean;
  signInHref: string;
  /** Where another action is the page's main one: the same button, without the accent. */
  quiet?: boolean;
}) {
  const t = useTranslations("Reform.support");
  const router = useRouter();
  const [supports, setSupports] = useState(props.supports);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shape = `${props.quiet ? "btn-secondary" : "btn-primary"} min-h-12 w-full sm:w-auto`;

  if (!props.signedIn) {
    return (
      <a href={props.signInHref} rel="nofollow" className={shape}>
        {t("signIn")}
      </a>
    );
  }

  async function act() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/law/programmes/${props.programmeId}/support`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ revision: props.revision, kind: supports ? "withdraw" : "support" }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(t("failed", { reason: body.error ?? String(res.status) }));
        return;
      }
      setSupports(!supports);
      router.refresh();
    } catch {
      setError(t("failed", { reason: "network" }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {supports && <p className="text-sm text-fg-secondary">{t("youSupport")}</p>}
      <button
        type="button"
        onClick={() => void act()}
        disabled={busy}
        className={supports ? "btn-secondary min-h-12 w-full sm:w-auto" : shape}
      >
        {supports ? t("withdraw") : t("button", { count: props.drafts })}
      </button>
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </div>
  );
}
