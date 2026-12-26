import { getTranslations, setRequestLocale } from "next-intl/server";
import FileLink from "@/components/government/file-link";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { textIn } from "@/lib/config/services/types";
import { GOVERNMENTS, placePath } from "@/lib/government/governments";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Government",
  });
  return { title: t("where"), description: t("whereLead") };
}

/** Where do you live? The nearest government's page has every level above it too. */
export default async function GovernmentsPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Government" });
  return (
    <PageLayout title={t("where")} description={t("whereLead")}>
      <div className="max-w-3xl space-y-10">
        <ul className="grid gap-3 sm:grid-cols-2">
          {GOVERNMENTS.map((g) => (
            <li key={g.id}>
              <Link
                href={placePath(g)}
                className="flex h-full min-h-11 flex-col gap-1 rounded-surface border border-default bg-surface-base p-5 hover:border-strong"
              >
                <span className="text-lg font-semibold text-fg-primary">
                  {textIn(g.place, locale)}
                </span>
                <span className="text-sm text-fg-secondary">{textIn(g.hint, locale)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <FileLink />
      </div>
    </PageLayout>
  );
}
