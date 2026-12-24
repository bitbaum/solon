import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import type { Metric } from "@/lib/config/places/schema";
import { HOLD_AT, FLAG_AT } from "@bitbaum/datakit";
import type { PlantedKind } from "@bitbaum/datakit";
import { chartValue, metricPath } from "@/lib/statistics/present";
import type { QualityEntry, QualityLog } from "@/lib/statistics/quality-log";
import type { StatisticsTranslator } from "./shared";

interface QualityViewProps {
  log: QualityLog;
  locale: Locale;
  t: StatisticsTranslator;
}

const CHECKS = ["band", "zero", "sign", "spike", "newest", "sum", "second"] as const;

/** /statistics/quality: how the figures are checked, and what the checks say today. */
export default function QualityView({ log, locale, t }: QualityViewProps) {
  const n = (v: number) => v.toLocaleString(locale);
  const label = (m: Metric | undefined, fallback = "") =>
    m ? ((m.label as Record<string, string>)[locale] ?? m.label.en) : fallback;
  const shown = (m: Metric, v: number) =>
    `${chartValue(m, v).toLocaleString(locale, { maximumFractionDigits: 2 })}${m.unit === "ratio" ? " %" : ""}`;
  const share = (a: number, b: number) =>
    b === 0
      ? "–"
      : `${((a / b) * 100).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} %`;
  // The tables and pairs compared are all shares of GDP (config/statistics/quality.ts).
  const pct2 = (v: number) =>
    `${(v * 100).toLocaleString(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 })} %`;
  const pctOf = (v: number) => `${Math.round(v * 100)} %`;

  const entries = (list: readonly QualityEntry[], empty: string) =>
    list.length === 0 ? (
      <p className="mb-0 text-fg-secondary">{empty}</p>
    ) : (
      <ul className="m-0 list-none space-y-3 p-0">
        {list.map((e) => (
          <li
            key={`${e.metric.key} ${e.code} ${e.year}`}
            className="border-t border-subtle pt-3 text-sm"
          >
            <p className="mb-1 text-fg-primary">
              <Link href={`${metricPath(e.metric.key)}?p=${e.code}`} className="hover:underline">
                {label(e.metric)}
              </Link>
              {" · "}
              {e.place}, {e.year}
            </p>
            <p className="mb-0 text-fg-secondary">
              {t("checks.entry.published", { value: shown(e.metric, e.value) })}{" "}
              {t(
                `checks.kind.${e.kind as "implausible" | "likely_error" | "doubted" | "non_finite"}`,
              )}
              {e.likelihood !== null
                ? ` ${t("checks.entry.likelihood", { likelihood: e.likelihood })}`
                : ""}{" "}
              {e.page ? (
                <a href={e.page} className="text-fg-primary underline" rel="noreferrer">
                  {t("checks.entry.source", { publisher: e.publisher })}
                </a>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    );

  const section = "space-y-3 rounded-surface border border-default bg-surface-base p-5 sm:p-6";
  const h2 = "font-semibold text-fg-primary";
  const planted = Object.entries(log.benchmark.planted) as [
    PlantedKind,
    { planted: number; held: number; marked: number },
  ][];

  return (
    <PageLayout title={t("checks.title")} kicker={t("index.title")} description={t("checks.intro")}>
      <div className="min-w-0 max-w-3xl space-y-8">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ["figures", log.figures],
              ["series", log.series],
              ["held", log.held.length],
              ["marked", log.marked.length],
            ] as const
          ).map(([key, value]) => (
            <div key={key}>
              <dt className="text-sm text-fg-secondary">{t(`checks.count.${key}`)}</dt>
              <dd className="m-0 text-lg text-fg-primary tabular-nums">{n(value)}</dd>
            </div>
          ))}
        </dl>
        <p className="mb-0 text-sm text-fg-tertiary">
          {t("checks.workedOut", { on: log.on, metrics: log.metrics })}
        </p>

        <section className={section} aria-labelledby="q-how">
          <h2 id="q-how" className={h2}>
            {t("checks.how.title")}
          </h2>
          <p className="text-fg-secondary">
            {t("checks.how.intro", { hold: pctOf(HOLD_AT), mark: pctOf(FLAG_AT) })}
          </p>
          <ol className="m-0 list-decimal space-y-2 pl-5 text-sm text-fg-secondary">
            {CHECKS.map((c) => (
              <li key={c}>
                <span className="text-fg-primary">{t(`checks.how.${c}.name`)}</span>{" "}
                {t(`checks.how.${c}.text`)}
              </li>
            ))}
          </ol>
          <p className="mb-0 text-sm text-fg-tertiary">{t("checks.how.limits")}</p>
        </section>

        <section className={section} aria-labelledby="q-held">
          <h2 id="q-held" className={h2}>
            {t("checks.held.title", { count: log.held.length })}
          </h2>
          <p className="text-sm text-fg-secondary">{t("checks.held.intro")}</p>
          {entries(log.held, t("checks.held.none"))}
        </section>

        <section className={section} aria-labelledby="q-marked">
          <h2 id="q-marked" className={h2}>
            {t("checks.marked.title", { count: log.marked.length })}
          </h2>
          <p className="text-sm text-fg-secondary">{t("checks.marked.intro")}</p>
          {entries(log.marked, t("checks.marked.none"))}
        </section>

        <section className={section} aria-labelledby="q-sum">
          <h2 id="q-sum" className={h2}>
            {t("checks.sum.title")}
          </h2>
          <p className="text-sm text-fg-secondary">{t("checks.sum.intro")}</p>
          <ul className="m-0 list-none space-y-2 p-0 text-sm">
            {log.identities.map((row) => (
              <li key={row.identity.key} className="border-t border-subtle pt-2">
                <span className="text-fg-primary">{t(`checks.sum.${row.identity.key}`)}</span>{" "}
                <span className="text-fg-secondary">
                  {t("checks.sum.result", {
                    compared: n(row.compared),
                    places: row.places,
                    gaps: row.gaps.length,
                  })}
                </span>
                {row.gaps.slice(0, 20).map((g) => (
                  <span key={`${g.place}${g.year}`} className="block text-fg-secondary">
                    {t("checks.sum.gap", {
                      place: g.place,
                      year: String(g.year),
                      total: pct2(g.total),
                      sum: pct2(g.sum),
                    })}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </section>

        <section className={section} aria-labelledby="q-pairs">
          <h2 id="q-pairs" className={h2}>
            {t("checks.pairs.title")}
          </h2>
          <p className="text-sm text-fg-secondary">{t("checks.pairs.intro")}</p>
          <ul className="m-0 list-none space-y-2 p-0 text-sm">
            {log.pairs.map((row) => (
              <li key={row.pair.key} className="border-t border-subtle pt-2">
                <span className="text-fg-primary">{t(`checks.pairs.${row.pair.key}`)}</span>{" "}
                <span className="text-fg-secondary">
                  {t("checks.pairs.result", {
                    compared: n(row.compared),
                    places: row.places,
                    agreed: n(row.agreed),
                    within: pctOf(row.pair.relative),
                  })}{" "}
                  {t(row.pair.independent ? "checks.pairs.independent" : "checks.pairs.related")}
                </span>
                {row.disagreements.slice(0, 20).map((d) => (
                  <span key={`${d.place}${d.year}`} className="block text-fg-secondary">
                    {t("checks.pairs.gap", {
                      place: d.place,
                      year: String(d.year),
                      a: pct2(d.a),
                      b: pct2(d.b),
                    })}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </section>

        <section className={section} aria-labelledby="q-known">
          <h2 id="q-known" className={h2}>
            {t("checks.known.title")}
          </h2>
          <p className="text-sm text-fg-secondary">{t("checks.known.intro")}</p>
          <ul className="m-0 list-none space-y-2 p-0 text-sm">
            {log.known.map((k) => (
              <li key={`${k.metric}${k.place}`} className="border-t border-subtle pt-2">
                <span className="text-fg-primary">
                  {label(k.metricLabel, k.metric)} · {k.placeName},{" "}
                  {k.years[0] === k.years[1] ? k.years[0] : `${k.years[0]}–${k.years[1]}`}
                </span>{" "}
                <span className="text-fg-secondary">
                  {t("checks.known.row", { published: k.published, found: k.found })}{" "}
                  {t(k.by === "reader" ? "checks.known.byReader" : "checks.known.byCheck")}{" "}
                  {t(k.caught ? "checks.known.caught" : "checks.known.notCaught")}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={section} aria-labelledby="q-score">
          <h2 id="q-score" className={h2}>
            {t("checks.score.title")}
          </h2>
          <p className="text-sm text-fg-secondary">{t("checks.score.intro")}</p>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-fg-tertiary">
                  <th className="py-1 pr-3 font-normal">{t("checks.score.mistake")}</th>
                  <th className="py-1 pr-3 text-right font-normal">{t("checks.score.planted")}</th>
                  <th className="py-1 pr-3 text-right font-normal">{t("checks.score.held")}</th>
                  <th className="py-1 text-right font-normal">{t("checks.score.caught")}</th>
                </tr>
              </thead>
              <tbody>
                {planted.map(([kind, s]) => (
                  <tr key={kind} className="border-t border-subtle">
                    <th scope="row" className="py-1.5 pr-3 text-left font-normal text-fg-primary">
                      {t(`checks.score.kinds.${kind}`)}
                    </th>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{n(s.planted)}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">
                      {share(s.held, s.planted)}
                    </td>
                    <td className="py-1.5 text-right tabular-nums">{share(s.marked, s.planted)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mb-0 text-sm text-fg-secondary">
            {t("checks.score.clean", {
              figures: n(log.benchmark.clean.figures),
              held: log.benchmark.clean.held,
              marked: log.benchmark.clean.marked,
            })}
          </p>
          <p className="mb-0 text-sm text-fg-tertiary">{t("checks.score.weak")}</p>
        </section>

        <p className="text-sm text-fg-secondary">{t("checks.report")}</p>
        <p className="text-sm">
          <Link href="/statistics" className="text-fg-primary hover:underline">
            ← {t("index.title")}
          </Link>
        </p>
      </div>
    </PageLayout>
  );
}
