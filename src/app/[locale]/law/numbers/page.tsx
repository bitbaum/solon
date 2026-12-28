import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import LawNumbers from "@/components/law/law-numbers";
import { db } from "@/lib/db/client";
import { lawNumbersNow } from "@/lib/law/numbers";

/** The place shown before a reader picks one: the first whose whole law was read. */
const FIRST_PLACE = "li";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{ place?: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "LawNumbers" });
  return { title: t("title"), description: t("metaDescription") };
}

/** How many laws a place has, how long they are, and what comparing places says about it. */
export default async function LawNumbersPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const { place } = await searchParams;
  const places = await lawNumbersNow(db);
  const chosen =
    places.find((p) => p.authority === place) ??
    places.find((p) => p.authority === FIRST_PLACE) ??
    places[0] ??
    null;
  return (
    <LawNumbers
      places={places}
      chosen={chosen}
      locale={locale}
      action={getPathname({ href: "/law/numbers", locale })}
    />
  );
}
