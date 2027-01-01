import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HelpNote, NeedRows } from "@/components/government/help-list";
import { BackToAll } from "@/components/government/process-list";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { textIn } from "@/lib/config/services/types";
import { governmentOf, placePath } from "@/lib/government/governments";
import { needsOf, needView, helpReadOn } from "@/lib/government/help";

type Params = Promise<{ locale: string; place: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: asked, place } = await params;
  const locale = toLocale(asked);
  const government = governmentOf(place);
  if (!government) return {};
  const t = await getTranslations({ locale, namespace: "Government" });
  return {
    title: `${t("help.title")}: ${textIn(government.place, locale)}`,
    description: t("help.lead"),
  };
}

/** Everything somebody may need help with here, each on its own short page. */
export default async function HelpPage({ params }: { params: Params }) {
  const { locale: asked, place } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const government = governmentOf(place);
  if (!government) notFound();
  const name = textIn(government.place, locale);
  const t = await getTranslations({ locale, namespace: "Government" });
  const needs = needsOf(government).map((n) => needView(n, locale, government));
  return (
    <PageLayout kicker={name} title={t("help.title")} description={t("help.lead")}>
      <div className="max-w-3xl space-y-10">
        <BackToAll place={{ href: placePath(government), name }} />
        <NeedRows needs={needs} />
        <HelpNote readOn={helpReadOn(government)} />
      </div>
    </PageLayout>
  );
}
