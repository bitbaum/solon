import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import FaultList from "@/components/law/fault-list";
import { db } from "@/lib/db/client";
import { FAULTS_PER_PAGE, LAW_FAULTS, LAW_QUESTIONS, placeFaults } from "@/lib/law/faults";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{ place?: string; page?: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "LawErrors" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

/** Every error found in the text of the law, by place, each beside the article it stands in. */
export default async function LawErrorsPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const query = await searchParams;
  const place = LAW_FAULTS.some((f) => f.authority === query.place) ? query.place! : null;
  const chosen = place ? LAW_FAULTS.filter((f) => f.authority === place) : LAW_FAULTS;
  const pages = Math.max(1, Math.ceil(chosen.length / FAULTS_PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1));
  const [faults, questions] = await Promise.all([
    placeFaults(db, chosen.slice((page - 1) * FAULTS_PER_PAGE, page * FAULTS_PER_PAGE)),
    placeFaults(db, page > 1 ? [] : LAW_QUESTIONS.filter((f) => !place || f.authority === place)),
  ]);
  return (
    <FaultList
      faults={faults}
      questions={questions}
      total={chosen.length}
      place={place}
      page={page}
      pages={pages}
      action={getPathname({ href: "/law/errors", locale })}
    />
  );
}
