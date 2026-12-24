import { getTranslations, setRequestLocale } from "next-intl/server";
import ProfileForm, { DeleteProfile } from "@/components/people/profile-form";
import { personHref } from "@/components/people/person-links";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { Link, redirect } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { PROFILES_PER_ACCOUNT } from "@/lib/people/owner";
import { ownProfiles } from "@/lib/people/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Profiles",
  });
  return { title: t("title"), robots: { index: false } };
}

/**
 * The names a person speaks under (design:
 * docs/design/2026-12-profiles-and-heteronyms.md): the only page that shows
 * them together, and only to the person they belong to.
 */
export default async function ProfilesPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const session = await auth();
  if (!session)
    return redirect({ href: { pathname: "/sign-in", query: { from: "/profiles" } }, locale });
  const t = await getTranslations({ locale, namespace: "Profiles" });
  const own = await ownProfiles(db, placesConfig, session.accountId, locale);
  return (
    <PageLayout title={t("title")} description={t("intro")}>
      <div className="max-w-3xl space-y-10">
        {own.length > 0 && (
          <ul className="space-y-4">
            {own.map((p) => (
              <li
                key={p.id}
                className="space-y-4 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
              >
                <div>
                  <h2 className="headline text-2xl text-fg-primary [overflow-wrap:anywhere]">
                    {p.name}
                  </h2>
                  <Link
                    href={personHref(p.handle)}
                    className="mt-1 inline-block text-sm text-fg-secondary underline"
                  >
                    {t("open")}
                  </Link>
                </div>
                {p.hidden && <p className="text-sm text-fg-primary">{t("hidden")}</p>}
                <Disclosure title={t("edit")}>
                  <ProfileForm profile={p} />
                </Disclosure>
                <Disclosure title={t("delete")}>
                  <p className="text-fg-secondary">{t("deleteText")}</p>
                  <DeleteProfile id={p.id} />
                </Disclosure>
              </li>
            ))}
          </ul>
        )}
        {own.length < PROFILES_PER_ACCOUNT && (
          // A new key after each one made, so the form comes back empty.
          <Disclosure key={own.length} title={t("new")} open={own.length === 0}>
            <ProfileForm />
          </Disclosure>
        )}
        <section className="space-y-3" aria-labelledby="known">
          <h2 id="known" className="headline text-2xl text-fg-primary">
            {t("known.title")}
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-fg-secondary">
            {(["public", "apart", "server", "style", "once"] as const).map((key) => (
              <li key={key}>{t(`known.${key}`)}</li>
            ))}
          </ul>
        </section>
      </div>
    </PageLayout>
  );
}
