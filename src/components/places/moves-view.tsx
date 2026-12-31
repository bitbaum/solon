"use client";

/**
 * The part of a place's moves page a reader steers: the sentence for the year
 * they chose, what is counted, the chart of every year (which is also the
 * year control) and the other places of that year. Every year's totals are
 * here already, so the sentence and the chart answer at once; the places of
 * another year are asked of the server through the address, which therefore
 * always names what is on screen and can be shared.
 */
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { TideChart, type TideMark } from "@/components/charts/tide-chart";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money/format";
import type { MovesMeasure, MovesPartner } from "@/lib/places/moves-view";
import type { FlowKind } from "@/lib/places/vocabulary";

const FIRST = 8;
/** Long enough that a drag across the chart asks for the year it ends on, not every year it passes. */
const SETTLE_MS = 350;

export interface MovesViewProps {
  place: string;
  measures: readonly MovesMeasure[];
  /** What the page opened on. */
  kind: FlowKind;
  year: number;
  /** The other places of `partnersYear`. */
  partners: readonly MovesPartner[];
  partnersYear: number;
  /** Dated events and the years counting changed from; `x` is a year. */
  marks: readonly TideMark[];
  breaks: readonly TideMark[];
  /** The place's dated events, each with the page it was read on; those of the chosen year are named under the chart. */
  events: readonly { year: number; title: string; href: string | null }[];
  /** Said once under them: before or after, never because. */
  eventsNote: string | null;
  /** The source's largest limit, under the sentence. */
  caveat: string | null;
  /** Said under the chart while amounts are shown converted. */
  convertedNote: string | null;
}

export default function MovesView({
  place,
  measures,
  kind: openedKind,
  year: openedYear,
  partners,
  partnersYear,
  marks,
  breaks,
  events,
  eventsNote,
  caveat,
  convertedNote,
}: MovesViewProps) {
  const t = useTranslations("Moves.view");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [kind, setKind] = useState(openedKind);
  const [year, setYear] = useState(openedYear);
  const [all, setAll] = useState(false);
  const [pending, startTransition] = useTransition();
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (settle.current && clearTimeout(settle.current)), []);

  const measure = measures.find((m) => m.kind === kind) ?? measures[0]!;
  const at = measure.years.find((y) => y.year === year) ?? null;
  const net = at && at.in !== null && at.out !== null ? at.in - at.out : null;

  const figure = (value: number) =>
    measure.currency
      ? formatMoney(value, measure.currency, locale)
      : new Intl.NumberFormat(locale).format(value);

  const show = (next: { kind: FlowKind; year: number }) => {
    setKind(next.kind);
    setYear(next.year);
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const params = new URLSearchParams(search);
      params.set("year", String(next.year));
      params.set("count", next.kind);
      startTransition(() => router.replace(`${pathname}?${params}`, { scroll: false }));
    }, SETTLE_MS);
  };

  const said =
    net === null
      ? t("said.none", { year: String(year), place })
      : net === 0
        ? t("said.even", { year: String(year), place })
        : t.rich(`said.${measure.kind}.${net > 0 ? "in" : "out"}`, {
            year: String(year),
            place,
            count: figure(Math.abs(net)),
            n: (chunks) => <span className="text-fg-primary">{chunks}</span>,
          });

  const waiting = partnersYear !== year;
  const rows = partners
    .map((p) => ({
      ...p,
      in: p.values[measure.kind]?.in ?? null,
      out: p.values[measure.kind]?.out ?? null,
    }))
    .filter((p) => p.in !== null || p.out !== null)
    .sort((a, b) => (b.in ?? 0) + (b.out ?? 0) - ((a.in ?? 0) + (a.out ?? 0)));
  const widest = Math.max(1, ...rows.flatMap((p) => [p.in ?? 0, p.out ?? 0]));
  const width = (value: number | null) => ({ width: `${((value ?? 0) / widest) * 100}%` });
  const bar = "block h-2.5 transition-[width] duration-700 ease-out motion-reduce:transition-none";
  const amount = "w-20 shrink-0 text-sm tabular-nums text-fg-primary";

  return (
    <div className="space-y-10 md:space-y-16" data-moves-view>
      <section className="space-y-4">
        <p
          key={`${measure.kind}-${year}`}
          aria-live="polite"
          className="headline settle max-w-4xl text-3xl text-fg-secondary sm:text-4xl lg:text-5xl"
          data-moves-said
        >
          {said}
        </p>
        {caveat && <p className="max-w-copy text-sm text-fg-tertiary">{caveat}</p>}
      </section>

      <section className="space-y-5" aria-labelledby="moves-tide">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="moves-tide" className="headline text-2xl max-sm:sr-only">
            {t("tide")}
          </h2>
          {measures.length > 1 && (
            <div
              role="group"
              aria-label={t("counted")}
              className="grid auto-cols-fr grid-flow-col rounded-control border border-default p-0.5 sm:w-80"
            >
              {measures.map((m) => (
                <button
                  key={m.kind}
                  type="button"
                  aria-pressed={m.kind === measure.kind}
                  onClick={() =>
                    show({
                      kind: m.kind,
                      // A kind that does not state the chosen year opens on its nearest one.
                      year: m.years.reduce(
                        (best, y) =>
                          Math.abs(y.year - year) < Math.abs(best - year) ? y.year : best,
                        m.years[0]?.year ?? year,
                      ),
                    })
                  }
                  className={`min-h-11 min-w-0 truncate rounded-control px-2 text-sm transition-colors duration-300 motion-reduce:transition-none ${
                    m.kind === measure.kind
                      ? "bg-fg-primary font-semibold text-fg-inverted"
                      : "text-fg-secondary hover:text-fg-primary"
                  }`}
                >
                  {t(`kind.${m.kind}`)}
                </button>
              ))}
            </div>
          )}
        </div>
        <TideChart
          points={measure.years.map((y) => ({ x: String(y.year), above: y.in, below: y.out }))}
          labels={{
            above: t("arrived"),
            below: t("left"),
            net: t("net"),
            period: t("year"),
            marks: marks.length + breaks.length > 0 ? t("marks") : undefined,
          }}
          marks={marks}
          breaks={breaks}
          selected={String(year)}
          onSelect={(x) => show({ kind: measure.kind, year: Number(x) })}
          selectLabel={t("chooseYear")}
          caption={[
            t("caption", {
              place,
              from: String(measure.years[0]?.year ?? year),
              to: String(measure.years.at(-1)?.year ?? year),
            }),
            t("netSaid"),
            ...(breaks.length > 0 ? [t("captionBreaks")] : []),
            ...(measure.converted && convertedNote ? [convertedNote] : []),
          ].join(" ")}
          locale={locale}
          format={figure}
          formatAxis={(value) =>
            measure.currency
              ? formatMoney(value, measure.currency, locale)
              : new Intl.NumberFormat(locale, {
                  notation: "compact",
                  maximumFractionDigits: 1,
                }).format(value)
          }
        />
        {events.length > 0 && (
          <div className="space-y-2 pt-5 text-sm" data-moves-year-events>
            {events.some((e) => e.year === year) && (
              <p className="text-fg-secondary">
                <span className="font-semibold text-fg-primary">
                  {t("inYear", { year: String(year) })}
                </span>
                {events
                  .filter((e) => e.year === year)
                  .map((e) => (
                    <span key={e.title} lang="en" className="block">
                      {e.href ? (
                        <a
                          href={e.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center underline underline-offset-4"
                        >
                          {e.title} ↗
                        </a>
                      ) : (
                        e.title
                      )}
                    </span>
                  ))}
              </p>
            )}
            {eventsNote && <p className="max-w-copy text-fg-tertiary">{eventsNote}</p>}
          </div>
        )}
      </section>

      <section className="space-y-5" aria-labelledby="moves-where" aria-busy={waiting || pending}>
        <h2 id="moves-where" className="headline text-2xl">
          {t("where", { year: String(year) })}
        </h2>
        {waiting && (
          <p role="status" className="sr-only">
            {t("loading", { year: String(year) })}
          </p>
        )}
        {rows.length === 0 ? (
          <p className="text-fg-secondary">{t("noPairs", { year: String(partnersYear) })}</p>
        ) : (
          <div
            className={`transition-opacity duration-500 ease-out motion-reduce:transition-none ${
              waiting ? "opacity-40" : ""
            }`}
          >
            <div
              aria-hidden
              className="grid grid-cols-2 gap-x-4 border-b border-subtle pb-2 text-xs font-semibold uppercase tracking-caps text-fg-tertiary md:ml-56"
            >
              <span className="text-right">{t("cameFrom")}</span>
              <span>{t("wentTo")}</span>
            </div>
            <ol className="divide-y divide-subtle border-b border-subtle" data-moves-partners>
              {(all ? rows : rows.slice(0, FIRST)).map((p) => (
                <li
                  key={p.id}
                  className="grid items-center gap-x-4 py-2 md:grid-cols-[13rem_1fr] md:py-3"
                >
                  {p.href ? (
                    <Link
                      href={p.href}
                      className="inline-flex min-h-11 items-center font-semibold text-fg-primary underline-offset-4 hover:underline md:min-h-0"
                    >
                      {p.name}
                    </Link>
                  ) : (
                    <span className="font-semibold text-fg-primary">{p.name}</span>
                  )}
                  <span className="sr-only">
                    {t("row", {
                      place: p.name,
                      in: p.in === null ? "—" : figure(p.in),
                      out: p.out === null ? "—" : figure(p.out),
                    })}
                  </span>
                  <div aria-hidden className="grid grid-cols-2">
                    <div className="flex items-center gap-2 border-r border-default">
                      <span className={amount}>{p.in === null ? "—" : figure(p.in)}</span>
                      <span className="flex min-w-0 flex-1 justify-end">
                        <span className={`${bar} bg-fg-primary/30`} style={width(p.in)} />
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="flex min-w-0 flex-1">
                        <span className={`${bar} bg-fg-primary/15`} style={width(p.out)} />
                      </span>
                      <span className={`${amount} text-right`}>
                        {p.out === null ? "—" : figure(p.out)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            {rows.length > FIRST && (
              <button
                type="button"
                onClick={() => setAll(!all)}
                aria-expanded={all}
                className="btn-secondary mt-5 min-h-11 max-sm:w-full"
              >
                {all ? t("showFewer", { count: FIRST }) : t("showAll", { count: rows.length })}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
