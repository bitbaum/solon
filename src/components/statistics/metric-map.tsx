"use client";

import Atlas from "@/components/atlas/atlas";
import type { MapValue } from "@/components/atlas/metric-value";

export type { MapValue };

export interface MetricMapProps {
  values: MapValue[];
  /** What the colours mean, one line. */
  legend: { low: string; high: string; none: string; caption: string };
  label: string;
  texts: {
    open: string;
    place: string;
    value: string;
    year: string;
  };
}

/**
 * The world coloured by one statistic, on Solon's one globe (`Atlas`, its
 * `metric` layer): each place Solon holds a value for is shaded from lowest
 * to highest of the places shown, the rest wear the legend's "none". Tap a
 * place for its value, the year, and a link to its series; the table under it
 * says the same for every place.
 */
export default function MetricMap({ values, legend, label, texts }: MetricMapProps) {
  return (
    <div className="w-full space-y-3">
      <Atlas mode="preview" layer="metric" metric={{ values, legend, label, open: texts.open }} />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-fg-tertiary">
              <th className="py-1 pr-4 font-normal">{texts.place}</th>
              <th className="py-1 pr-4 text-right font-normal">{texts.value}</th>
              <th className="py-1 text-right font-normal">{texts.year}</th>
            </tr>
          </thead>
          <tbody>
            {[...values]
              .sort((a, b) => b.value - a.value)
              .map((v) => (
                <tr key={v.feature} className="border-t border-subtle">
                  <th scope="row" className="py-1 pr-4 text-left font-normal text-fg-primary">
                    {v.name}
                  </th>
                  <td className="py-1 pr-4 text-right tabular-nums">{v.text}</td>
                  <td className="py-1 text-right tabular-nums text-fg-tertiary">{v.year}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
