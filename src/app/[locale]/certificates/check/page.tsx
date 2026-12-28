import { getTranslations, setRequestLocale } from "next-intl/server";
import CheckCode from "@/components/certificates/check-code";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  return { title: t("checkTitle") };
}

export default async function CheckPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  return (
    <PageLayout kicker={t("title")} title={t("checkTitle")}>
      <div className="max-w-xl">
        <CheckCode />
      </div>
    </PageLayout>
  );
}
