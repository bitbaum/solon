import { getTranslations, setRequestLocale } from "next-intl/server";
import AppMenu from "@/components/app/app-menu";
import SupportSolon from "@/components/site/support-solon";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { authEnabled } from "@/lib/auth";
import { startPlaces } from "@/lib/government/start";
import { HIRE_HREF, SITE_SECTIONS } from "@/lib/site-config";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Nav",
  });
  return { title: t("tabs.more"), robots: { index: false } };
}

/**
 * Behind "More" on a phone: what is the reader's own first, then every page of the site, one
 * section to open at a time. The same list as the footer and Find, which a phone does not show.
 */
export default async function MenuPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, site] = await Promise.all([
    getTranslations({ locale, namespace: "Nav" }),
    getTranslations({ locale, namespace: "Site" }),
  ]);
  return (
    <PageLayout title={t("tabs.more")}>
      <div className="grid gap-10 lg:grid-cols-2" data-app-menu>
        <AppMenu towns={startPlaces(locale)} authEnabled={authEnabled} />
        <nav aria-label={t("menu")} className="divide-y divide-subtle border-y border-subtle">
          {SITE_SECTIONS.map((section) => (
            <details key={section.key} name="section" className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-lg font-semibold text-fg-primary [&::-webkit-details-marker]:hidden">
                {site(`sections.${section.key}`)}
                <span
                  aria-hidden="true"
                  className="text-fg-tertiary transition-transform group-open:rotate-90 motion-reduce:transition-none"
                >
                  ›
                </span>
              </summary>
              <ul className="pb-3">
                {section.children.map((link) => (
                  <li key={link.key}>
                    <Link
                      href={link.href}
                      className="flex min-h-12 items-center pl-4 text-lg text-fg-secondary"
                    >
                      {site(`links.${link.key}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
        <div className="space-y-6">
          <Link href={HIRE_HREF} className="btn-frame w-full">
            {t("hire")}
          </Link>
          <SupportSolon variant="footer" />
        </div>
      </div>
    </PageLayout>
  );
}
