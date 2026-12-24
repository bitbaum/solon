import { Link } from "@/i18n/navigation";
import type { SanityFinding } from "@/lib/statistics/sanity";
import type { StatisticsTranslator } from "./shared";

const years = (list: number[]) =>
  list.length > 6 ? `${list.slice(0, 5).join(", ")} … ${list.at(-1)}` : list.join(", ");

/** Enough places to recognise the finding; the rest as a count. */
const PLACES_NAMED = 6;
const named = (list: string[]) =>
  list.length > PLACES_NAMED + 1
    ? `${list.slice(0, PLACES_NAMED).join(", ")} … (+${list.length - PLACES_NAMED})`
    : list.join(", ");

function line(f: SanityFinding, t: StatisticsTranslator): string {
  const places = named(f.places);
  const base = { places, years: years(f.years), from: f.years[0] ?? "", to: f.years.at(-1) ?? "" };
  const detail = f.detail as Record<string, string | number>;
  return f.severity === "withheld"
    ? t(`sanity.withheld.${f.kind as "non_finite" | "implausible" | "likely_error"}`, {
        ...base,
        ...detail,
      })
    : t(`sanity.warn.${f.kind as "year_spread" | "doubted"}`, { ...base, ...detail });
}

/**
 * Whether the picture can bear the weight a reader would put on it: a figure
 * that cannot be real (withheld from the chart, listed here) and comparisons
 * that mislead (places read at different years, a trend from two points).
 * Shown above the chart, where it is read first, only when there is something
 * to say.
 */
export default function SanityPanel({
  findings,
  t,
}: {
  findings: SanityFinding[];
  t: StatisticsTranslator;
}) {
  if (findings.length === 0) return null;
  return (
    <section
      aria-labelledby="sanity-title"
      className="space-y-2 rounded-surface border border-default bg-surface-raised p-5"
    >
      <h2 id="sanity-title" className="text-lg font-semibold text-fg-primary">
        {t("sanity.title")}
      </h2>
      <ul className="list-disc space-y-1 pl-5 text-sm text-fg-secondary">
        {findings.map((f, i) => (
          <li key={`${f.kind}-${i}`}>{line(f, t)}</li>
        ))}
      </ul>
      <p className="mb-0 text-xs text-fg-tertiary">
        {t("sanity.how")}{" "}
        <Link href="/statistics/quality" className="underline">
          {t("checks.title")}
        </Link>
      </p>
    </section>
  );
}
