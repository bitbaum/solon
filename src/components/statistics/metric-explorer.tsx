"use client";

import { LineExplorer, type ExploreView, type LineExplorerTexts } from "@bitbaum/chartkit/explore";
import type { LineSeries } from "@bitbaum/chartkit/react";
import { useSearchParams } from "next/navigation";

/**
 * The chart of one statistic over time that a reader works: places switched
 * off and on, the years narrowed, change since the first year instead of the
 * figures, another place added. What they set up is kept in the address
 * (`from`, `to`, `hide`, `mode`), so the view is a link they can send; adding
 * a place loads the page for it, so the figure, rank and sources follow.
 */
export default function MetricExplorer({
  series,
  unit,
  changeUnit,
  caption,
  numbers,
  preliminaryLabel,
  locale,
  texts,
  add,
  defaultHidden = [],
}: {
  series: LineSeries[];
  unit: string;
  changeUnit: string;
  caption: string;
  numbers: string;
  preliminaryLabel: string;
  locale: string;
  texts: LineExplorerTexts;
  /** Series off until the reader turns them on, when the address says nothing. */
  defaultHidden?: string[];
  /** Places not on the chart, to add one; empty: no picker. */
  add: { label: string; options: { code: string; name: string }[] };
}) {
  const params = useSearchParams();
  const year = (name: string) => {
    const v = params.get(name);
    return v && /^\d{4}$/.test(v) ? v : null;
  };
  const initial: Partial<ExploreView> = {
    // The income group's line starts off: Solon's palette is one ink, and two grey medians
    // at once read as one. A reader turns it on; their choice is kept in the address.
    ...(params.has("hide")
      ? { hidden: (params.get("hide") ?? "").split(",").filter(Boolean) }
      : {}),
    from: year("from"),
    to: year("to"),
    mode: params.get("mode") === "change" ? "change" : "value",
  };
  const keep = (view: ExploreView) => {
    const next = new URLSearchParams(window.location.search);
    const put = (key: string, value: string | null) =>
      value ? next.set(key, value) : next.delete(key);
    put("from", view.from);
    put("to", view.to);
    // An empty list is said ("hide="), so a series off by default stays on once turned on.
    if (view.hidden.join(",") === defaultHidden.join(",")) next.delete("hide");
    else next.set("hide", view.hidden.join(","));
    put("mode", view.mode === "change" ? "change" : null);
    window.history.replaceState(null, "", `${window.location.pathname}?${next}`);
  };
  const addPlace = (code: string) => {
    if (!code) return;
    const next = new URLSearchParams(window.location.search);
    next.append("p", code);
    window.location.assign(`${window.location.pathname}?${next}`);
  };
  return (
    <div className="space-y-3">
      <LineExplorer
        series={series}
        unit={unit}
        changeUnit={changeUnit}
        caption={caption}
        numbers={numbers}
        preliminaryLabel={preliminaryLabel}
        locale={locale}
        yFrom="zero"
        markers="ends"
        texts={texts}
        initial={initial}
        defaultView={{ hidden: defaultHidden }}
        onViewChange={keep}
      />
      {add.options.length > 0 && (
        <label className="flex max-w-sm flex-col gap-1 text-sm text-fg-secondary">
          {add.label}
          <select
            className="field min-h-11"
            defaultValue=""
            onChange={(e) => addPlace(e.target.value)}
          >
            <option value="" disabled>
              {add.label}
            </option>
            {add.options.map((o) => (
              <option key={o.code} value={o.code}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
