import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import ProgrammeStart from "@/components/law/programme-start";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { authorityOf } from "@/lib/law/places";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type SearchParams = Promise<{ for?: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({ locale: toLocale((await params).locale), namespace: "Reform" });
  return { title: t("metaTitle"), robots: { index: false } };
}

/**
 * Start a reform programme for a place: one sentence that says the aim. The
 * address carries the place, and the sentence is kept in the tab, so signing
 * in on the way comes back to the same screen with the same words.
 */
export default async function NewProgrammePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Reform" });
  const wanted = (await searchParams).for;
  const target = wanted ? authorityOf(wanted) : undefined;
  const shell = "section-shell py-section-tight max-md:pt-6";

  if (!target || target.models) {
    return (
      <main className={shell}>
        <div className="max-w-2xl space-y-8">
          <div className="space-y-4">
            <p className="kicker">{t("label")}</p>
            <h1 className="headline text-4xl sm:text-5xl">{t("start.pickTitle")}</h1>
            <p className="text-lg text-fg-secondary">{t("start.pickLead")}</p>
          </div>
          <Link href="/law" className="btn-primary min-h-12 w-full sm:w-auto">
            {t("start.pickButton")}
          </Link>
        </div>
      </main>
    );
  }

  const place = authorityName(await loadAuthorityNames(locale), target.key);
  const session = await auth().catch(() => null);
  return (
    <main className={shell}>
      <div className="max-w-2xl space-y-10">
        <div className="space-y-4">
          <p className="kicker">{t("label")}</p>
          <h1 className="headline text-4xl sm:text-5xl">{t("start.title", { place })}</h1>
          <p className="text-lg text-fg-secondary">{t("start.lead", { place })}</p>
        </div>
        <ProgrammeStart
          authority={target.key}
          place={place}
          signedIn={Boolean(session)}
          signInHref={entryHref("sign-in", locale, `/law/programmes/new?for=${target.key}`)}
        />
        <p className="text-sm text-fg-tertiary">{t("notLaw", { place })}</p>
        <p className="text-sm">
          <Link href={`/law/place/${target.key}`} className="text-fg-secondary underline">
            {t("placeLaw", { place })}
          </Link>
        </p>
      </div>
    </main>
  );
}
