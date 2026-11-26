import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import VotesView from "@/components/places/votes-view";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Places" });
  return { title: t("votes.title"), description: t("votes.intro") };
}

/** Every Swiss federal popular vote Solon holds, newest first, each leading to its communes. */
export default async function VotesPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Places" });
  return <VotesView locale={locale} t={t} />;
}
