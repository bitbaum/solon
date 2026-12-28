import { getTranslations, setRequestLocale } from "next-intl/server";
import { BIG } from "@/components/certificates/look";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { matching } from "@/lib/certificates/rules";
import { openKinds } from "@/lib/certificates/store";
import { wishPath } from "@/lib/certificates/wish";
import { db } from "@/lib/db/client";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type Search = Promise<{ q?: string | string[] }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  return { title: t("do.get") };
}

/** Everything somebody can ask for, what they said they want first. */
export default async function GetPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const { q } = await searchParams;
  const wanted = (Array.isArray(q) ? q[0] : q)?.slice(0, 120).trim() ?? "";
  const t = await getTranslations({ locale, namespace: "Certificates" });
  const all = await openKinds(db);
  const found = wanted ? all.filter((k) => matching(wanted, k.title)) : [];
  const rest = all.filter((k) => !found.includes(k));
  return (
    <PageLayout kicker={t("title")} title={t("do.get")}>
      <div className="max-w-xl space-y-8">
        {wanted && found.length === 0 && all.length > 0 && (
          <p className="text-lg text-fg-primary [overflow-wrap:anywhere]">
            {t("notFound", { what: wanted })}
          </p>
        )}
        {all.length === 0 ? (
          <>
            <p className="text-lg text-fg-primary">{t("none")}</p>
            <Link href={wishPath({ want: "give" })} className={`btn-primary ${BIG}`}>
              {t("do.give")}
            </Link>
          </>
        ) : (
          <ul className="space-y-3" data-kinds>
            {[...found, ...rest].map((k) => (
              <li key={k.id}>
                <Link
                  href={`/certificates/get/${k.id}`}
                  className="block min-h-14 rounded-surface border border-default bg-surface-base p-5 hover:bg-surface-raised"
                >
                  <span className="block text-lg font-semibold text-fg-primary [overflow-wrap:anywhere]">
                    {k.title}
                  </span>
                  <span className="block text-base text-fg-secondary [overflow-wrap:anywhere]">
                    {k.by.name} · {k.price}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageLayout>
  );
}
