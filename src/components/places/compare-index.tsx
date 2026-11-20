import PageLayout from "@/components/ui/page-layout";
import type { LawTopic } from "@/lib/places/compare-law";
import type { Comparison } from "@/lib/places/compare-view";
import ComparePicker, { type Suggestion } from "./compare-picker";
import LawComparison from "./law-comparison";
import PlaceComparison from "./place-comparison";
import type { PlacesTranslator } from "./translator";
import SourceList from "./source-list";

interface CompareIndexProps {
  comparison: Comparison;
  topics: LawTopic[];
  limit: number;
  /** The one place shown was guessed from the reader's languages. */
  guessed: boolean;
  suggestions: Suggestion[];
  t: PlacesTranslator;
}

/**
 * /compare (design §9.2): the places at the top, changed where they are shown
 * (remove, another level, add from here, nearby, before, suggestions or a
 * search), then what the law says and how it is enforced, then what tax would
 * cost. Which places are compared lives in the link, so a comparison can be
 * shared; what the reader types for the estimate never does.
 */
export default function CompareIndex({
  comparison,
  topics,
  limit,
  guessed,
  suggestions,
  t,
}: CompareIndexProps) {
  const compared = comparison.columns;
  return (
    <PageLayout title={t("compare.title")} kicker={t("compare.kicker")}>
      <div className="max-w-5xl space-y-10">
        <p className="mb-0 max-w-3xl text-fg-secondary">{t("compare.intro", { limit })}</p>

        <ComparePicker
          places={compared.map((c) => ({
            slugPath: c.slugPath,
            name: c.name,
            levelName: c.levelName,
            chain: c.chain.map(({ slugPath, name, levelName }) => ({ slugPath, name, levelName })),
          }))}
          limit={limit}
          guessed={guessed}
          suggestions={suggestions}
        />

        {comparison.notFound.length > 0 && (
          <p className="rounded-surface border border-default bg-surface-raised p-4 text-sm text-fg-secondary">
            {t("compare.notFound", { count: comparison.notFound.length })}
          </p>
        )}

        {compared.length > 0 ? (
          <>
            <LawComparison topics={topics} t={t} />
            <section className="space-y-4">
              <h2 className="mb-0 text-xl font-semibold text-fg-primary">
                {t("compare.taxTitle")}
              </h2>
              <PlaceComparison comparison={comparison} />
            </section>
          </>
        ) : (
          <p className="rounded-surface border border-default bg-surface-base p-6 text-fg-secondary">
            {t("compare.empty")}
          </p>
        )}

        <SourceList sources={comparison.sources} t={t} />
      </div>
    </PageLayout>
  );
}
