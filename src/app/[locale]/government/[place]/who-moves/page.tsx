import { LineChart } from "@bitbaum/chartkit/react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MarkedChart } from "@/components/government/event-marks";
import { BackToAll } from "@/components/government/process-list";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { CURRENCY_COOKIE, displayCurrencyOf, RATES } from "@/lib/config/money";
import { movesAt } from "@/lib/config/moves";
import { moveEventsAt } from "@/lib/config/moves/events";
import { textIn } from "@/lib/config/services/types";
import { governmentOf, placePath } from "@/lib/government/governments";
import { convert, formatMoney } from "@/lib/money";
import { largest, net, type Partner } from "@/lib/moves/record";

type Params = Promise<{ locale: string; place: string }>;
type Search = Promise<{ currency?: string }>;

const TOP = 8;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, place } = await params;
  const government = governmentOf(place);
  if (!government || !movesAt(government.path)) return {};
  const t = await getTranslations({ locale: toLocale(locale), namespace: "Moves" });
  return { title: t("title", { place: textIn(government.place, locale) }) };
}

/** Who arrives in a place and who leaves it, from and to where, year by year. */
export default async function WhoMovesPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { locale: asked, place } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const government = governmentOf(place);
  const found = government && movesAt(government.path);
  if (!found) notFound();
  const { source, moves } = found;
  const t = await getTranslations({ locale, namespace: "Moves" });
  const name = textIn(government.place, locale);
  const count = (n: number) => n.toLocaleString(locale);
  const years = moves.years.filter((y) => y.in.people !== null && y.out.people !== null);
  const latest = years.at(-1)!;
  const span = { place: name, from: String(years[0]!.year), to: String(latest.year) };
  const partners = moves.partners(latest.year);
  const happened = moveEventsAt(government.path);
  const eventYears = happened?.events.map((e) => Number(e.effective.slice(0, 4))) ?? [];
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const difference = net(latest, "people")!;

  // Income in the reader's currency, each year at its own rate; all in the source's where a year lacks one.
  const wanted = displayCurrencyOf(
    (await searchParams).currency,
    (await cookies()).get(CURRENCY_COOKIE)?.value,
  );
  const earned = moves.years.filter((y) => net(y, "income") !== null);
  const rated = (currency: string) =>
    earned.map((y) =>
      convert(RATES, net(y, "income")!, source.currency, currency, y.year - source.incomeLag),
    );
  const currency = rated(wanted).every(Boolean) ? wanted : source.currency;
  const income = rated(currency);
  const money = (amount: number, year: number) => {
    const to = convert(RATES, amount, source.currency, currency, year - source.incomeLag);
    return formatMoney(to?.amount ?? amount, to ? currency : source.currency, locale);
  };

  const line = (id: string, label: string, values: { year: number; y: number }[]) => ({
    id,
    label,
    points: values.map((v) => ({ x: String(v.year), y: v.y, href: source.url })),
  });
  const netSeries = [
    line(
      "net",
      t("netSeries"),
      years.map((y) => ({ year: y.year, y: net(y, "people")! })),
    ),
  ];
  const incomeSeries = [
    line(
      "income",
      t("netSeries"),
      earned.map((y, i) => ({
        year: y.year,
        y: Math.round((income[i]?.amount ?? net(y, "income")!) / 1e7) / 100,
      })),
    ),
  ];
  const chart = {
    locale,
    numbers: t("numbers"),
    periodLabel: t("yearLabel"),
    markers: "ends" as const,
    caption: t("caption", span),
  };
  const heading = "headline text-2xl text-fg-primary";
  const card = "space-y-3 rounded-surface border border-default bg-surface-base p-4 sm:p-5";
  const list = (rows: readonly Partner[], side: "in" | "out") => (
    <ol className="divide-y divide-subtle border-y border-subtle">
      {rows.map((p) => (
        <li key={p.id} className="flex items-baseline justify-between gap-4 py-2">
          <span lang="en" className="text-fg-primary">
            {p.name}
          </span>
          <span className="text-right">
            <span className="block tabular-nums text-fg-primary">{count(p[side].people!)}</span>
            {p[side === "in" ? "out" : "in"].people !== null && (
              <span className="block text-xs tabular-nums text-fg-tertiary">
                {t(side === "in" ? "back" : "came", {
                  count: count(p[side === "in" ? "out" : "in"].people!),
                })}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );

  return (
    <PageLayout kicker={name} title={t("title", { place: name })} description={t("lead", span)}>
      <div className="max-w-3xl space-y-10" data-who-moves>
        <BackToAll place={{ href: placePath(government), name }} />
        <section className={card}>
          <p className="text-lg text-fg-primary">
            {t("arrived", { year: span.to, place: name, count: count(latest.in.people!) })}{" "}
            {t("left", { count: count(latest.out.people!) })}{" "}
            <strong>
              {t(difference > 0 ? "more" : "fewer", { count: count(Math.abs(difference)) })}
            </strong>
          </p>
          {latest.in.households !== null && latest.out.households !== null && (
            <p className="text-fg-secondary">
              {t("households", {
                in: count(latest.in.households),
                out: count(latest.out.households),
              })}
            </p>
          )}
          {latest.in.income !== null && latest.out.income !== null && (
            <p className="text-fg-secondary">
              {t("income", {
                in: money(latest.in.income, latest.year),
                out: money(latest.out.income, latest.year),
              })}
            </p>
          )}
        </section>

        <section className="space-y-3" aria-labelledby="moves-flows">
          <h2 id="moves-flows" className={heading}>
            {t("flows")}
          </h2>
          <LineChart
            {...chart}
            unit={t("people")}
            yFrom="zero"
            series={[
              line(
                "in",
                t("in"),
                years.map((y) => ({ year: y.year, y: y.in.people! })),
              ),
              line(
                "out",
                t("out"),
                years.map((y) => ({ year: y.year, y: y.out.people! })),
              ),
            ]}
          />
        </section>

        <section className="space-y-3" aria-labelledby="moves-net">
          <h2 id="moves-net" className={heading}>
            {t("net")}
          </h2>
          <MarkedChart series={netSeries} years={eventYears}>
            <LineChart {...chart} unit={t("people")} series={netSeries} />
          </MarkedChart>
        </section>

        {income.length > 0 && (
          <section className="space-y-3" aria-labelledby="moves-income">
            <h2 id="moves-income" className={heading}>
              {t("netIncome")}
            </h2>
            <MarkedChart series={incomeSeries} years={eventYears}>
              <LineChart
                {...chart}
                caption={t("caption", { ...span, from: String(earned[0]!.year) })}
                unit={t("billions", { currency })}
                series={incomeSeries}
              />
            </MarkedChart>
          </section>
        )}

        <ul className="space-y-1 text-sm text-fg-secondary">
          {source.breaks.map((b) => (
            <li key={b.key}>{t(`break.${b.key}`)}</li>
          ))}
        </ul>

        {happened && (
          <section className="space-y-3" aria-labelledby="moves-events">
            <h2 id="moves-events" className={heading}>
              {t("events")}
            </h2>
            <p className="text-fg-secondary">{t("eventsNote")}</p>
            <p lang="en" className="text-sm text-fg-secondary">
              {happened.rule} {happened.leftOut}
            </p>
            <ol className="divide-y divide-subtle border-y border-subtle">
              {happened.events.map((event) => (
                <li key={event.slug} className="space-y-1 py-3">
                  <time dateTime={event.effective} className="text-sm text-fg-tertiary">
                    {day.format(new Date(event.effective))}
                  </time>
                  <div lang="en" className="space-y-1">
                    <p className="font-semibold text-fg-primary">{event.title.en}</p>
                    <p className="text-fg-secondary">{event.summary.en}</p>
                  </div>
                  <p className="text-sm text-fg-secondary">
                    {t("who", { names: event.actors.map((a) => a.name).join(", ") })}
                  </p>
                  <ul className="text-sm text-fg-tertiary">
                    {event.evidence.map((e) => (
                      <li key={e.url}>
                        <a
                          href={e.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          lang="en"
                          className="inline-flex min-h-11 items-center underline underline-offset-4"
                        >
                          {e.publisher} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="grid gap-8 sm:grid-cols-2">
          {(["in", "out"] as const).map((side) => (
            <section key={side} className="space-y-3" aria-labelledby={`moves-${side}`}>
              <h2 id={`moves-${side}`} className={heading}>
                {t(side === "in" ? "from" : "to", { year: span.to })}
              </h2>
              {list(largest(partners, side, TOP), side)}
              <Disclosure title={t("all", { count: largest(partners, side).slice(TOP).length })}>
                {list(largest(partners, side).slice(TOP), side)}
              </Disclosure>
            </section>
          ))}
        </div>

        <section className="space-y-3" aria-labelledby="moves-limits">
          <h2 id="moves-limits" className="text-lg font-semibold text-fg-primary">
            {t("limits")}
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-fg-secondary">
            {source.limits.map((key) => (
              <li key={key}>{t(`limit.${key}`)}</li>
            ))}
          </ul>
          <p className="text-sm text-fg-tertiary">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              {t("source", { publisher: source.publisher, date: source.read })} ↗
            </a>
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
