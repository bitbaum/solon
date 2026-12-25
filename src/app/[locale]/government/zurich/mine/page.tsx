import { getTranslations, setRequestLocale } from "next-intl/server";
import MyGovernment from "@/components/government/my-government";
import { BackToAll } from "@/components/government/process-list";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Government.mine",
  });
  return { title: t("title"), description: t("lead"), robots: { index: false } };
}

/** The reader's own file, read from their browser; the server knows nothing of it. */
export default async function MyGovernmentPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Government.mine" });
  return (
    <PageLayout title={t("title")} description={t("lead")}>
      <BackToAll />
      <div className="mt-6">
        <MyGovernment />
      </div>
    </PageLayout>
  );
}
