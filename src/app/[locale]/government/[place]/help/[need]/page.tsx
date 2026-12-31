import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HelperList, HelpNote } from "@/components/government/help-list";
import { BackToAll, ProcessList } from "@/components/government/process-list";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { textIn } from "@/lib/config/services/types";
import { governmentOf, placePath } from "@/lib/government/governments";
import { dangerLine, helpPath, needIn, needView, helpReadOn } from "@/lib/government/help";

type Params = Promise<{ locale: string; place: string; need: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: asked, place, need } = await params;
  const locale = toLocale(asked);
  const government = governmentOf(place);
  const found = government && needIn(government, need);
  if (!found) return {};
  return {
    title: `${textIn(found.need.title, locale)}: ${textIn(government.place, locale)}`,
    description: found.helpers.map((h) => h.name).join(", "),
  };
}

/** One need: the organisations that help today first, then what the authorities owe. */
export default async function NeedPage({ params }: { params: Params }) {
  const { locale: asked, place, need: id } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const government = governmentOf(place);
  const found = government && needIn(government, id);
  if (!found) notFound();
  const name = textIn(government.place, locale);
  const t = await getTranslations({ locale, namespace: "Government" });
  const need = needView(found, locale, government);
  const danger = dangerLine(government, need.id, locale);
  return (
    <PageLayout kicker={name} title={need.title}>
      <div className="max-w-3xl space-y-10" data-need={need.id}>
        {danger && (
          <a
            href={`tel:${government.help.police}`}
            className="btn-primary min-h-14 w-full text-lg"
            data-danger
          >
            {danger}
          </a>
        )}
        <HelperList helpers={need.helpers} />
        {need.tasks.length > 0 && (
          <section className="space-y-3" aria-labelledby="need-official">
            <h2 id="need-official" className="headline text-2xl text-fg-primary">
              {t("help.official")}
            </h2>
            <ProcessList tasks={need.tasks} />
          </section>
        )}
        <div className="flex flex-wrap gap-x-5">
          <BackToAll place={{ href: placePath(government), name }} />
          <Link
            href={helpPath(government)}
            className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
          >
            {t("help.title")}
          </Link>
        </div>
        <HelpNote readOn={helpReadOn(government)} />
      </div>
    </PageLayout>
  );
}
