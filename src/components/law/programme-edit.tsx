"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { addToProgramme } from "./programme-client";

/**
 * What a programme's author does to one draft in its list: take the draft's
 * newest revision, or take the draft out. Each files the programme's next
 * revision; the earlier ones stay, with the support they had.
 */
export default function ProgrammeEdit(props: {
  programmeId: string;
  amendment: string;
  /** The draft's newest revision, when the programme holds an earlier one. */
  newer: number | null;
  /** The list without this draft: what taking it out files. */
  without: readonly { amendment: string; revision: number; note?: string }[];
}) {
  const t = useTranslations("Reform.edit");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const link =
    "inline-flex min-h-11 items-center text-sm text-fg-primary underline disabled:opacity-50";

  async function run(act: () => Promise<{ ok: true } | { ok: false; reason: string }>) {
    setBusy(true);
    setError(null);
    const done = await act();
    setBusy(false);
    if (!done.ok) setError(t("failed", { reason: done.reason }));
    else router.refresh();
  }

  const remove = async () => {
    try {
      const res = await fetch(`/api/v1/law/programmes/${props.programmeId}/revisions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: props.without }),
      });
      if (res.ok) return { ok: true as const };
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false as const, reason: body.error ?? String(res.status) };
    } catch {
      return { ok: false as const, reason: "network" };
    }
  };

  return (
    <div className="flex items-center gap-6">
      {props.newer !== null && (
        <button
          type="button"
          disabled={busy}
          className={link}
          onClick={() => void run(() => addToProgramme(props.programmeId, props.amendment))}
        >
          {t("take", { revision: props.newer })}
        </button>
      )}
      <button type="button" disabled={busy} className={link} onClick={() => void run(remove)}>
        {t("remove")}
      </button>
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </div>
  );
}
