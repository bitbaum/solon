import { getTranslations, setRequestLocale } from "next-intl/server";
import QualityView from "@/components/statistics/quality-view";
import { toLocale } from "@/i18n/routing";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { loadQualityLog } from "@/lib/statistics/quality-log";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Statistics.checks" });
  return { title: t("title"), description: t("intro") };
}

/**
 * The quality log: how every figure on the statistics pages is checked, what
 * the checks hold back or mark today, and how well they do on planted mistakes.
 */
export default async function QualityPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const log = await loadQualityLog(db, placesConfig, locale);
  const t = await getTranslations({ locale, namespace: "Statistics" });
  return <QualityView log={log} locale={locale} t={t} />;
}
