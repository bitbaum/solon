import { Link } from "@/i18n/navigation";
import { NEEDS, needHref } from "@/lib/places/needs";
import { guideCovers } from "@/lib/config/guides/start-business";
import type { PlacesTranslator } from "./translator";

/**
 * "What do you need done here?": the problems people bring, each opening a
 * case in Causius already set in this place, plus asking the law on this page
 * and organising with others. First on the page, because that is why most
 * people come.
 */
export default function PlaceNeeds({
  place,
  code,
  locale,
  hasChat,
  t,
}: {
  place: string;
  /** The place as Causius names it (`CH-ZH`), or null. */
  code: string | null;
  locale: string;
  /** Whether this page has the law chat to jump to. */
  hasChat: boolean;
  t: PlacesTranslator;
}) {
  return (
    <section
      aria-labelledby="place-needs"
      data-place-needs
      className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
    >
      <h2 id="place-needs" className="font-semibold text-fg-primary">
        {t("needs.title")}
      </h2>
      <p className="mt-1 text-sm text-fg-secondary">{t("needs.lead", { place })}</p>
      {guideCovers(code) && (
        <Link
          href={`/do/start-a-business?${new URLSearchParams({ in: code }).toString()}`}
          rel="nofollow"
          data-need="start-a-business"
          className="mt-4 flex min-h-11 flex-col justify-center rounded-control border border-strong px-4 py-2 text-sm"
        >
          <span className="font-semibold text-fg-primary">{t("needs.start")} →</span>
          <span className="text-fg-secondary">{t("needs.startHint")}</span>
        </Link>
      )}
      <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
        {NEEDS.map((need) => (
          <li key={need} className="min-w-0">
            <a
              href={needHref(need, locale, code)}
              rel="nofollow"
              data-need={need}
              className="flex min-h-11 items-center justify-between gap-3 rounded-control border border-default px-4 py-2 text-sm font-medium text-fg-primary hover:border-strong"
            >
              <span>{t(`needs.items.${need}`)}</span>
              <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-fg-tertiary">{t("needs.causius")}</p>
      <div className="mt-4 flex flex-col gap-x-6 gap-y-2 text-sm font-semibold sm:flex-row sm:flex-wrap">
        {hasChat && (
          <a href="#place-ask" className="text-fg-primary hover:underline">
            {t("needs.ask")} →
          </a>
        )}
        <a href="#place-people" className="text-fg-primary hover:underline">
          {t("needs.organise", { place })} →
        </a>
      </div>
    </section>
  );
}
