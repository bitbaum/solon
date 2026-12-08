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
      <LineageBand lineage={lineage} label={t("band")} />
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

/** The window the band draws: the twentieth century onwards, where nearly every change on the register falls. */
const BAND_FROM = 1900;

/**
 * The same history as a strip through time (design §5 B, until historical
 * outlines are licensed): from 1900 to today, each period as wide as it
 * lasted, each change marked where it happened, in the accent when it took no
 * war and in the negative colour when it did. Text beside it carries the same
 * facts, so the strip is decoration for a screen reader.
 */
function LineageBand({ lineage, label }: { lineage: Lineage; label: string }) {
  const now = new Date().getUTCFullYear() + 1;
  const span = now - BAND_FROM;
  const segments = lineage.periods
    .map((p) => ({
      p,
      start: Math.max(Number(p.from.slice(0, 4)), BAND_FROM),
      end: p.to ? Number(p.to.slice(0, 4)) + 1 : now,
    }))
    .filter((s) => s.end > BAND_FROM);
  if (segments.length < 2) return null;
  const ticks = [1900, 1925, 1950, 1975, 2000, 2025].filter((y) => y < now);
  return (
    <figure className="space-y-1" aria-label={label}>
      <div
        className="flex h-12 w-full overflow-hidden rounded-control border border-default"
        aria-hidden
      >
        {segments.map(({ p, start, end }, i) => (
          <div
            key={`${p.from}-${p.authority}`}
            title={`${start}–${p.to ? p.to.slice(0, 4) : ""} ${p.authority}`}
            className={`relative flex min-w-0 items-center px-1 text-xs text-fg-secondary ${
              i % 2 ? "bg-surface-raised" : "bg-surface-base"
            }`}
            style={{ width: `${((end - start) / span) * 100}%` }}
          >
            <span className="truncate">{p.authority}</span>
            {p.ended && (
              <span
                className={`absolute inset-y-0 right-0 w-1 ${
                  PEACEFUL.has(p.ended) ? "bg-accent" : "bg-status-negative"
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <div className="relative h-4 text-xs text-fg-tertiary" aria-hidden>
        {ticks.map((y) => (
          <span
            key={y}
            className="absolute -translate-x-1/2 font-mono first:translate-x-0"
            style={{ left: `${((y - BAND_FROM) / span) * 100}%` }}
          >
            {y}
          </span>
        ))}
      </div>
    </figure>
  );
}
