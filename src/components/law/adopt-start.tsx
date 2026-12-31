"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

/**
 * Starts a draft from a model: revision 1, the model's text with no change
 * yet. One action; where the place holds acts of the same kind, one quiet
 * choice of which the draft would take the place of.
 */
export default function AdoptStart({
  act,
  forAuthority,
  title,
  replaceable,
  signedIn,
  signInHref,
}: {
  act: { id: string; lang: string };
  forAuthority: string;
  /** The draft's title, in the reader's language. */
  title: string;
  replaceable: readonly { id: string; title: string }[];
  signedIn: boolean;
  signInHref: string;
}) {
  const t = useTranslations("Adopt.start");
  const router = useRouter();
  const [replaces, setReplaces] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!signedIn) {
    return (
      <a href={signInHref} rel="nofollow" className="btn-primary min-h-12 w-full sm:w-auto">
        {t("signIn")}
      </a>
    );
  }

  async function start() {
    setBusy(true);
    setError(null);
    const id = crypto.randomUUID();
    try {
      const res = await fetch("/api/v1/law/adoptions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id,
          act: act.id,
          lang: act.lang,
          for: forAuthority,
          ...(replaces ? { replaces } : {}),
          title,
          changes: [],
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
    <div className="space-y-5">
      {replaceable.length > 0 && (
        <div>
          <label htmlFor="replaces" className="block text-sm font-medium text-fg-primary">
            {t("replaces")}
          </label>
          <select
            id="replaces"
            className="field mt-2"
            value={replaces}
            onChange={(event) => setReplaces(event.target.value)}
          >
            <option value="">{t("replacesNone")}</option>
            {replaceable.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
        </div>
      )}
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        className="btn-primary min-h-12 w-full sm:w-auto"
      >
        {busy ? t("beginning") : t("begin")}
      </button>
      <p className="text-sm text-fg-tertiary">{t("public")}</p>
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </div>
  );
}
