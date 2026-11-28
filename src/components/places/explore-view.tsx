import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import {
  EXPLORE_COLUMNS,
  FEDERAL_VOTES,
  FIGURE_COLUMNS,
  PARTY_COLUMNS,
  axisPosition,
  axisTicks,
  correlation,
  voteOf,
  type ExploreColumn,
  type ExploreRow,
} from "@/lib/places/explore";
import { voteTitle } from "@/lib/places/federal-votes";
import { placeHref } from "@/lib/places/place-href";
import type { PlaceSeries } from "@/lib/statistics/read";
import type { PlacesTranslator } from "./translator";

interface ExploreViewProps {
  /** Every commune, in the order the table shows them. */
  rows: ExploreRow[];
  /** The table's columns: the fixed ones, then any vote chosen. */
  columns: readonly ExploreColumn[];
  x: ExploreColumn;
  y: ExploreColumn;
  sort: string;
  dir: "asc" | "desc";
  /** Show every row, not the first {@link FIRST}. */
  all: boolean;
  /** A commune's FSO number, marked on the plot. */
  highlight: string | null;
  source: PlaceSeries["source"] | null;
  /** The income the tax column is worked out for, as money; null when there is no tax model. */
  taxExample: string | null;
  locale: Locale;
  t: PlacesTranslator;
}

/** Rows shown before "show all". */
const FIRST = 50;

/**
 * /places/explore: the communes as a table and as a plot of any two of their
 * figures. Server-drawn, no script: the plot is an SVG in a fixed box whose
 * dots carry their names as titles; a row's "on the plot" marks it there.
 */
export default function ExploreView({
  rows,
  columns,
  x,
  y,
  sort,
  dir,
  all,
  highlight,
  source,
  taxExample,
  locale,
  t,
}: ExploreViewProps) {
  const fmt = (c: ExploreColumn, v: number) =>
    c.percent
      ? `${v.toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} %`
      : v.toLocaleString(locale, {
          maximumFractionDigits: c.decimals ?? 0,
          minimumFractionDigits: c.decimals ?? 0,
        });
  const fixedLabel = (key: string) =>
    t(`explore.columns.${key as (typeof EXPLORE_COLUMNS)[number]["key"]}`, {
      amount: taxExample ?? "",
    });
  /** A column's name; a vote's is its day and title, shortened where a table head has no room. */
  const label = (c: ExploreColumn, short = false) => {
    const vote = voteOf(c);
    if (!vote) {
      return c.variant === undefined
        ? fixedLabel(c.key)
        : t("explore.partyColumn", { party: fixedLabel(c.key) });
    }
    const title = voteTitle(vote, locale);
    const name = short && title.length > 48 ? `${title.slice(0, 46)}…` : title;
    return t("explore.voteColumn", { date: vote.date, title: name });
  };
  /** An axis is named briefly: a vote by its day, its title shown above the plot. */
  const axisLabel = (c: ExploreColumn) => {
    const vote = voteOf(c);
    return vote ? t("explore.voteAxis", { date: vote.date }) : label(c);
  };
  const counted = FEDERAL_VOTES.filter((v) => v.counted);
  const chosenVotes = [x, y].map(voteOf).filter((v, i, all) => v && all.indexOf(v) === i);
  /** This page's address with some of its parameters changed. */
  const href = (change: Record<string, string | null>) => {
    const p = new URLSearchParams({ x: x.key, y: y.key, sort, dir });
    if (all) p.set("all", "1");
    if (highlight) p.set("hl", highlight);
    for (const [k, v] of Object.entries(change)) {
      if (v === null) p.delete(k);
      else p.set(k, v);
    }
    return `/places/explore?${p.toString()}`;
  };

  const plotted = rows.filter(
    (r) => r.values[x.key] !== undefined && r.values[y.key] !== undefined,
  );
  const xs = plotted.map((r) => r.values[x.key]!);
  const ys = plotted.map((r) => r.values[y.key]!);
  const [xMin, xMax] = [Math.min(...xs), Math.max(...xs)];
  const [yMin, yMax] = [Math.min(...ys), Math.max(...ys)];
  const r = correlation(rows, x.key, y.key);
  const marked = highlight ? plotted.find((p) => p.code === highlight) : undefined;
  const shown = all ? rows : rows.slice(0, FIRST);

  return (
    <PageLayout
      title={t("explore.title")}
      kicker={t("index.title")}
      description={t("explore.intro")}
    >
      <div className="min-w-0 max-w-5xl space-y-8">
        <form
          method="get"
          className="flex flex-wrap items-end gap-4 rounded-surface border border-default bg-surface-base p-5"
        >
          {(["x", "y"] as const).map((axis) => (
            <label
              key={axis}
              className="flex min-w-56 flex-1 flex-col gap-1 text-sm text-fg-secondary"
            >
              {t(`explore.${axis}Label`)}
              <select name={axis} defaultValue={(axis === "x" ? x : y).key} className="field">
                <optgroup label={t("explore.figures")}>
                  {FIGURE_COLUMNS.filter((c) => !c.computed || taxExample).map((c) => (
                    <option key={c.key} value={c.key}>
                      {label(c)}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t("explore.parties")}>
                  {PARTY_COLUMNS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {fixedLabel(c.key)}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t("explore.votes")}>
                  {counted.map((v) => (
                    <option key={v.id} value={`vote-${v.id}`}>
                      {t("explore.voteColumn", {
                        date: v.date,
                        title: voteTitle(v, locale).slice(0, 90),
                      })}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          ))}
          <input type="hidden" name="sort" value={sort} />
          <input type="hidden" name="dir" value={dir} />
          <button type="submit" className="btn-secondary min-h-11">
            {t("explore.show")}
          </button>
        </form>

        {chosenVotes.map((vote) =>
          vote ? (
            <p key={vote.id} className="text-sm text-fg-secondary">
              <span className="text-fg-primary">{voteTitle(vote, locale)}</span>{" "}
              {t(vote.accepted ? "explore.voteAccepted" : "explore.voteRejected", {
                date: vote.date,
                yes: (vote.yesPercent ?? 0).toLocaleString(locale, {
                  maximumFractionDigits: 1,
                  minimumFractionDigits: 1,
                }),
              })}{" "}
              <Link href="/places/votes" className="hover:underline">
                {t("explore.allVotes")}
              </Link>
            </p>
          ) : null,
        )}

        {columns.some((c) => c.computed === "tax") && (
          <p className="text-sm text-fg-secondary">
            {t("explore.taxNote")}{" "}
            <Link href="/places/tax" className="text-fg-primary hover:underline">
              {t("explore.taxMap")}
            </Link>
          </p>
        )}

        {plotted.length === 0 ? (
          <p className="text-fg-secondary">{t("explore.empty")}</p>
        ) : (
          <figure id="plot" className="ck-chart space-y-3">
            <div className="grid grid-cols-[auto_1fr] gap-x-3">
              <p className="mb-0 self-center text-sm text-fg-secondary [writing-mode:vertical-rl] rotate-180">
                {axisLabel(y)}
                {y.log ? ` (${t("explore.logScale")})` : ""}
              </p>
              <div className="space-y-2">
                <div className="relative ml-14 h-96 border-b border-l border-default">
                  {axisTicks(yMin, yMax, y.log).map((v) => (
                    <span
                      key={`y${v}`}
                      className="absolute left-0 w-full border-t border-subtle"
                      style={{ top: `${100 - axisPosition(v, yMin, yMax, y.log)}%` }}
                    >
                      <span className="absolute -left-14 w-12 -translate-y-1/2 text-right text-xs text-fg-tertiary tabular-nums">
                        {fmt(y, v)}
                      </span>
                    </span>
                  ))}
                  {axisTicks(xMin, xMax, x.log).map((v) => (
                    <span
                      key={`x${v}`}
                      className="absolute top-full -translate-x-1/2 pt-1 text-xs text-fg-tertiary tabular-nums"
                      style={{ left: `${axisPosition(v, xMin, xMax, x.log)}%` }}
                    >
                      {fmt(x, v)}
                    </span>
                  ))}
                  <svg
                    className="absolute inset-0 h-full w-full overflow-visible"
                    role="img"
                    aria-label={t("explore.plotLabel", {
                      x: label(x),
                      y: label(y),
                      count: plotted.length,
                    })}
                  >
                    {plotted.map((p) => (
                      <circle
                        key={p.code}
                        cx={`${axisPosition(p.values[x.key]!, xMin, xMax, x.log)}%`}
                        cy={`${100 - axisPosition(p.values[y.key]!, yMin, yMax, y.log)}%`}
                        r={2.5}
                        style={{ fill: "var(--ck-series-1)", opacity: 0.55 }}
                      >
                        <title>{`${p.name}: ${fmt(x, p.values[x.key]!)} · ${fmt(y, p.values[y.key]!)}`}</title>
                      </circle>
                    ))}
                  </svg>
                  {marked ? (
                    <span
                      className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center"
                      style={{
                        left: `${axisPosition(marked.values[x.key]!, xMin, xMax, x.log)}%`,
                        top: `${100 - axisPosition(marked.values[y.key]!, yMin, yMax, y.log)}%`,
                      }}
                    >
                      <span
                        className="block h-4 w-4 rounded-pill border-2 border-default"
                        style={{ background: "var(--ck-series-2)" }}
                      />
                      <span className="absolute left-full top-1/2 -translate-y-1/2 whitespace-nowrap pl-1 text-sm text-fg-primary">
                        {marked.name}
                      </span>
                    </span>
                  ) : null}
                </div>
                <p className="mb-0 ml-14 pt-5 text-center text-sm text-fg-secondary">
                  {axisLabel(x)}
                  {x.log ? ` (${t("explore.logScale")})` : ""}
                </p>
              </div>
            </div>
            <figcaption className="text-sm text-fg-tertiary">
              {t("explore.caption", { count: plotted.length })}{" "}
              {r === null
                ? ""
                : t("explore.correlation", {
                    r: r.toLocaleString(locale, {
                      maximumFractionDigits: 2,
                      minimumFractionDigits: 2,
                    }),
                  })}
            </figcaption>
          </figure>
        )}

        <div className="relative overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="pb-2 text-left text-fg-secondary">
              {t("explore.tableCaption", { shown: shown.length, count: rows.length })}
            </caption>
            <thead>
              <tr className="text-left text-fg-tertiary">
                <th className="py-1 pr-4 font-normal">{t("explore.commune")}</th>
                {columns.map((c) => {
                  const active = c.key === sort;
                  const next = active && dir === "desc" ? "asc" : "desc";
                  return (
                    <th
                      key={c.key}
                      className="py-1 pr-4 text-right font-normal"
                      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}
                    >
                      <Link
                        rel="nofollow"
                        href={href({ sort: c.key, dir: next })}
                        className={`hover:underline ${active ? "text-fg-primary" : ""}`}
                      >
                        {label(c, true)}
                        {active ? (dir === "asc" ? " ↑" : " ↓") : ""}
                      </Link>
                    </th>
                  );
                })}
                <th className="py-1 font-normal">
                  <span className="sr-only">{t("explore.onPlot")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => (
                <tr
                  key={row.jurisdictionId}
                  className={`border-t border-subtle ${row.code === highlight ? "bg-surface-raised" : ""}`}
                >
                  <th scope="row" className="py-1 pr-4 text-left font-normal text-fg-primary">
                    {row.slugPath ? (
                      <Link href={placeHref(row.slugPath)} className="hover:underline">
                        {row.name}
                      </Link>
                    ) : (
                      row.name
                    )}
                  </th>
                  {columns.map((c) => (
                    <td key={c.key} className="py-1 pr-4 text-right tabular-nums">
                      {row.values[c.key] === undefined ? "–" : fmt(c, row.values[c.key]!)}
                    </td>
                  ))}
                  <td className="whitespace-nowrap py-1 text-right">
                    <Link
                      rel="nofollow"
                      href={`${href({ hl: row.code })}#plot`}
                      className="text-fg-tertiary hover:underline"
                    >
                      {t("explore.onPlot")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!all && rows.length > FIRST ? (
          <p className="text-sm">
            <Link
              rel="nofollow"
              href={href({ all: "1" })}
              className="text-fg-primary hover:underline"
            >
              {t("explore.showAll", { count: rows.length })}
            </Link>
          </p>
        ) : null}

        {source ? (
          <p className="text-sm text-fg-tertiary">
            {t("explore.source", { publisher: source.publisher, date: source.retrievedAt })}{" "}
            {source.page ? (
              <a href={source.page} className="hover:underline" rel="noreferrer">
                {t("explore.sourceLink")}
              </a>
            ) : null}
          </p>
        ) : null}
        <p className="text-sm">
          <Link href="/places" className="text-fg-primary hover:underline">
            ← {t("explore.back")}
          </Link>
        </p>
      </div>
    </PageLayout>
  );
}
