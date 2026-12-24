"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { setVoice } from "@/app/[locale]/profiles/actions";
import { Link } from "@/i18n/navigation";
import { Outcome } from "./profile-form";

interface Name {
  id: string;
  name: string;
}

/**
 * On a proposal the reader filed or supports: put one of their names to it, or
 * take it off. Without this nothing carries a name, so the quiet way is the
 * one that needs no press.
 */
export default function VoiceForm({
  proposal,
  names,
  used,
  shown,
}: {
  proposal: string;
  names: readonly Name[];
  /** The profile already used here, the only one that can be; "gone" when it was deleted. */
  used: Name | "gone" | null;
  shown: boolean;
}) {
  const t = useTranslations("Profiles.voice");
  const [state, act, busy] = useActionState(setVoice, {});
  const box = "space-y-3 rounded-surface border border-default bg-surface-base p-5";

  if (used === "gone") return <p className={`${box} text-sm text-fg-secondary`}>{t("gone")}</p>;
  if (names.length === 0)
    return (
      <div className={box}>
        <p className="text-sm text-fg-secondary">{t("none")}</p>
        <Link href="/profiles" className="inline-block text-sm text-fg-primary underline">
          {t("make")}
        </Link>
      </div>
    );
  return (
    <form action={act} className={box}>
      <input type="hidden" name="proposal" value={proposal} />
      <p className="text-sm text-fg-secondary">
        {used ? (shown ? t("as", { name: used.name }) : t("only", { name: used.name })) : t("none")}
      </p>
      {used ? (
        <input type="hidden" name="profile" value={used.id} />
      ) : (
        <label className="block text-sm font-medium text-fg-primary">
          {t("choose")}
          <select name="profile" required defaultValue="" className="field mt-2">
            <option value="" disabled>
              {t("pick")}
            </option>
            {names.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <Outcome state={state} />
      <button
        type="submit"
        name={used && shown ? "off" : undefined}
        value={used && shown ? "1" : undefined}
        disabled={busy}
        className="btn-secondary min-h-11 w-full sm:w-auto"
      >
        {used && shown ? t("off") : t("show")}
      </button>
    </form>
  );
}
