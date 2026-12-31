"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Change } from "@/lib/law/amend/changes";

/**
 * "Make your own variant": the same model, for the same place, starting from
 * this revision's changes, filed as the reader's own draft. Both stay on the
 * record, and the new one says which revision it started from.
 */
export default function AdoptionVariant(props: {
  act: string;
  lang: string;
  forAuthority: string;
  replaces: string | null;
  title: string;
  rationale: string;
  changes: readonly Change[];
  /** The revision the variant starts from. */
  forkOf: string;
  signedIn: boolean;
  signInHref: string;
}) {
  const t = useTranslations("Adopt.variant");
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
      const res = await fetch("/api/v1/law/adoptions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id,
          act: props.act,
          lang: props.lang,
          for: props.forAuthority,
          ...(props.replaces ? { replaces: props.replaces } : {}),
          title: props.title,
          rationale: props.rationale,
          changes: props.changes,
          forkOf: props.forkOf,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(t("failed", { reason: body.error ?? String(res.status) }));
        setBusy(false);
        return;
      }
      router.push(`/law/adoptions/${id}`);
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
