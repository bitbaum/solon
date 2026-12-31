"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { addToProgramme } from "./programme-client";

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
  programme,
  askTitle = false,
}: {
  act: { id: string; lang: string };
  forAuthority: string;
  /** The draft's title, in the reader's language. */
  title: string;
  replaceable: readonly { id: string; title: string }[];
  signedIn: boolean;
  signInHref: string;
  /** A reform programme of the reader's the draft goes into once it is started. */
  programme?: string;
  /** For a law written from nothing: its title is asked, since no model gives one. */
  askTitle?: boolean;
}) {
  const t = useTranslations("Adopt.start");
  const tr = useTranslations("Reform.newLaw");
  const router = useRouter();
  const [replaces, setReplaces] = useState("");
  const [named, setNamed] = useState("");
  const draftTitle = askTitle ? named.trim().slice(0, 200) : title;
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
          title: draftTitle,
          changes: [],
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(t("failed", { reason: body.error ?? String(res.status) }));
        setBusy(false);
        return;
      }
      // The draft exists either way; a programme that could not take it says so on the draft's page.
      const added = programme ? await addToProgramme(programme, id) : null;
      router.push(
        `/law/adoptions/${id}${programme ? `?programme=${programme}${added?.ok ? "" : "&added=0"}` : ""}`,
      );
    } catch {
      setError(t("failed", { reason: "network" }));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {askTitle && (
        <div>
          <label htmlFor="law-title" className="block font-medium text-fg-primary">
            {tr("titleLabel")}
          </label>
          <input
            id="law-title"
            className="field mt-2"
            maxLength={200}
            value={named}
            onChange={(event) => setNamed(event.target.value)}
            placeholder={tr("titlePlaceholder")}
            autoComplete="off"
          />
        </div>
      )}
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
        disabled={busy || draftTitle.length === 0}
        className="btn-primary min-h-12 w-full disabled:opacity-50 sm:w-auto"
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
