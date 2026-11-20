import { and, eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import CompareIndex from "@/components/places/compare-index";
import { placesConfig } from "@/lib/config/places";
import { COMPARE_SUGGESTIONS } from "@/lib/config/places/compare-suggestions";
import { COUNTRY_SCHEME } from "@/lib/config/places/identifier-schemes";
import { REGISTER_POLICY_DEFAULTS } from "@/lib/config/places/policies";
import { db } from "@/lib/db/client";
import { jurisdictions } from "@/lib/db/places-schema";
import { findPlaceByIdentifier } from "@/lib/places/by-identifier";
import { loadComparison } from "@/lib/places/compare";
import { loadLawTopics } from "@/lib/places/compare-law";
import { comparedPaths } from "@/lib/places/compare-request";
import { regionFromLanguages } from "@/lib/places/locate";
import { placeLabels } from "@/lib/statistics/read";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{ p?: string | string[] }>;

const today = () => new Date().toISOString().slice(0, 10);

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Places" });
  return { title: t("compare.metaTitle"), description: t("compare.metaDescription") };
}

/** The suggested places that the register holds, named in the reader's language. */
async function suggestions(locale: string) {
  const rows = await db
    .select({ id: jurisdictions.id, slugPath: jurisdictions.slugPath })
    .from(jurisdictions)
    .where(
      and(
        inArray(jurisdictions.slugPath, [...COMPARE_SUGGESTIONS]),
        eq(jurisdictions.origin, "state"),
      ),
    );
  const labels = await placeLabels(
    db,
    placesConfig,
    rows.map((r) => r.id),
    locale,
  );
  return COMPARE_SUGGESTIONS.flatMap((path) => {
    const row = rows.find((r) => r.slugPath === path);
    const label = row ? labels.get(row.id) : undefined;
    return label ? [{ slugPath: path, name: label.name }] : [];
  });
}

/**
 * Places side by side (design §9.2): what the law says on each coded topic and
 * how it is reported to be enforced, then what tax would cost. With no place in
 * the link, the reader's own country is guessed from their languages and shown
 * as a guess; the picker replaces it with where they are, on their device. The
 * estimate runs in the browser; no income and no position reaches here.
 */
export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const { p } = await searchParams;
  const limit = REGISTER_POLICY_DEFAULTS.compareLimit;
  const on = today();
  let slugPaths = comparedPaths(p, limit);
  let guessed = false;
  if (slugPaths.length === 0) {
    const region = regionFromLanguages((await headers()).get("accept-language"));
    const path = region
      ? await findPlaceByIdentifier(db, { scheme: COUNTRY_SCHEME, value: region }, on)
      : null;
    if (path) {
      slugPaths = [path];
      guessed = true;
    }
  }

  const [comparison, suggested] = await Promise.all([
    loadComparison(db, placesConfig, slugPaths, on, locale),
    suggestions(locale),
  ]);
  const topics = await loadLawTopics(db, placesConfig, comparison.columns, locale);
  const t = await getTranslations({ locale, namespace: "Places" });
  return (
    <CompareIndex
      comparison={comparison}
      topics={topics}
      limit={limit}
      guessed={guessed}
      suggestions={suggested}
      t={t}
    />
  );
}
