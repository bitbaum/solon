"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  readPlaces,
  toggleMyPlace,
  useMyPlacesText,
  type MyPlaceKind,
} from "@/lib/places/my-places";

/** "I live here" and "Follow", on a place's page: kept in this browser only (my-places.ts). */
export default function MyPlaceButton({ path, name }: { path: string; name: string }) {
  const t = useTranslations("MyPlaces");
  const text = useMyPlacesText();
  const mine = useMemo(() => readPlaces(text).find((p) => p.path === path), [text, path]);
  const button = (kind: MyPlaceKind) => (
    <button
      type="button"
      aria-pressed={mine?.kind === kind}
      onClick={() => toggleMyPlace({ path, name, kind })}
      className="btn-secondary min-h-11"
    >
      {mine?.kind === kind ? `✓ ${t(`on.${kind}`)}` : t(`mark.${kind}`)}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center gap-3" data-my-place>
      {button("live")}
      {button("follow")}
      {mine && (
        <Link href="/my-places" className="text-sm text-fg-primary underline">
          {t("open")}
        </Link>
      )}
    </div>
  );
}
