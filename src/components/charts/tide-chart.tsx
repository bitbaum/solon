"use client";

/**
 * A diverging chart of one thing counted two ways over time: what came in
 * above the baseline, what went out below it on the same scale, and their
 * difference as a line. Quiet ticks on the baseline for dated events; a gap
 * and a dated dashed line where the publisher began counting differently, with
 * its note shown for a period chosen after it; and, when `onSelect` is
 * given, the plot is a slider over its periods (drag, tap, arrow keys).
 *
 * Written to move into @bitbaum/chartkit unchanged: it draws with chartkit's
 * own arithmetic and `--ck-*` variables, names nothing of this product, and
 * keeps the package's guarantees (stretched SVG with labels in HTML, a table
 * of the same values, nothing reachable only by pointing). Styles:
 * `tide-chart.css`. What chartkit lacks is listed in docs/design/2026-12-moves.md.
 */
import {
  formatNumber,
  formatX,
  niceStep,
  timeTicks,
  xPosition,
  type XValue,
} from "@bitbaum/chartkit";
import { useRef, type KeyboardEvent, type PointerEvent } from "react";

export interface TidePoint {
  x: XValue;
  /** Drawn above the baseline; null where none is stated. */
  above: number | null;
  /** Drawn below the baseline, as a positive number. */
  below: number | null;
}

/** Something to mark at a period: an event on the baseline, or a break before it. */
export interface TideMark {
  x: XValue;
  label: string;
}

export interface TideChartProps {
  points: readonly TidePoint[];
  labels: {
    above: string;
    below: string;
    /** The line: above minus below. */
    net: string;
    /** The heading of the table's first column. */
    period: string;
    /** The heading of the table's column of marks, when there are any. */
    marks?: string;
  };
  /** Dated events: ticks on the baseline, named in the table. */
  marks?: readonly TideMark[];
  /** Periods from which counting changed: the series stops before each and starts again at it. */
  breaks?: readonly TideMark[];
  /** The chosen period. */
  selected?: XValue;
  /** Makes the plot a slider over its periods. */
  onSelect?: (x: XValue) => void;
  /** The slider's accessible name. */
  selectLabel?: string;
  caption: string;
  locale?: string;
  /** A value in full, for the readout and the table. */
  format?: (value: number) => string;
  /** A value short enough for the axis. */
  formatAxis?: (value: number) => string;
}

interface Placed {
  x: number;
  y: number;
}

const path = (placed: readonly Placed[]) =>
  placed.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join("");

/** Runs of neighbouring points that all have a value: a null or a break ends a run. */
function runs<T>(
  items: readonly T[],
  has: (item: T) => boolean,
  startsRun: (i: number) => boolean,
) {
  const out: T[][] = [];
  let run: T[] = [];
  items.forEach((item, i) => {
    if (startsRun(i) || !has(item)) {
      if (run.length) out.push(run);
      run = [];
    }
    if (has(item)) run.push(item);
  });
  if (run.length) out.push(run);
  return out;
}

export function TideChart({
  points,
  labels,
  marks = [],
  breaks = [],
  selected,
  onSelect,
  selectLabel,
  caption,
  locale = "en",
  format = (value) => formatNumber(value, locale),
  formatAxis = (value) =>
    new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value),
}: TideChartProps) {
  const plot = useRef<HTMLDivElement>(null);
  if (points.length === 0) return null;

  const xs = points.map((p) => xPosition(p.x));
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const xAt = (x: XValue) => (x1 === x0 ? 50 : ((xPosition(x) - x0) / (x1 - x0)) * 100);

  // One scale both ways, on round numbers, so an area above reads against one below.
  const most = (values: (number | null)[]) => Math.max(0, ...values.map((v) => v ?? 0));
  const [up, down] = [most(points.map((p) => p.above)), most(points.map((p) => p.below))];
  const step = niceStep(Math.max(up, down) || 1, 5);
  const top = Math.ceil(up / step) * step;
  const bottom = Math.ceil(down / step) * step;
  const span = top + bottom || 1;
  const yAt = (value: number) => ((top - value) / span) * 100;
  const base = yAt(0);

  const placed = points.map((p, i) => ({
    ...p,
    i,
    px: xAt(p.x),
    net: p.above !== null && p.below !== null ? p.above - p.below : null,
  }));
  const breakAt = new Set(
    breaks.flatMap((b) => {
      const at = placed.find((p) => xPosition(p.x) >= xPosition(b.x));
      return at && at.i > 0 ? [at.i] : [];
    }),
  );
  const startsRun = (i: number) => breakAt.has(i);
  const area = (side: "above" | "below") =>
    runs(placed, (p) => p[side] !== null, startsRun)
      .filter((run) => run.length > 1)
      .map((run) => {
        const line = run.map((p) => ({
          x: p.px,
          y: yAt(side === "above" ? p.above! : -p.below!),
        }));
        return `M${line[0]!.x.toFixed(2)},${base.toFixed(2)}L${path(line).slice(1)}L${line.at(-1)!.x.toFixed(2)},${base.toFixed(2)}Z`;
      });
  const netLines = runs(placed, (p) => p.net !== null, startsRun).map((run) =>
    run.map((p) => ({ x: p.px, y: yAt(p.net!) })),
  );

  // A mark outside the periods drawn has no place on this axis; the table still names none of them.
  const within = (m: TideMark) => xPosition(m.x) >= x0 && xPosition(m.x) <= x1;
  const shownMarks = marks.filter(within);

  const chosen = selected === undefined ? null : (placed.find((p) => p.x === selected) ?? null);
  const index = chosen?.i ?? placed.length - 1;
  const choose = (i: number) => {
    const next = placed[Math.max(0, Math.min(placed.length - 1, i))];
    if (next && next.x !== selected) onSelect?.(next.x);
  };
  const nearest = (clientX: number) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const at = ((clientX - box.left) / box.width) * 100;
    let best = 0;
    placed.forEach((p, i) => {
      if (Math.abs(p.px - at) < Math.abs(placed[best]!.px - at)) best = i;
    });
    choose(best);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    nearest(event.clientX);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) nearest(event.clientX);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const to: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      PageDown: index - 5,
      PageUp: index + 5,
      Home: 0,
      End: placed.length - 1,
    };
    const next = to[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
  };

  const value = (v: number | null) => (v === null ? "—" : format(v));
  const signed = (v: number | null) =>
    v === null ? "—" : `${v > 0 ? "+" : v < 0 ? "−" : ""}${format(Math.abs(v))}`;
  const said = (p: (typeof placed)[number]) =>
    `${formatX(p.x, locale)}: ${labels.above} ${value(p.above)}, ${labels.below} ${value(p.below)}, ${labels.net} ${signed(p.net)}`;
  const shown = chosen ?? placed.at(-1)!;
  const ticks = timeTicks(x0, x1, 5, locale);
  // How the chosen period is counted: the latest break at or before it, in the source's words.
  const inForce = breaks
    .filter((b) => xPosition(b.x) <= xPosition(shown.x))
    .sort((p, q) => xPosition(q.x) - xPosition(p.x))[0];
  const marksAt = (p: (typeof placed)[number]) =>
    [...breaks, ...marks].filter((m) => xPosition(m.x) === xPosition(p.x)).map((m) => m.label);
  const edge = (px: number) => (px < 12 ? " ck-at-start" : px > 88 ? " ck-at-end" : "");

  return (
    <figure className="ck-chart ck-chart-tide">
      <div className="ck-tide-plot" ref={plot}>
        <svg
          className="ck-line-svg ck-tide-svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {area("above").map((d) => (
            <path key={d} className="ck-tide-area ck-tide-above" d={d} />
          ))}
          {area("below").map((d) => (
            <path key={d} className="ck-tide-area ck-tide-below" d={d} />
          ))}
          <line className="ck-tide-base" x1="0" x2="100" y1={base} y2={base} />
          {netLines.map((line) => (
            <path
              key={path(line)}
              className="ck-tide-net"
              d={path(line)}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <div aria-hidden="true">
          {[
            { at: 0, label: formatAxis(top) },
            { at: base, label: formatAxis(0) },
            { at: 100, label: formatAxis(bottom) },
          ]
            .filter((tick, i, all) => all.findIndex((t) => t.at === tick.at) === i)
            .map((tick) => (
              <span
                key={tick.at}
                className="ck-line-tick ck-tide-tick"
                style={{ top: `${tick.at}%` }}
              >
                {tick.label}
              </span>
            ))}
          <span className="ck-tide-side ck-tide-side-above">{labels.above}</span>
          <span className="ck-tide-side ck-tide-side-below">{labels.below}</span>
          {[...breakAt].map((i) => (
            <span
              key={`break-${i}`}
              className="ck-tide-break"
              style={{ left: `${(placed[i - 1]!.px + placed[i]!.px) / 2}%` }}
            >
              <span className="ck-tide-break-at">{formatX(placed[i]!.x, locale)}</span>
            </span>
          ))}
          {shownMarks.map((mark, i) => (
            <span
              key={`${mark.label}-${i}`}
              className="ck-tide-mark"
              style={{ left: `${xAt(mark.x)}%`, top: `${base}%` }}
            />
          ))}
          {netLines
            .filter((line) => line.length === 1)
            .map((line) => (
              <span
                key={`${line[0]!.x}`}
                className="ck-tide-dot ck-tide-dot-net"
                style={{ left: `${line[0]!.x}%`, top: `${line[0]!.y}%` }}
              />
            ))}
          {chosen && (
            <span className="ck-tide-cursor" style={{ left: `${chosen.px}%` }}>
              <span className={`ck-tide-at${edge(chosen.px)}`}>{formatX(chosen.x, locale)}</span>
              {chosen.above !== null && (
                <span className="ck-tide-dot" style={{ top: `${yAt(chosen.above)}%` }} />
              )}
              {chosen.below !== null && (
                <span className="ck-tide-dot" style={{ top: `${yAt(-chosen.below)}%` }} />
              )}
              {chosen.net !== null && (
                <span
                  className="ck-tide-dot ck-tide-dot-net"
                  style={{ top: `${yAt(chosen.net)}%` }}
                />
              )}
            </span>
          )}
        </div>
        {onSelect && (
          <div
            className="ck-tide-slider"
            role="slider"
            tabIndex={0}
            aria-label={selectLabel ?? labels.period}
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={placed.length - 1}
            aria-valuenow={index}
            aria-valuetext={said(shown)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onKeyDown={onKeyDown}
          />
        )}
      </div>
      <div className="ck-line-axis" aria-hidden="true">
        {ticks.map((tick) => (
          <span
            key={tick.pos}
            className={`ck-line-xtick${edge(tick.pos)}`}
            style={{ left: `${tick.pos}%` }}
          >
            {tick.label}
          </span>
        ))}
      </div>
      <dl className="ck-tide-readout" aria-hidden="true">
        {(
          [
            ["above", labels.above, value(shown.above)],
            ["below", labels.below, value(shown.below)],
            ["net", labels.net, signed(shown.net)],
          ] as const
        ).map(([key, label, figure]) => (
          <div key={key} className={`ck-tide-key ck-tide-key-${key}`}>
            <dt>{label}</dt>
            <dd>{figure}</dd>
          </div>
        ))}
      </dl>
      {inForce && <p className="ck-tide-note">{inForce.label}</p>}
      <figcaption className="ck-chart-caption">{caption}</figcaption>
      {/* A table ignores the width a hidden box is given, so the box is around it. */}
      <div className="ck-sr">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">{labels.period}</th>
              <th scope="col">{labels.above}</th>
              <th scope="col">{labels.below}</th>
              <th scope="col">{labels.net}</th>
              {labels.marks && <th scope="col">{labels.marks}</th>}
            </tr>
          </thead>
          <tbody>
            {placed.map((p) => (
              <tr key={String(p.x)}>
                <th scope="row">{formatX(p.x, locale)}</th>
                <td>{value(p.above)}</td>
                <td>{value(p.below)}</td>
                <td>{signed(p.net)}</td>
                {labels.marks && <td>{marksAt(p).join("; ")}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
