import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import PageLayout from "@/components/ui/page-layout";
import { FAULT_SOURCES } from "@/lib/config/law/fault-sources";
import { formatDay } from "@/lib/format-date";
import { authorityName, readerAuthorityNames } from "@/lib/law/authority-names";
import { faultCounts, type PlacedFault } from "@/lib/law/faults";
import FaultNote from "./fault-note";

interface FaultListProps {
  faults: PlacedFault[];
  /** Matters of judgement, on the first page only. */
  questions: PlacedFault[];
  total: number;
  /** Authority key, or null for every place. */
  place: string | null;
  page: number;
  pages: number;
  action: string;
}

/** The errors of every place or one, each with the article it stands in and the way to propose the fix. */
export default async function FaultList({
  faults,
  questions,
  total,
  place,
  page,
  pages,
  action,
}: FaultListProps) {
  const t = await getTranslations("LawErrors");
  const law = await getTranslations("Law");
  const locale = (await getLocale()) as Locale;
  const names = await readerAuthorityNames();
  const href = (n: number) =>
    `/law/errors?${new URLSearchParams({ ...(place ? { place } : {}), page: String(n) })}`;
  const row = (fault: PlacedFault) => {
    const where = [authorityName(names, fault.authority), fault.act].join(" · ");
    const at = fault.path ? `?at=${encodeURIComponent(fault.path)}#${fault.path}` : "";
    return (
      <li key={fault.id} className="space-y-2 p-4">
        <p className="break-words font-medium text-fg-primary">
          {fault.actId ? (
            <Link href={`/law/${fault.actId}${at}`} className="underline">
              {fault.title ?? fault.act}
            </Link>
          ) : (
            fault.act
          )}
        </p>
        <p className="text-sm text-fg-secondary">
          {fault.article ? [where, t("article", { number: fault.article })].join(" · ") : where}
        </p>
        <FaultNote fault={fault} />
        {fault.actId && fault.path && (
          <Link
            href={`/law/${fault.actId}/amend?at=${encodeURIComponent(fault.path)}`}
            className="inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline"
          >
            {t("proposeFix")}
          </Link>
        )}
      </li>
    );
  };
  return (
    <PageLayout title={t("title")} kicker={law("index.kicker")}>
      <div className="max-w-3xl space-y-8">
        <p className="text-fg-secondary">{t("intro")}</p>
        <p className="text-fg-secondary">{t("caution")}</p>

        <form action={action} method="get" className="space-y-3">
          <label htmlFor="errors-place" className="block font-medium text-fg-primary">
            {t("placeLabel")}
          </label>
          <select id="errors-place" name="place" defaultValue={place ?? ""} className="field">
            <option value="">{t("everyPlace")}</option>
            {faultCounts().map(([key, count]) => (
              <option key={key} value={key}>
                {t("placeOption", { place: authorityName(names, key), count })}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary min-h-11">
            {t("show")}
          </button>
        </form>

        {questions.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-semibold text-fg-primary">{t("questionsTitle")}</h2>
            <p className="text-fg-secondary">{t("questionsIntro")}</p>
            <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
              {questions.map(row)}
            </ul>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="font-semibold text-fg-primary">{t("count", { count: total })}</h2>
          <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
            {faults.map(row)}
          </ul>
          {pages > 1 && (
            <nav
              className="flex items-center justify-between text-sm"
              aria-label={law("act.pages")}
            >
              {page > 1 ? (
                <Link href={href(page - 1)} className="underline">
                  {law("act.previous")}
                </Link>
              ) : (
                <span />
              )}
              <span className="text-fg-tertiary">{law("act.pageOf", { page, pages })}</span>
              {page < pages ? (
                <Link href={href(page + 1)} className="underline">
                  {law("act.next")}
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold text-fg-primary">{t("sourcesTitle")}</h2>
          <p className="text-fg-secondary">{t("lean")}</p>
          <ul className="divide-y divide-subtle border-y border-subtle text-sm">
            {FAULT_SOURCES.map((s) => (
              <li key={s.key} className="space-y-1 py-4">
                <a href={s.url} className="font-medium text-fg-primary underline" rel="noopener">
                  {s.name}
                </a>
                <p className="text-fg-secondary">{t(`sources.${s.key}`)}</p>
                <p className="text-fg-tertiary">
                  {[t("checkedOn", { date: formatDay(s.checkedOn, locale) }), s.licence]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageLayout>
  );
}
