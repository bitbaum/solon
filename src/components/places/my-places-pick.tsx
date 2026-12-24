"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { readPlaces, useMyPlacesText } from "@/lib/places/my-places";

/** The places a person already marked, one tap each, above the search for another. */
export default function MyPlacesPick() {
  const t = useTranslations("MyPlaces");
  const text = useMyPlacesText();
  const places = useMemo(() => readPlaces(text), [text]);
  if (places.length === 0) return null;
  return (
    <ul className="space-y-2" aria-label={t("title")}>
      {places.map((p) => (
        <li key={p.path}>
          <Link
            href={{ pathname: "/change", query: { in: p.path } }}
            className="flex min-h-11 items-center justify-between gap-4 rounded-surface border border-default bg-surface-base px-5 py-3 hover:bg-surface-raised"
          >
            <span className="font-medium text-fg-primary">{p.name}</span>
            <span className="text-sm text-fg-tertiary">{t(`on.${p.kind}`)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
