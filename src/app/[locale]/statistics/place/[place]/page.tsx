import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PlaceCatalogueView from "@/components/statistics/place-catalogue-view";
import { toLocale } from "@/i18n/routing";
import { brand } from "@/lib/brand/brand";
import { placesConfig } from "@/lib/config/places";
import { GAPS } from "@/lib/config/statistics/gaps";
import { SERIES_NOTES } from "@/lib/config/statistics/series-notes";
import { db } from "@/lib/db/client";
import { gapPlaceName } from "@/lib/statistics/gap-places";
import { gapsAt, placeId } from "@/lib/statistics/gaps";
import { loadPlaceCatalogue, placeFromSegment } from "@/lib/statistics/place-catalogue";
import { placeLabels } from "@/lib/statistics/read";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; place: string }>;

/** What Solon holds for the place an address names, or null when it knows no such place. */
async function read(params: Params) {
  const { locale: raw, place: segment } = await params;
  const locale = toLocale(raw);
  const place = placeFromSegment(segment);
  if (!place) return null;
  const id = placeId(place);
  const catalogue = await loadPlaceCatalogue(db, placesConfig, SERIES_NOTES, place);
  const gaps = gapsAt(id, GAPS);
  if (!catalogue && gaps.length === 0) return null;
  const label = catalogue
    ? (await placeLabels(db, placesConfig, [catalogue.jurisdictionId], locale)).get(
        catalogue.jurisdictionId,
      )
    : undefined;
  return {
    locale,
    catalogue,
    gaps,
    name: label?.name ?? gapPlaceName(id, locale),
    code: label?.code ?? place.value,
  };
}

export async function generateMetadata({ params }: { params: Params }) {
  const found = await read(params);
  if (!found) return {};
  const t = await getTranslations({ locale: found.locale, namespace: "Statistics" });
  return {
    title: t("place.title", { place: found.name }),
    description: t("place.metaDescription", { place: found.name, brand: brand.name }),
  };
}

export default async function StatisticsPlacePage({ params }: { params: Params }) {
  const found = await read(params);
  if (!found) notFound();
  setRequestLocale(found.locale);
  const t = await getTranslations({ locale: found.locale, namespace: "Statistics" });
  return <PlaceCatalogueView {...found} offices={GAPS.offices} t={t} />;
}
