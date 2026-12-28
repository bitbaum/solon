"use client";

import { useTranslations } from "next-intl";
import GovernmentFinder from "@/components/government/government-finder";
import { Link } from "@/i18n/navigation";
import { deviceStore } from "@/lib/device-store";
import type { ReactNode } from "react";
import type { StartPlace } from "@/lib/government/start";

const ELSEWHERE = "elsewhere";
/** Where the reader lives, kept in their browser only. */
const store = deviceStore("solon.start-place");

/** The city chosen, the first one until then, and null for somebody who lives elsewhere. */
function usePlace(places: readonly StartPlace[]): StartPlace | null {
  const chosen = store.useText();
  if (chosen === ELSEWHERE) return null;
  return places.find((p) => p.id === chosen) ?? places[0] ?? null;
}

/** Who helps where the reader lives; for somebody elsewhere, the choice of places. */
export function HelpLink({
  places,
  className,
  children,
}: {
  places: readonly StartPlace[];
  className: string;
  children: ReactNode;
}) {
  const place = usePlace(places);
  return (
    <Link href={place ? `${place.href}/help` : "/government"} className={className}>
      {children}
    </Link>
  );
}

/**
 * The first screen: say what you need, or press it. Where somebody lives is
 * one press, kept on their device; the box and the buttons follow it.
 */
export default function StartNeeds({ places }: { places: readonly StartPlace[] }) {
  const t = useTranslations("Start");
  const place = usePlace(places);
  const choice = "min-h-12 text-base aria-pressed:border-accent aria-pressed:font-bold";
  return (
    <div className="space-y-8" data-start={place?.id ?? ELSEWHERE}>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="start-live">
        <span id="start-live" className="mr-1 text-base text-fg-secondary">
          {t("live")}
        </span>
        {places.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === place?.id}
            className={p.id === place?.id ? `btn-primary ${choice}` : `btn-secondary ${choice}`}
            onClick={() => store.write(p.id)}
          >
            {p.name}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={!place}
          className={place ? `btn-secondary ${choice}` : `btn-primary ${choice}`}
          onClick={() => store.write(ELSEWHERE)}
        >
          {t("elsewhere")}
        </button>
      </div>
      {place ? (
        <>
          <GovernmentFinder key={place.id} about={place.href} examples={false} />
          <ul className="grid gap-3 sm:grid-cols-2" data-tiles>
            {place.tiles.map(({ key, href }) => (
              <li key={key} className="sm:last:odd:col-span-2">
                <Link href={href} className="btn-secondary min-h-14 w-full text-lg">
                  {t(`tiles.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={place.href}
            className="inline-flex min-h-12 items-center text-lg underline underline-offset-4"
          >
            {t("more")}
          </Link>
        </>
      ) : (
        <div className="space-y-5">
          <p className="text-lg text-fg-primary">{t("elsewhereText")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/places" className="btn-primary min-h-14 text-lg">
              {t("places")}
            </Link>
            <Link href="/law/ask" className="btn-secondary min-h-14 text-lg">
              {t("law")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
