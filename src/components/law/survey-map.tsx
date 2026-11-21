"use client";

import { useTranslations } from "next-intl";
import Atlas from "@/components/atlas/atlas";
import type { MapValue } from "@/components/atlas/metric-value";
import { Link } from "@/i18n/navigation";
import type { SurveyPlace, Verdict } from "@/lib/law/ask/survey";

/** Lightest to darkest: forbidden, not settled, with a permit, allowed. */
const ORDER: readonly Verdict[] = ["allowed", "permit", "unclear", "forbidden"];
const AT: Record<Verdict, number> = { allowed: 1, permit: 0.66, unclear: 0.33, forbidden: 0 };

/**
 * Under an answer to "where can I …?": every place Solon read, on the one
 * globe, coloured by what its law provides, and the same as a list grouped by
 * verdict. Each place opens the provision its verdict rests on, so the map is
 * proof, not a picture; a place where nothing was found says so.
 */
export default function SurveyMap({
  places,
  links,
}: {
  places: readonly SurveyPlace[];
  /** Where each handle (`L3`) opens: the provision, from the answer's citations. */
  links: Readonly<Record<string, string>>;
}) {
  const t = useTranslations("Law.ask.survey");
  const firstLink = (p: SurveyPlace) => p.cite.map((c) => links[c]).find(Boolean);
  const values: MapValue[] = places.flatMap((p) => {
    if (!p.feature || p.verdict === "none") return [];
    return [
      {
        feature: p.feature,
        name: p.name,
        value: AT[p.verdict],
        text: t(`verdict.${p.verdict}`),
        category: ORDER.indexOf(p.verdict),
        href: firstLink(p) ?? "/law",
      },
    ];
  });
  const none = places.filter((p) => p.verdict === "none");
  return (
    <section className="mt-3 space-y-4" aria-label={t("title")}>
      {values.length > 0 && (
        <Atlas
          mode="preview"
          layer="metric"
          metric={{
            values,
            label: t("title"),
            open: t("open"),
            legend: { low: "", high: "", none: t("verdict.none"), caption: t("caption") },
            categories: ORDER.map((v) => ({ label: t(`verdict.${v}`), at: AT[v] })),
          }}
        />
      )}
      {ORDER.map((verdict) => {
        const group = places.filter((p) => p.verdict === verdict);
        if (group.length === 0) return null;
        return (
          <div key={verdict} className="space-y-1">
            <h3 className="text-sm font-semibold text-fg-primary">
              {t(`verdict.${verdict}`)} · {group.length}
            </h3>
            <ul className="divide-y divide-subtle rounded-surface border border-default bg-surface-base text-sm">
              {group.map((p) => {
                const href = firstLink(p);
                return (
                  <li key={p.authority} className="px-3 py-1">
                    {href ? (
                      <Link
                        href={href}
                        className="flex min-h-11 flex-col justify-center text-fg-primary underline-offset-4 hover:underline"
                      >
                        <span className="font-medium">{p.name}</span>
                        <span className="text-fg-secondary">
                          {p.from
                            ? t("from", {
                                place: places.find((x) => x.authority === p.from)?.name ?? p.from,
                              })
                            : p.why}
                        </span>
                      </Link>
                    ) : (
                      <span className="flex min-h-11 items-center">{p.name}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {none.length > 0 && (
        <p className="mb-0 text-sm text-fg-tertiary">
          {t("none", { places: none.map((p) => p.name).join(", ") })}
        </p>
      )}
    </section>
  );
}
