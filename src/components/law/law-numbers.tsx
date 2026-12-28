import { BarChart, StatTiles } from "@bitbaum/chartkit/react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import ScatterPlot from "@/components/statistics/scatter-plot";
import PageLayout from "@/components/ui/page-layout";
import { brand } from "@/lib/brand/brand";
import { authorityName, readerAuthorityNames } from "@/lib/law/authority-names";
import {
  GROWTH_YEARS,
  linkBetween,
  pagesOf,
  readingHours,
  type ComparedPlace,
} from "@/lib/law/numbers";

interface LawNumbersProps {
  /** Every measured place, in the order of the config. */
  places: ComparedPlace[];
  chosen: ComparedPlace | null;
  locale: Locale;
  action: string;
}

const cardClass = "space-y-4 rounded-surface border border-default bg-surface-base p-5 sm:p-6";
const placeHref = (key: string) => `/law/numbers?place=${key}`;

/** One place's law in numbers, then the places of its kind beside it, then what the comparison says. */
export default async function LawNumbers({ places, chosen, locale, action }: LawNumbersProps) {
  const t = await getTranslations({ locale, namespace: "LawNumbers" });
  const law = await getTranslations({ locale, namespace: "Law" });
  const names = await readerAuthorityNames();
  if (!chosen)
    return (
      <PageLayout title={t("title")} kicker={law("index.kicker")}>
        <p className="text-fg-secondary">{t("empty")}</p>
      </PageLayout>
    );
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const one = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const name = authorityName(names, chosen.authority);
  const pages = (characters: number) => whole.format(pagesOf(characters));

  const commune = chosen.level === "commune";
  const beside = places
    .filter((p) => (p.level === "commune") === commune)
    .sort((a, b) => b.characters - a.characters);
  // Only the cantons answer the question: they share one country, one currency and one federal law.
  const cantons = places.filter((p) => p.level === "region");
  const point = (p: ComparedPlace, x: number, y: number) => ({
    code: p.authority,
    name: authorityName(names, p.authority),
    x,
    y,
    year: p.population!.year,
  });
  const bySize = cantons
    .filter((p) => p.population)
    .map((p) => point(p, p.population!.value, pagesOf(p.characters)));
  const byGrowth = cantons
    .filter((p) => p.population && p.growth !== null)
    .map((p) => point(p, pagesOf(p.characters), p.growth!));
  const questions = [
    { key: "size", points: bySize, fx: compact, fy: whole },
    { key: "growth", points: byGrowth, fx: whole, fy: percent },
  ] as const;

  const tiles = [
    { label: t("tiles.acts"), value: whole.format(chosen.acts) },
    { label: t("tiles.pages"), value: pages(chosen.characters) },
    { label: t("tiles.hours"), value: whole.format(readingHours(chosen.characters)) },
    { label: t("tiles.median"), value: pages(chosen.medianCharacters) },
  ];
  return (
    <PageLayout title={t("title")} kicker={law("index.kicker")}>
      <div className="max-w-3xl space-y-8">
        <p className="text-fg-secondary">{t("intro", { brand: brand.name })}</p>

        <form action={action} method="get" className="space-y-3">
          <label htmlFor="numbers-place" className="block font-medium text-fg-primary">
            {t("placeLabel")}
          </label>
          <select id="numbers-place" name="place" defaultValue={chosen.authority} className="field">
            {places.map((p) => (
              <option key={p.authority} value={p.authority}>
                {authorityName(names, p.authority)}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary min-h-11">
            {t("show")}
          </button>
        </form>

        <section className={cardClass} aria-labelledby="place">
          <h2 id="place" className="text-xl font-semibold text-fg-primary">
            {name}
          </h2>
          <StatTiles tiles={tiles} />
          <p className="text-sm text-fg-secondary">
            {t("tenth", { share: percent.format(chosen.longestTenthShare) })}{" "}
            {chosen.agreed.acts > 0 &&
              t("agreed", {
                acts: whole.format(chosen.agreed.acts),
                pages: pages(chosen.agreed.characters),
              })}
          </p>
          <p className="text-sm">
            <Link href={`/law/place/${chosen.authority}`} className="font-medium underline">
              {law("act.morePlace", { place: name })}
            </Link>
          </p>
        </section>

        <section className={cardClass} aria-labelledby="kinds">
          <h2 id="kinds" className="font-semibold text-fg-primary">
            {t("kindsTitle")}
          </h2>
          <BarChart
            rows={chosen.kinds.map((k) => ({
              label: t("kindRow", { kind: law(`kinds.${k.kind}`), acts: whole.format(k.acts) }),
              value: pagesOf(k.characters),
              share: k.characters / chosen.characters,
            }))}
            locale={locale}
            caption={t("kindsCaption", { place: name })}
          />
        </section>

        {chosen.decades.length > 0 && (
          <section className={cardClass} aria-labelledby="decades">
            <h2 id="decades" className="font-semibold text-fg-primary">
              {t("decadesTitle")}
            </h2>
            <BarChart
              rows={chosen.decades.map((d) => ({
                label: `${d.decade}–${d.decade + 9}`,
                value: d.acts,
              }))}
              order="input"
              locale={locale}
              caption={t("decadesCaption")}
            />
          </section>
        )}

        <section className={cardClass} aria-labelledby="longest">
          <h2 id="longest" className="font-semibold text-fg-primary">
            {t("longestTitle")}
          </h2>
          <ol className="divide-y divide-default">
            {chosen.longest.map((act) => (
              <li key={act.id} className="flex items-baseline justify-between gap-4 py-3">
                <Link href={`/law/${act.id}`} className="min-w-0 break-words underline">
                  {act.title ?? act.number ?? act.id}
                </Link>
                <span className="shrink-0 text-sm tabular-nums text-fg-secondary">
                  {t("pageCount", { count: pagesOf(act.characters) })}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className={cardClass} aria-labelledby="beside">
          <h2 id="beside" className="font-semibold text-fg-primary">
            {t("besideTitle")}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-fg-secondary">
                <tr className="border-b border-default">
                  <th scope="col" className="py-2 pr-3 text-left font-medium">
                    {t("placeLabel")}
                  </th>
                  {[t("tiles.acts"), t("tiles.pages"), t("perThousand")].map((label) => (
                    <th key={label} scope="col" className="py-2 pl-3 text-right font-medium">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {beside.map((p) => (
                  <tr
                    key={p.authority}
                    className={`border-b border-subtle ${p === chosen ? "font-semibold" : ""}`}
                  >
                    <th scope="row" className="py-2 pr-3 text-left font-normal">
                      <Link href={placeHref(p.authority)} className="underline">
                        {authorityName(names, p.authority)}
                      </Link>
                    </th>
                    <td className="py-2 pl-3 text-right">{whole.format(p.acts)}</td>
                    <td className="py-2 pl-3 text-right">{pages(p.characters)}</td>
                    <td className="py-2 pl-3 text-right">
                      {p.population
                        ? one.format(pagesOf(p.characters) / (p.population.value / 1000))
                        : "–"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-fg-secondary">{t("besideNote")}</p>
        </section>

        {questions.map(({ key, points, fx, fy }) => {
          const link = linkBetween(points);
          if (!link) return null;
          return (
            <section key={key} className={cardClass} aria-labelledby={`q-${key}`}>
              <h2 id={`q-${key}`} className="font-semibold text-fg-primary">
                {t(`${key}.question`)}
              </h2>
              <p className="text-fg-primary">{t(`${key}.${link.reading}`)}</p>
              <ScatterPlot
                points={points}
                xLabel={t(`${key}.x`)}
                yLabel={t(`${key}.y`, { years: GROWTH_YEARS })}
                fx={(v) => fx.format(v)}
                fy={(v) => fy.format(v)}
                hrefOf={(p) => placeHref(p.code)}
                caption={t("linkCaption", {
                  places: link.places,
                  rho: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(link.rho),
                })}
                columns={{ place: t("placeLabel"), year: t("year") }}
                tableTitle={t("tableTitle")}
                focus={chosen.authority}
              />
              <p className="text-sm text-fg-secondary">{t(`${key}.caution`)}</p>
            </section>
          );
        })}

        <section className="space-y-3 text-sm text-fg-secondary" aria-labelledby="how">
          <h2 id="how" className="font-semibold text-fg-primary">
            {t("howTitle")}
          </h2>
          {(["page", "language", "lists", "names", "pdf", "population"] as const).map((key) => (
            <p key={key}>{t(`how.${key}`)}</p>
          ))}
          <p>
            <Link href="/law/errors" className="underline">
              {t("toErrors")}
            </Link>
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
