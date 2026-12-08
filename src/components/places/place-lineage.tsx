import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { PEACEFUL, type Lineage } from "@/lib/config/world/lineage";

/**
 * "And before that?" on a place's page: who governed this land, newest first,
 * each period with how it ended and where that was read. Changes that took no
 * war are marked as such; a war or an occupation is said plainly. Nothing
 * here judges a change; it says how it happened.
 */
export default async function PlaceLineage({
  lineage,
  locale,
}: {
  lineage: Lineage | undefined;
  locale: Locale;
}) {
  if (!lineage || lineage.periods.length < 2) return null;
  const t = await getTranslations({ locale, namespace: "Lineage" });
  const periods = [...lineage.periods].reverse();
  const peaceful = lineage.periods.filter((p) => p.ended && PEACEFUL.has(p.ended)).length;
  const changes = lineage.periods.filter((p) => p.ended).length;
  return (
    <section aria-labelledby="lineage" className="space-y-4">
      <h2 id="lineage" className="headline text-2xl text-fg-primary">
        {t("title")}
      </h2>
      <p className="text-sm text-fg-secondary">
        {t("intro", { name: lineage.name, changes, peaceful })}
      </p>
      <ol className="space-y-5 border-l border-default pl-5">
        {periods.map((p) => (
          <li key={`${p.from}-${p.authority}`} className="space-y-1">
            <p className="text-xs font-semibold tracking-label text-fg-tertiary">
              {p.to
                ? t("span", { from: p.from.slice(0, 4), to: p.to.slice(0, 4) })
                : t("since", { from: p.from.slice(0, 4) })}
            </p>
            <p className="text-base font-semibold text-fg-primary">{p.authority}</p>
            {p.ended && (
              <p className="text-sm text-fg-secondary">
                <span
                  className={
                    PEACEFUL.has(p.ended)
                      ? "mr-2 inline-flex rounded-pill border border-default px-2 text-xs text-fg-primary"
                      : "mr-2 inline-flex rounded-pill bg-status-negative-subtle px-2 text-xs text-fg-primary"
                  }
                >
                  {t(`how.${p.ended}`)}
                </span>{" "}
                {p.endedBy}
              </p>
            )}
            <a
              href={p.source.url}
              className="text-sm text-fg-tertiary underline underline-offset-4"
              rel="noreferrer"
            >
              {p.source.title}
            </a>
          </li>
        ))}
      </ol>
      <Link href="/places/births" className="inline-block text-sm text-fg-secondary underline">
        {t("births")}
      </Link>
    </section>
  );
}
