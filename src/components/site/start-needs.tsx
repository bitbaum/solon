"use client";

import { useTranslations } from "next-intl";
import GovernmentFinder from "@/components/government/government-finder";
import { Link } from "@/i18n/navigation";
import { deviceStore } from "@/lib/device-store";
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

const CHOICE = "min-h-12 text-base aria-pressed:border-accent aria-pressed:font-bold";

/**
 * Say what you need. Where somebody lives is one press, kept on their device;
 * the box, the buttons and what works without an office follow it.
 */
export function StartAsk({ places }: { places: readonly StartPlace[] }) {
  const t = useTranslations("Start");
  const place = usePlace(places);
  return (
    <div className="space-y-6" data-start={place?.id ?? ELSEWHERE}>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="start-live">
        <span id="start-live" className="mr-1 text-base text-fg-primary">
          {t("live")}
        </span>
        {places.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === place?.id}
            className={`${p.id === place?.id ? "btn-primary" : "btn-secondary"} ${CHOICE}`}
            onClick={() => store.write(p.id)}
          >
            {p.name}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={!place}
          className={`${place ? "btn-secondary" : "btn-primary"} ${CHOICE}`}
          onClick={() => store.write(ELSEWHERE)}
        >
          {t("elsewhere")}
        </button>
      </div>
      {place ? (
        <GovernmentFinder key={place.id} about={place.href} examples={false} />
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

/** Or press it. Nothing for somebody whose place is not built yet. */
export function StartTiles({ places }: { places: readonly StartPlace[] }) {
  const t = useTranslations("Start");
  const place = usePlace(places);
  if (!place) return null;
  return (
    <div className="space-y-2" data-tiles>
      <ul className="grid gap-2">
        {place.tiles.map(({ key, href }) => (
          <li key={key}>
            <Link href={href} className="btn-secondary min-h-12 w-full text-base">
              {t(`tiles.${key}`)}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={place.href}
        className="inline-flex min-h-12 items-center text-lg text-fg-primary underline underline-offset-4"
      >
        {t("more")}
      </Link>
    </div>
  );
}

/** What people do among themselves; somebody from elsewhere sees what holds everywhere. */
export function StartWithout({ places }: { places: readonly StartPlace[] }) {
  const t = useTranslations("Start.without");
  const place = usePlace(places);
  const cards =
    place?.without ??
    (places[0]?.without ?? []).filter((c) => !["association", "help"].includes(c.key));
  return (
    <ul className="mt-12 grid gap-px overflow-hidden rounded-surface border border-default bg-surface-raised sm:grid-cols-2 lg:grid-cols-3">
      {cards.map(({ key, href }) => (
        <li key={key} className="grow">
          <Link
            href={href}
            className="group flex h-full min-h-40 flex-col gap-3 bg-surface-base p-6 hover:bg-surface-page sm:p-8"
          >
            <span className="headline text-2xl text-fg-primary">{t(`${key}.title`)}</span>
            <span className="text-base text-fg-secondary">{t(`${key}.body`)}</span>
            <span
              aria-hidden="true"
              className="mt-auto pt-2 text-xl transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
