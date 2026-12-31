import { xExtent, xPercent, type LineSeries } from "@bitbaum/chartkit";
import type { ReactNode } from "react";

/**
 * A yearly line chart with a dashed line on each year that has an event. chartkit
 * draws no such marks, so they are laid over its plot: `.marked-chart` fixes the
 * gutter the offsets here count on, and the chart must have no title above it and
 * the default height.
 */
export function MarkedChart({
  series,
  years,
  children,
}: {
  series: LineSeries[];
  years: readonly number[];
  children: ReactNode;
}) {
  const extent = xExtent(series);
  const marks = [...new Set(years)]
    .map((year) => ({ year, left: xPercent(String(year), extent) }))
    .filter((mark) => mark.left >= 0 && mark.left <= 100);
  return (
    <div className="marked-chart relative">
      {children}
      {/* Where chartkit's plot sits in its figure: its padding and default height. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{ top: "1.25rem", height: "13rem", left: "4rem", right: "0.5rem" }}
      >
        {marks.map((mark) => (
          <span
            key={mark.year}
            data-event-mark={mark.year}
            className="absolute inset-y-0 border-l border-dashed border-default"
            style={{ left: `${mark.left}%` }}
          />
        ))}
      </div>
    </div>
  );
}
