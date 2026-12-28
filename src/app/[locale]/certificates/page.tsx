import { getTranslations, setRequestLocale } from "next-intl/server";
import SayWish from "@/components/certificates/say-wish";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  return { title: t("title"), description: t("lead") };
}

/** Say or press what you want with a certificate (design: docs/design/2026-12-certificates.md). */
export default async function CertificatesPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  return (
    <PageLayout title={t("title")} description={t("lead")}>
      <div className="max-w-xl">
        <SayWish />
      </div>
    </PageLayout>
  );
}
