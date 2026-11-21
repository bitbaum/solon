"use client";

import { useMemo, useState } from "react";

/** One place's figures, as the lab needs them: year, value as shown, the publisher's word on it. */
export interface LabSeries {
  code: string;
  name: string;
  points: [year: number, value: number, final: boolean][];
}

export interface RankLabTexts {
  title: string;
  intro: string;
  finalOnly: string;
  sameYear: string;
  latest: string;
  yearLabel: string;
  lowestFirst: string;
  result: string;
  resultNone: string;
  left: string;
  sameAsPage: string;
}

/** Rank by value, equal values sharing a rank (as the ranking on the page does). */
export function rankOf(
  rows: readonly { code: string; value: number }[],
  code: string,
  lowestFirst: boolean,
): { rank: number; of: number } | null {
  const mine = rows.find((r) => r.code === code);
  if (!mine) return null;
  const ahead = rows.filter((r) => (lowestFirst ? r.value < mine.value : r.value > mine.value));
  return { rank: ahead.length + 1, of: rows.length };
}

/** Each place's figure under the reader's choices: its latest, or the year chosen; final figures only, or all. */
export function labRows(
  series: readonly LabSeries[],
  choice: { finalOnly: boolean; year: number | null },
) {
  return series.flatMap((s) => {
    const usable = s.points.filter(
      ([year, , final]) =>
        (choice.finalOnly ? final : true) && (choice.year === null || year === choice.year),
    );
    const last = usable.at(-1);
    return last ? [{ code: s.code, name: s.name, value: last[1], year: last[0] }] : [];
  });
}

/**
 * How a place's rank is worked out, for the reader to change: leave out the
 * figures the publisher calls estimates or provisional, compare every place in
 * one year instead of each at its latest, rank from the lowest. The rank moves
 * as they choose, with the count of places that drop out, so "rank 12 of
 * 180" is a method they can test, not a fact to take on trust.
 */
export default function RankLab({
  series,
  focus,
  locale,
  texts,
}: {
  series: readonly LabSeries[];
  /** The place whose rank is followed. */
  focus: { code: string; name: string };
  locale: string;
  texts: RankLabTexts;
}) {
  const years = useMemo(
    () => [...new Set(series.flatMap((s) => s.points.map(([y]) => y)))].sort((a, b) => b - a),
    [series],
  );
  const [finalOnly, setFinalOnly] = useState(false);
  const [year, setYear] = useState<number | null>(null);
  const [lowestFirst, setLowestFirst] = useState(false);
  const base = labRows(series, { finalOnly: false, year: null });
  const rows = labRows(series, { finalOnly, year });
  const standing = rankOf(rows, focus.code, lowestFirst);
  const pageStanding = rankOf(base, focus.code, false);
  const fmt = (n: number) => n.toLocaleString(locale);
  const fill = (template: string, values: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
  const unchanged = !finalOnly && year === null && !lowestFirst;
  const field = "flex min-h-11 items-center gap-3 text-fg-primary";
  return (
    <div className="space-y-4">
      <p className="mb-0 text-fg-secondary">{texts.intro}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className={field}>
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={finalOnly}
            onChange={(e) => setFinalOnly(e.target.checked)}
          />
          {texts.finalOnly}
        </label>
        <label className={field}>
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={lowestFirst}
            onChange={(e) => setLowestFirst(e.target.checked)}
          />
          {texts.lowestFirst}
        </label>
        <label className="flex flex-col gap-1 text-sm text-fg-secondary sm:col-span-2">
          {texts.yearLabel}
          <select
            className="field min-h-11 sm:max-w-xs"
            value={year ?? ""}
            onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">{texts.latest}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {fill(texts.sameYear, { year: String(y) })}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p
        className="mb-0 rounded-surface border border-default bg-surface-raised p-4 text-lg text-fg-primary"
        aria-live="polite"
      >
        {standing
          ? fill(texts.result, {
              place: focus.name,
              rank: fmt(standing.rank),
              of: fmt(standing.of),
            })
          : fill(texts.resultNone, { place: focus.name })}
        <span className="mt-1 block text-sm text-fg-secondary">
          {unchanged || !pageStanding
            ? texts.sameAsPage
            : fill(texts.left, {
                left: fmt(base.length - rows.length),
                rank: fmt(pageStanding.rank),
                of: fmt(pageStanding.of),
              })}
        </span>
      </p>
    </div>
  );
}
