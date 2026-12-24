import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import MyPlacesList from "@/components/places/my-places-list";
import PageLayout from "@/components/ui/page-layout";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "MyPlaces",
  });
  return { title: t("title"), robots: { index: false } };
}

/** What is new where you live and in the places you follow; the choice stays in the browser. */
export default async function MyPlacesPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "MyPlaces" });
  return (
    <PageLayout title={t("title")} description={t("intro")}>
      <div className="max-w-3xl space-y-8">
        <MyPlacesList />
        <p className="text-sm text-fg-tertiary">{t("private")}</p>
      </div>
    </PageLayout>
  );
}
