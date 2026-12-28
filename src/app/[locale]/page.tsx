import { getTranslations, setRequestLocale } from "next-intl/server";
import FullBleed from "@/components/site/full-bleed";
import StartNeeds, { HelpLink } from "@/components/site/start-needs";
import SupportSolon from "@/components/site/support-solon";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { PHOTOS } from "@/lib/content/photos";
import { startPlaces } from "@/lib/government/start";

/** What needs no office, and where it is; who helps depends on where the reader lives. */
const WITHOUT = [
  { key: "help", href: null },
  { key: "certificates", href: "/certificates" },
  { key: "decide", href: "/decide" },
] as const;

/**
 * The front door: what does this person need? They say it or press it. Below,
 * what works without an office, and the way to change a rule that is in the way.
 * How groups decide has its own page, /decide.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Start" });
  const places = startPlaces(locale);
  const card =
    "flex h-full flex-col gap-2 rounded-surface border border-default bg-surface-base p-6 hover:border-strong";
  return (
    <main>
      <section className="section-shell py-12 sm:py-20">
        <div className="max-w-3xl space-y-8">
          <div className="space-y-4">
            <h1 className="headline text-5xl text-fg-primary sm:text-6xl">{t("title")}</h1>
            <p className="max-w-xl text-lg text-fg-secondary">{t("lead")}</p>
          </div>
          <StartNeeds places={places} />
        </div>
      </section>

      <section className="border-t border-subtle band py-section">
        <div className="section-shell">
          <h2 className="headline text-4xl text-fg-primary">{t("without.title")}</h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {WITHOUT.map(({ key, href }) => {
              const words = (
                <>
                  <span className="text-xl font-semibold text-fg-primary">
                    {t(`without.${key}.title`)}
                  </span>
                  <span className="text-base text-fg-secondary">{t(`without.${key}.body`)}</span>
                </>
              );
              return (
                <li key={key}>
                  {href ? (
                    <Link href={href} className={card}>
                      {words}
                    </Link>
                  ) : (
                    <HelpLink places={places} className={card}>
                      {words}
                    </HelpLink>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <FullBleed photo={PHOTOS.earthAtNight} position="center 70%">
        <div className="max-w-3xl">
          <h2 className="headline text-4xl sm:text-5xl lg:text-6xl">{t("rule.title")}</h2>
          <p className="mt-6 max-w-xl text-lg text-fg-primary">{t("rule.body")}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/change" className="btn-frame-accent">
              {t("rule.change")}
            </Link>
            <Link href="/law" className="btn-frame">
              {t("rule.find")}
            </Link>
          </div>
        </div>
      </FullBleed>

      <section className="section-shell py-section">
        <div className="max-w-xl">
          <SupportSolon />
        </div>
      </section>
    </main>
  );
}
