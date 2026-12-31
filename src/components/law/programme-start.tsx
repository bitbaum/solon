"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { PROGRAMME_LIMITS } from "@/lib/law/programme/hash";
import { useDraft } from "./draft-store";

/** The title a programme is listed under: its aim, cut at a word where it is long. */
function titleOf(aim: string): string {
  const clean = aim.replace(/\s+/g, " ").trim();
  if (clean.length <= 90) return clean;
  const cut = clean.slice(0, 90);
  const at = cut.lastIndexOf(" ");
  return `${at > 40 ? cut.slice(0, at) : cut} …`;
}

/**
 * Starts a reform programme: one sentence that says the aim, one action. The
 * sentence is kept in this tab, so signing in on the way loses nothing.
 */
export default function ProgrammeStart({
  authority,
  signedIn,
  signInHref,
}: {
  authority: string;
  signedIn: boolean;
  signInHref: string;
}) {
  const t = useTranslations("Reform.start");
  const router = useRouter();
  const [aim, setAim, clearAim] = useDraft<string>(`reform:aim:${authority}`, "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = aim.trim().length > 0;

  async function start() {
    setBusy(true);
    setError(null);
    const id = crypto.randomUUID();
    try {
      const res = await fetch("/api/v1/law/programmes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, authority, title: titleOf(aim), aim: aim.trim() }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(t("failed", { reason: body.error ?? String(res.status) }));
        setBusy(false);
        return;
      }
      clearAim();
      router.push(`/law/programmes/${id}`);
    } catch {
      setError(t("failed", { reason: "network" }));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="aim" className="block font-medium text-fg-primary">
          {t("aimLabel")}
        </label>
        <textarea
          id="aim"
          rows={3}
          maxLength={PROGRAMME_LIMITS.aim}
          value={aim}
          onChange={(event) => setAim(() => event.target.value)}
          placeholder={t("aimPlaceholder")}
          className="field mt-2 py-3 text-lg leading-snug"
        />
      </div>
      {signedIn ? (
        <button
          type="button"
          onClick={() => void start()}
          disabled={busy || !ready}
          className="btn-primary min-h-12 w-full disabled:opacity-50 sm:w-auto"
        >
          {busy ? t("starting") : t("begin")}
        </button>
      ) : (
        <a href={signInHref} rel="nofollow" className="btn-primary min-h-12 w-full sm:w-auto">
          {t("signIn")}
        </a>
      )}
      <p className="text-sm text-fg-tertiary">{t("public")}</p>
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </div>
  );
}
