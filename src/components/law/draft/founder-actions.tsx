"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { TextBox } from "@/components/chat/text-box";
import { REASON_MAX } from "@/lib/domain/law-draft";

const CODES = ["vote", "decided", "reason", "failed"] as const;

/** The founder's two answers to a waiting draft: publish it, or say why not. */
export default function FounderActions({ draftId }: { draftId: string }) {
  const t = useTranslations("LawDraft");
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<(typeof CODES)[number] | null>(null);

  async function decide(body: { action: "approve" } | { action: "reject"; reason: string }) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/law/drafts/${draftId}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const answer = (await res.json()) as { ok?: boolean; proposalId?: string; code?: string };
      if (answer.proposalId) return router.push(`/proposals/${answer.proposalId}`);
      if (answer.ok) router.refresh();
      else setError(CODES.find((c) => c === answer.code) ?? "failed");
    } catch {
      setError("failed");
    }
    setBusy(false);
  }

  return (
    <section className="space-y-4 rounded-surface border border-default bg-surface-base p-5">
      <p className="text-sm text-fg-primary">{t("approveNote")}</p>
      <button
        type="button"
        disabled={busy}
        onClick={() => decide({ action: "approve" })}
        className="btn-primary w-full disabled:opacity-50 sm:w-auto"
      >
        {t("approve")}
      </button>
      {rejecting ? (
        <div className="space-y-3">
          <TextBox
            id="ld-reason"
            label={t("reasonLabel")}
            hint={t("reasonHint")}
            rows={3}
            maxLength={REASON_MAX}
            value={reason}
            onValueChange={setReason}
          />
          <button
            type="button"
            disabled={busy || !reason.trim()}
            onClick={() => decide({ action: "reject", reason })}
            className="btn-secondary disabled:opacity-50"
          >
            {t("sendReason")}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRejecting(true)}
          className="block min-h-11 text-sm text-fg-secondary underline"
        >
          {t("reject")}
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {t(`decide.${error}`)}
        </p>
      )}
    </section>
  );
}
