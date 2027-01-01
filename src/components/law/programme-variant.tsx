"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

/**
 * "Make your own variant": the same aim and the same drafts, filed as the
 * reader's own programme, which they can then change. Both stay on the
 * record, and the new one says which revision it started from.
 */
export default function ProgrammeVariant(props: {
  authority: string;
  title: string;
  aim: string;
  items: readonly { amendment: string; revision: number; note?: string }[];
  /** The programme revision the variant starts from. */
  forkOf: string;
  signedIn: boolean;
  signInHref: string;
}) {
  const t = useTranslations("Reform.variant");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const button = "btn-secondary min-h-12 w-full sm:w-auto";

  if (!props.signedIn) {
    return (
      <a href={props.signInHref} rel="nofollow" className={button}>
        {t("signIn")}
      </a>
    );
  }

  async function make() {
    setBusy(true);
    setError(null);
    const id = crypto.randomUUID();
    try {
      const res = await fetch("/api/v1/law/programmes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id,
          authority: props.authority,
          title: props.title,
          aim: props.aim,
          items: props.items.map(({ amendment, revision, note }) => ({
            amendment,
            revision,
            ...(note ? { note } : {}),
          })),
          forkOf: props.forkOf,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(t("failed", { reason: body.error ?? String(res.status) }));
        setBusy(false);
        return;
      }
      router.push(`/law/programmes/${id}`);
    } catch {
      setError(t("failed", { reason: "network" }));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={() => void make()} disabled={busy} className={button}>
        {busy ? t("making") : t("button")}
      </button>
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </div>
  );
}
