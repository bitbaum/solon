import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import { DISPLAY_CURRENCIES } from "@/lib/config/money";
import type { BudgetIndexRow } from "@/lib/budgets/page";
import CurrencyPicker from "./currency-picker";
import type { BudgetsTranslator } from "./translator";

/**
 * Every holder Solon holds a budget for, as one chart: what each spent in its
 * newest year as a bar in the reader’s currency, largest first, with where
 * most of the money went and whether it balanced under it. Each row opens the
 * budget.
 */
export default function BudgetIndex({
  rows,
  currency,
  next,
  t,
}: {
  rows: readonly BudgetIndexRow[];
  currency: string;
  /** This page's own path, to come back to after choosing a currency. */
  next: string;
  t: BudgetsTranslator;
}) {
  // Largest first, so the page is a picture of who spends what; one in another measure after.
  const ranked = [...rows].sort(
    (a, b) => (b.spendingAmount ?? -1) - (a.spendingAmount ?? -1) || a.name.localeCompare(b.name),
  );
  const largest = Math.max(1, ...rows.map((r) => r.spendingAmount ?? 0));
  const scopes = new Set(rows.map((r) => r.scope)).size;
  return (
    <PageLayout title={t("indexTitle")} kicker={t("kicker")} description={t("indexIntro")}>
      <div className="mb-6">
        <CurrencyPicker
          label={t("currency.label")}
          current={currency}
          currencies={DISPLAY_CURRENCIES}
          next={next}
        />
      </div>
      {rows.length === 0 ? (
        <p className="text-fg-secondary">{t("indexEmpty")}</p>
      ) : (
        <section aria-labelledby="budgets-chart" className="max-w-4xl space-y-3">
          <h2 id="budgets-chart" className="headline text-2xl text-fg-primary">
            {t("chartTitle", { currency })}
          </h2>
          <ol className="divide-y divide-default overflow-hidden rounded-surface border border-default bg-surface-base">
            {ranked.map((row) => (
              <li key={`${row.slug}-${row.scope}`}>
                <Link
                  href={`/budgets/${row.slug}`}
                  className="block min-h-11 space-y-1.5 px-4 py-3 hover:bg-surface-raised sm:px-6"
                >
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="min-w-0 truncate font-medium text-fg-primary">{row.name}</span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-fg-primary">
                      {row.spending ?? "—"}
                    </span>
                  </span>
                  {row.spendingAmount !== null && (
                    <span aria-hidden className="block h-2 rounded-pill bg-surface-overlay">
                      <span
                        className="block h-2 rounded-pill bg-accent"
                        style={{ width: `${Math.max(1, (row.spendingAmount / largest) * 100)}%` }}
                      />
                    </span>
                  )}
                  <span className="block text-xs text-fg-tertiary">
                    {[
                      scopes > 1 ? row.scope : null,
                      row.year,
                      row.largest && `${t("columns.largest")}: ${row.largest}`,
                      row.balance && `${t("columns.balance")} ${row.balance}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </PageLayout>
  );
}
