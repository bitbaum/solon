import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { brand } from "@/lib/brand/brand";
import { UNITS } from "@/lib/config/places/units";
import { cite } from "@/lib/i18n/config-catalog";
import { placeHref } from "@/lib/places/place-href";
import { localized } from "@/lib/places/place-view";
import { gapPlaceName } from "@/lib/statistics/gap-places";
import { officeFor, placeId, topicHref, type Office, type PlaceGap } from "@/lib/statistics/gaps";
import type { HeldSeries, PlaceCatalogue } from "@/lib/statistics/place-catalogue";
import { chartValue, metricPath } from "@/lib/statistics/present";
import GapProposal from "./gap-proposal";
import { formatDay, unitLabel, type StatisticsTranslator } from "./shared";

/** The latest figure as a reader reads it: whole in the thousands, else with the decimals it has, two at most. */
function figure(s: HeldSeries, locale: Locale, t: StatisticsTranslator): string {
  const value = chartValue(s.metric, s.value);
  const text = new Intl.NumberFormat(locale, {
    maximumFractionDigits: s.metric.unit === "count" || Math.abs(value) >= 1000 ? 0 : 2,
  }).format(value);
  return UNITS[s.metric.unit].percent ? `${text} ${unitLabel(s.metric, t)}` : text;
}

function SeriesRow({
  series: s,
  code,
  locale,
  t,
}: {
  series: HeldSeries;
  code: string;
  locale: Locale;
  t: StatisticsTranslator;
}) {
  const link = "inline-flex min-h-11 items-center font-medium text-fg-primary underline";
  return (
    <Disclosure
      title={
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span>{localized(s.metric.label, locale)}</span>
          <span className="whitespace-nowrap tabular-nums">
            {figure(s, locale, t)}{" "}
            <span className="text-xs font-normal text-fg-tertiary">{s.to}</span>
          </span>
        </span>
      }
      hint={t("place.rowHint", {
        publisher: cite(s.publisher, locale),
        years: s.from === s.to ? String(s.to) : `${s.from}–${s.to}`,
        date: formatDay(s.readOn, locale),
      })}
      wide
    >
      <div className="space-y-4 text-fg-secondary">
        <p>{localized(s.metric.statistic!.definition, locale)}</p>
        {s.provisional && <p>{t("place.provisional", { year: String(s.to) })}</p>}
        {s.partYear.length > 0 && (
          <div>
            <h4 className="font-medium text-fg-primary">{t("place.partYear")}</h4>
            <ul>
              {s.partYear.map((p) => (
                <li key={`${p.period} ${p.year}`} className="flex justify-between gap-x-4">
                  <a href={p.page} className="underline" rel="noopener">
                    {t(`place.period.${p.period}`, { year: String(p.year) })}
                  </a>
                  <span className="whitespace-nowrap tabular-nums">
                    {figure({ ...s, value: p.value }, locale, t)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-fg-tertiary">{t("place.partYearHint")}</p>
          </div>
        )}
        {s.note && (
          <>
            <div>
              <h4 className="font-medium text-fg-primary">{t("place.methodology")}</h4>
              <p>{localized(s.note.methodology, locale)}</p>
            </div>
            <div>
              <h4 className="font-medium text-fg-primary">{t("place.reliability")}</h4>
              <p>{localized(s.note.reliability, locale)}</p>
            </div>
            {s.note.others.length > 0 && (
              <div>
                <h4 className="font-medium text-fg-primary">{t("place.others")}</h4>
                <ul className="space-y-2">
                  {s.note.others.map((o) => (
                    <li key={o.publisher}>
                      <span className="font-medium text-fg-primary">
                        {cite(o.publisher, locale)}
                      </span>
                      {": "}
                      {localized(o.says, locale)}{" "}
                      <span className="text-xs text-fg-tertiary">
                        {o.evidence.map((e, i) => (
                          <span key={e.url}>
                            {i > 0 && " · "}
                            <a href={e.url} className="underline" rel="noopener">
                              {e.publisher}
                            </a>
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-xs text-fg-tertiary">
              {t("place.noteSources")}{" "}
              {s.note.evidence.map((e, i) => (
                <span key={e.url}>
                  {i > 0 && " · "}
                  <a href={e.url} className="underline" rel="noopener">
                    {e.publisher}
                  </a>
                </span>
              ))}
            </p>
          </>
        )}
        <p className="flex flex-wrap gap-x-5">
          <Link href={`${metricPath(s.metric.key)}?p=${encodeURIComponent(code)}`} className={link}>
            {t("place.openSeries")}
          </Link>
          <a href={s.page} className={link} rel="noopener">
            {t("place.openPublisher")}
          </a>
        </p>
      </div>
    </Disclosure>
  );
}

/** One measure the place does not publish in full: why it matters, how it stands, who has it, how it could be had, whom to ask. */
function GapCard({
  gap: { topic, line, published },
  offices,
  locale,
  t,
}: {
  gap: PlaceGap;
  offices: readonly Office[];
  locale: Locale;
  t: StatisticsTranslator;
}) {
  const part = "text-sm font-medium text-fg-primary";
  return (
    <li className="space-y-3 rounded-surface border border-default bg-surface-base p-5">
      <div>
        <h3 className="text-lg font-semibold text-fg-primary">{localized(topic.label, locale)}</h3>
        <p className="text-sm text-fg-tertiary">{t(`gaps.status.${line.status}`)}</p>
      </div>
      <p className="text-fg-secondary">{localized(topic.question, locale)}</p>
      <div className="text-sm text-fg-secondary">
        <p className={part}>{t("place.why")}</p>
        <ul className="list-disc space-y-1 pl-5">
          {topic.purposes.map((p, i) => (
            <li key={i}>{localized(p, locale)}</li>
          ))}
        </ul>
      </div>
      <div className="text-sm text-fg-secondary">
        <p className={part}>{t("place.now")}</p>
        <p>{localized(line.summary, locale)}</p>
        <p className="text-xs text-fg-tertiary">
          {line.evidence.map((e, i) => (
            <span key={e.url}>
              {i > 0 && " · "}
              <a href={e.url} className="underline" rel="noopener">
                {e.publisher}
              </a>
            </span>
          ))}
        </p>
      </div>
      {published.length > 0 && (
        <div className="text-sm text-fg-secondary">
          <p className={part}>{t("place.elsewhere")}</p>
          <ul className="list-disc space-y-1 pl-5">
            {published.map((c) => (
              <li key={`${placeId(c.place)} ${c.variant}`}>
                <a href={c.evidence[0]!.url} className="underline" rel="noopener">
                  {gapPlaceName(placeId(c.place), locale)}
                </a>
                {": "}
                {localized(c.summary, locale)}
              </li>
            ))}
          </ul>
        </div>
      )}
      <GapProposal line={line} office={officeFor(line, offices)} locale={locale} t={t} />
      <Link href={topicHref(topic.key)} className="btn-secondary min-h-11 self-start">
        {t("place.openGap")}
      </Link>
    </li>
  );
}

/**
 * Every series Solon holds for one place and every measure it is known to lack: who publishes
 * each, for which years, the day it was last read, how it is counted and what limits it. The same
 * page for every place; nothing here knows a country.
 */
export default function PlaceCatalogueView({
  name,
  code,
  catalogue,
  gaps,
  offices,
  locale,
  t,
}: {
  name: string;
  /** What the series' own pages call the place in their address. */
  code: string;
  catalogue: PlaceCatalogue | null;
  gaps: readonly PlaceGap[];
  offices: readonly Office[];
  locale: Locale;
  t: StatisticsTranslator;
}) {
  const themes = catalogue?.themes ?? [];
  const count = themes.reduce((n, theme) => n + theme.series.length, 0);
  return (
    <PageLayout
      title={t("place.title", { place: name })}
      kicker={t("kicker")}
      description={
        count > 0
          ? t("place.intro", { count, brand: brand.name })
          : t("place.introNone", { place: name, brand: brand.name })
      }
    >
      <div className="max-w-4xl space-y-10">
        <p className="flex flex-wrap gap-x-5 text-sm">
          <a href="#gaps" className="inline-flex min-h-11 items-center text-fg-primary underline">
            {t("place.toGaps", { count: gaps.length })}
          </a>
          {catalogue?.slugPath && (
            <Link
              href={placeHref(catalogue.slugPath)}
              className="inline-flex min-h-11 items-center text-fg-primary underline"
            >
              {t("place.back", { place: name })}
            </Link>
          )}
        </p>

        {themes.map(({ theme, series }) => (
          <section key={theme.key} aria-labelledby={`theme-${theme.key}`} className="space-y-3">
            <h2 id={`theme-${theme.key}`} className="text-xl font-semibold text-fg-primary">
              {localized(theme.label, locale)}
            </h2>
            <ul className="space-y-2">
              {series.map((s) => (
                <li key={s.metric.key}>
                  <SeriesRow series={s} code={code} locale={locale} t={t} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section id="gaps" aria-labelledby="gaps-title" className="scroll-mt-24 space-y-4">
          <div className="space-y-2">
            <h2 id="gaps-title" className="text-xl font-semibold text-fg-primary">
              {t("place.gapsTitle")}
            </h2>
            <p className="text-sm text-fg-secondary">
              {gaps.length > 0
                ? t("place.gapsIntro", { place: name })
                : t("place.gapsNone", { place: name, brand: brand.name })}
            </p>
          </div>
          {gaps.length > 0 && (
            <ul className="space-y-4">
              {gaps.map((gap) => (
                <GapCard
                  key={`${gap.topic.key} ${gap.line.variant}`}
                  gap={gap}
                  offices={offices}
                  locale={locale}
                  t={t}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </PageLayout>
  );
}
