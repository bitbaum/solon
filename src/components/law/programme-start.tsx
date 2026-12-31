"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { PROGRAMME_LIMITS } from "@/lib/law/programme/hash";
import { draftKeys, useDraft } from "./draft-store";
import ReformSuggest from "./reform-suggest";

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
 * sentence is kept in this tab, so signing in on the way loses nothing. Under
 * it, drafts can be suggested from the sentence before anything is started.
 */
export default function ProgrammeStart({
  authority,
  place,
  signedIn,
  signInHref,
}: {
  authority: string;
  /** The place, in the reader's language. */
  place: string;
  signedIn: boolean;
  signInHref: string;
}) {
  const t = useTranslations("Reform.start");
  const router = useRouter();
  const [aim, setAim, clearAim] = useDraft<string>(draftKeys.aim(authority), "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = aim.trim().length > 0;

  /** Files the programme; its id, or null when it could not be filed (the reason is then shown). */
  async function start(): Promise<string | null> {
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
        return null;
      }
      clearAim();
      return id;
    } catch {
      setError(t("failed", { reason: "network" }));
      setBusy(false);
      return null;
    }
  }

  async function begin() {
    const id = await start();
    if (id) router.push(`/law/programmes/${id}`);
  }

  return (
    <div className="space-y-12">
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
            onClick={() => void begin()}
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
      <ReformSuggest
        authority={authority}
        place={place}
        aim={aim}
        signedIn={signedIn}
        signInHref={signInHref}
        start={start}
      />
    </div>
  );
}
