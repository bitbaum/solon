"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import PlacePicker, { type PickedPlace } from "@/components/places/place-picker";

interface Target {
  authority: string;
  name: string;
  picked: string;
  exact: boolean;
}

/**
 * The place a draft is for: the atlas's own picker, then the authority whose
 * law applies there. A place that makes no law of its own is answered with the
 * nearest authority around it, said in words before anything goes on.
 */
export default function AdoptPick({
  actId,
  modelAuthority,
}: {
  actId: string;
  modelAuthority: string;
}) {
  const t = useTranslations("Adopt.pick");
  const locale = useLocale();
  const router = useRouter();
  const [state, setState] = useState<
    { kind: "idle" | "finding" | "none" | "failed" } | { kind: "same" | "nearest"; target: Target }
  >({ kind: "idle" });
  const go = (authority: string) => router.push(`/law/${actId}/adopt?for=${authority}`);

  const pick = async (place: PickedPlace) => {
    setState({ kind: "finding" });
    try {
      const answer = await fetch(
        `/api/v1/law/adoptions/target?${new URLSearchParams({ path: place.path, locale })}`,
      );
      if (answer.status === 404) return setState({ kind: "none" });
      if (!answer.ok) return setState({ kind: "failed" });
      const target = (await answer.json()) as Target;
      if (target.authority === modelAuthority) return setState({ kind: "same", target });
      if (!target.exact) return setState({ kind: "nearest", target });
      go(target.authority);
    } catch {
      setState({ kind: "failed" });
    }
  };

  return (
    <div className="space-y-4">
      <PlacePicker onPick={(place) => void pick(place)} label={t("label")} autoFocus />
      <div role="status" className="space-y-4">
        {state.kind === "finding" && <p className="text-fg-secondary">{t("finding")}</p>}
        {state.kind === "none" && <p className="text-fg-primary">{t("none")}</p>}
        {state.kind === "failed" && <p className="text-fg-primary">{t("failed")}</p>}
        {state.kind === "same" && (
          <p className="text-fg-primary">{t("same", { place: state.target.name })}</p>
        )}
        {state.kind === "nearest" && (
          <>
            <p className="text-fg-primary">
              {t("nearest", { picked: state.target.picked, place: state.target.name })}
            </p>
            <button
              type="button"
              onClick={() => go(state.target.authority)}
              className="btn-primary min-h-12 w-full sm:w-auto"
            >
              {t("continue", { place: state.target.name })}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
