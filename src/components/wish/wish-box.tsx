"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Composer } from "@bitbaum/chatkit/react";
import { useChatLabels } from "@/components/chat/use-chat-labels";
import PlacePicker, { type PickedPlace } from "@/components/places/place-picker";
import { getPathname } from "@/i18n/navigation";
import { WISH_MAX } from "@/lib/law/wish/limits";
import { readPlaces, toggleMyPlace, useMyPlacesText } from "@/lib/places/my-places";

/**
 * "What do you want to change?", asked the same way on every page: one box, and the place it is
 * about inside it. The place is where the reader lives, once they have said so. The words travel
 * after the `#`, so the address can be shared and the server's log never holds them.
 */
export default function WishBox({
  place,
  wish = "",
  title,
  placeAsked = false,
}: {
  /** The page's own place; without it, where the reader lives. */
  place?: PickedPlace;
  wish?: string;
  /** The question above the box, where the page's own heading does not ask it. */
  title?: string;
  /** The page has its own "Where you live": here the place is asked for only once it is needed. */
  placeAsked?: boolean;
}) {
  const t = useTranslations("Wish");
  const locale = useLocale();
  const labels = useChatLabels();
  const mine = useMyPlacesText();
  const home = useMemo(() => readPlaces(mine).find((p) => p.kind === "live"), [mine]);
  const [picking, setPicking] = useState(false);
  /** Said before a place was known: goes on as soon as one is picked. */
  const [waiting, setWaiting] = useState<string | null>(null);
  const about = place ?? home;

  const go = (path: string, words: string) => {
    const hash = words ? `#${encodeURIComponent(words)}` : "";
    const page = getPathname({ href: "/change", locale });
    // On the same place's page only the words change, and its answer follows them.
    if (place?.path === path && window.location.pathname === page && words)
      window.location.hash = hash;
    // A whole load on purpose: the router changes the hash without the event the answer listens for.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    else window.location.assign(`${page}?${new URLSearchParams({ in: path })}${hash}`);
  };
  const pick = (picked: PickedPlace) => {
    if (!home) toggleMyPlace({ ...picked, kind: "live" });
    setPicking(false);
    if (place || waiting) go(picked.path, waiting ?? wish);
    else if (home) go(picked.path, "");
  };
  const asking = picking || waiting !== null || (!about && mine !== null && !placeAsked);

  return (
    <div className="space-y-3">
      {title && <h2 className="headline text-2xl text-fg-primary">{title}</h2>}
      <Composer
        ariaLabel={t("label")}
        placeholder={t("example")}
        defaultValue={wish}
        voice={{ transcribeUrl: "/api/transcribe" }}
        labels={labels.composer}
        onSend={(text) => {
          const words = text.trim().slice(0, WISH_MAX);
          if (words.length < 3) return false;
          if (!about) {
            setWaiting(words);
            return false;
          }
          go(about.path, words);
          return false;
        }}
        header={
          about && (
            <button
              type="button"
              onClick={() => setPicking((v) => !v)}
              aria-expanded={picking}
              className="min-h-11 px-1 text-left text-sm font-medium text-fg-primary underline underline-offset-4"
            >
              {t("in", { place: about.name })}
            </button>
          )
        }
      />
      {asking && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-fg-primary">{t("place.label")}</p>
          <PlacePicker onPick={pick} autoFocus={picking || waiting !== null} />
        </div>
      )}
      <p className="text-xs text-fg-tertiary">{t("privacy")}</p>
    </div>
  );
}
