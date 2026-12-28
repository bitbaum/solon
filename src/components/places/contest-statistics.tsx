import { Link } from "@/i18n/navigation";
import type { ContestSideView } from "@/lib/places/contest-view";
import type { PlacesTranslator } from "./translator";

/**
 * Each side's statistics, a link apiece: the list of every series held for that side's own
 * place, with who publishes each, how it is counted and what is missing. The two lists are never
 * merged into one figure; a side with nothing held says so.
 */
export default function ContestStatistics({
  sides,
  t,
}: {
  sides: readonly { side: ContestSideView; href: string | null }[];
  t: PlacesTranslator;
}) {
  return (
    <section aria-labelledby="contest-statistics" className="space-y-3">
      <div>
        <h2 id="contest-statistics" className="font-semibold text-fg-primary">
          {t("contested.statistics.title")}
        </h2>
        <p className="text-sm text-fg-secondary">{t("contested.statistics.intro")}</p>
      </div>
      <ul className="space-y-1">
        {sides.map(({ side, href }) => (
          <li key={side.key}>
            {href ? (
              <Link
                href={href}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-fg-primary hover:underline"
              >
                {t("contested.statistics.open", { side: side.name })} →
              </Link>
            ) : (
              <p className="text-sm text-fg-secondary">
                {t("contested.statistics.none", { side: side.name })}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
