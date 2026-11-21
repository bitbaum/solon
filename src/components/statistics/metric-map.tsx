"use client";

import Atlas from "@/components/atlas/atlas";
import type { MapValue } from "@/components/atlas/metric-value";

export type { MapValue };

export interface MetricMapProps {
  values: MapValue[];
  /** What the colours mean, one line. */
  legend: { low: string; high: string; none: string; caption: string };
  label: string;
  texts: { open: string };
}

/**
 * The world coloured by one statistic, on Solon's one globe (`Atlas`, its
 * `metric` layer): each place Solon holds a value for is shaded from lowest
 * to highest of the places shown, the rest wear the legend's "none". Tap a
 * place for its value, the year, and a link to its series. The ranking beside
 * it on the page says the same for every place, in words.
 */
export default function MetricMap({ values, legend, label, texts }: MetricMapProps) {
  return (
    <div className="w-full space-y-3">
      <Atlas mode="preview" layer="metric" metric={{ values, legend, label, open: texts.open }} />
    </div>
  );
}
