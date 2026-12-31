import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageLayout from "@/components/ui/page-layout";
import CompareRows from "@/components/wants/compare-rows";
import { toLocale } from "@/i18n/routing";
import { COMPARED, comparedTown, compareTowns, townName } from "@/lib/wants/compare";

type Params = Promise<{ locale: string; town: string; other: string }>;

export const generateStaticParams = () =>
  COMPARED.flatMap((a) =>
    COMPARED.filter((b) => b !== a).map((b) => ({ town: a.slug, other: b.slug })),
  );

function both(town: string, other: string) {
  const a = comparedTown(town);
  const b = comparedTown(other);
  return a && b && a !== b ? ([a, b] as const) : null;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: asked, town, other } = await params;
  const locale = toLocale(asked);
  const found = both(town, other);
  if (!found) return {};
  const t = await getTranslations({ locale, namespace: "Wants" });
  const [a, b] = found.map((x) => townName(x, locale)) as [string, string];
  return { title: t("compareTitle", { a, b }), description: t("compareLead") };
}

/** Two towns, the same wants: what each has, what it says it costs, and what residents found. */
export default async function ComparePage({ params }: { params: Params }) {
  const { locale: asked, town, other } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const found = both(town, other);
  if (!found) notFound();
  const [a, b] = found;
  const t = await getTranslations({ locale, namespace: "Wants" });
  const names = [townName(a, locale), townName(b, locale)] as const;
  return (
    <PageLayout
      kicker={t("compare")}
      title={t("compareTitle", { a: names[0], b: names[1] })}
      description={t("compareLead")}
    >
      <CompareRows
        towns={[
          { slug: a.slug, name: names[0], currency: a.currency },
          { slug: b.slug, name: names[1], currency: b.currency },
        ]}
        doors={compareTowns(a, b, locale)}
      />
    </PageLayout>
  );
}
