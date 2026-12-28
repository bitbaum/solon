import { valueScale } from "@bitbaum/chartkit";
import { Link } from "@/i18n/navigation";
import { labelledPoints, NAME_TO_THE_LEFT, type ScatterPoint } from "@/lib/statistics/compare";
import Disclosure from "./disclosure";

interface ScatterPlotProps {
  points: ScatterPoint[];
  xLabel: string;
  yLabel: string;
  /** Formats a value as the reader sees it. */
  fx: (value: number) => string;
  fy: (value: number) => string;
  /** A page for a place's point, without the locale. */
  hrefOf: (point: ScatterPoint) => string;
  caption: string;
  /** Table headings. */
  columns: { place: string; year: string };
  /** What opens the table of every point. */
  tableTitle: string;
  /** The place the page is read for: drawn in the accent and always named. */
  focus?: string | null;
}

const pct = (v: number, min: number, max: number) =>
  max === min ? 50 : ((v - min) / (max - min)) * 100;

/**
 * Two measures against each other, one point per place. Server-drawn like
 * chartkit's charts: the plot is HTML laid out in per cent, so its type is
 * the page's and never shrinks; colours come from the chart tokens. Every
 * point is a link that names itself when pointed at or tabbed to; only the
 * points at the edges, where names do not run into each other, are named at
 * rest, and on a phone only the page's own place: there is no room for more.
 * The same numbers are a table beneath.
 */
export default function ScatterPlot({
  points,
  xLabel,
  yLabel,
  fx,
  fy,
  hrefOf,
  caption,
  columns,
  tableTitle,
  focus = null,
}: ScatterPlotProps) {
  const sx = valueScale(
    points.map((p) => p.x),
    "data",
  );
  const sy = valueScale(
    points.map((p) => p.y),
    "data",
  );
  const named = labelledPoints(
    points.map((p) => ({
      code: p.code,
      name: p.name,
      left: pct(p.x, sx.min, sx.max),
      top: 100 - pct(p.y, sy.min, sy.max),
    })),
    focus,
  );
  return (
    <figure className="ck-chart space-y-3">
      <div className="grid grid-cols-[auto_1fr] gap-x-3">
        <p className="self-center text-sm text-fg-secondary [writing-mode:vertical-rl] rotate-180">
          {yLabel}
        </p>
        <div className="space-y-2">
          <div className="relative ml-12 h-72 border-b border-l border-default">
            {sy.ticks.map((t) => (
              <span
                key={`y${t}`}
                className="absolute left-0 w-full border-t border-subtle"
                style={{ top: `${100 - pct(t, sy.min, sy.max)}%` }}
              >
                <span className="absolute -left-12 w-10 -translate-y-1/2 text-right text-xs text-fg-tertiary tabular-nums">
                  {fy(t)}
                </span>
              </span>
            ))}
            {sx.ticks.map((t) => (
              <span
                key={`x${t}`}
                className="absolute top-full -translate-x-1/2 pt-1 text-xs text-fg-tertiary tabular-nums"
                style={{ left: `${pct(t, sx.min, sx.max)}%` }}
              >
                {fx(t)}
              </span>
            ))}
            {points.map((p) => {
              const left = pct(p.x, sx.min, sx.max);
              return (
                <Link
                  key={p.code}
                  href={hrefOf(p)}
                  className="group absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center hover:z-10 focus-visible:z-10"
                  style={{ left: `${left}%`, top: `${100 - pct(p.y, sy.min, sy.max)}%` }}
                  aria-label={`${p.name}: ${fx(p.x)} · ${fy(p.y)} (${p.year})`}
                  title={`${p.name}: ${fx(p.x)} · ${fy(p.y)} (${p.year})`}
                >
                  <span
                    className={`block rounded-pill border border-surface-base ${p.code === focus ? "h-4 w-4" : "h-3 w-3"}`}
                    style={{
                      background: p.code === focus ? "var(--ck-accent)" : "var(--ck-series-1)",
                    }}
                  />
                  <span
                    className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-control text-sm text-fg-primary group-hover:block group-hover:bg-surface-overlay group-focus-visible:block group-focus-visible:bg-surface-overlay ${left > NAME_TO_THE_LEFT ? "right-full px-1" : "left-full px-1"} ${p.code === focus ? "" : named.has(p.code) ? "hidden sm:block" : "hidden"}`}
                  >
                    {p.name}
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="ml-12 pt-5 text-center text-sm text-fg-secondary">{xLabel}</p>
        </div>
      </div>
      <figcaption className="text-sm text-fg-tertiary">{caption}</figcaption>
      <Disclosure title={tableTitle}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-fg-tertiary">
                <th className="py-1 pr-4 font-normal">{columns.place}</th>
                <th className="py-1 pr-4 text-right font-normal">{xLabel}</th>
                <th className="py-1 pr-4 text-right font-normal">{yLabel}</th>
                <th className="py-1 text-right font-normal">{columns.year}</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.code} className="border-t border-subtle">
                  <th scope="row" className="py-1 pr-4 text-left font-normal text-fg-primary">
                    <Link href={hrefOf(p)} className="underline underline-offset-2">
                      {p.name}
                    </Link>
                  </th>
                  <td className="py-1 pr-4 text-right tabular-nums">{fx(p.x)}</td>
                  <td className="py-1 pr-4 text-right tabular-nums">{fy(p.y)}</td>
                  <td className="py-1 text-right tabular-nums text-fg-tertiary">{p.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Disclosure>
    </figure>
  );
}
