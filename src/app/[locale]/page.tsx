import { getTranslations, setRequestLocale } from "next-intl/server";
import AudienceTile from "@/components/site/audience-tile";
import FullBleed from "@/components/site/full-bleed";
import SupportSolon from "@/components/site/support-solon";
import OpenAtHome from "@/components/app/open-at-home";
import WhereYouLive from "@/components/site/where-you-live";
import WithoutOffice from "@/components/site/without-office";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { PHOTOS } from "@/lib/content/photos";
import { sharedTowns, startPlaces, withoutOffice } from "@/lib/government/start";

/** What everything else here stands on: the way in for whoever came to look something up. */
const BASE = [
  { key: "law", href: "/law" },
  { key: "places", href: "/places" },
  { key: "numbers", href: "/statistics" },
  { key: "ways", href: "/governance" },
] as const;

/**
 * The front door of all of Solon: the Earth, one question, and three things to
 * do here. "What do you need?" is asked on the page of the place a person
 * lives in (/zurich, /places/…), because only there does it have an answer.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Front" });
  return (
    <main>
      <OpenAtHome towns={startPlaces(locale)} />
      <FullBleed photo={PHOTOS.earthAtNight} priority under position="center 70%">
        <div className="rise max-w-5xl">
          <h1 className="headline-caps text-5xl sm:text-6xl xl:text-8xl">{t("title")}</h1>
          <p className="mt-7 max-w-2xl text-lg text-fg-primary sm:text-xl">{t("lead")}</p>
          <h2 id="where" className="headline mt-10 scroll-mt-32 text-2xl text-fg-primary">
            {t("where")}
          </h2>
          <div className="mt-4">
            <WhereYouLive places={startPlaces(locale)} shared={sharedTowns(locale)} />
          </div>
        </div>
      </FullBleed>

      <section className="grid lg:grid-cols-3">
        <AudienceTile
          title={t("doors.get.title")}
          body={t("doors.get.body")}
          photo={PHOTOS.city}
          href="#where"
          more={t("go")}
        />
        <AudienceTile
          title={t("doors.change.title")}
          body={t("doors.change.body")}
          photo={PHOTOS.landsgemeinde}
          position="center 65%"
          href="/change"
          more={t("more")}
        />
        <AudienceTile
          title={t("doors.own.title")}
          body={t("doors.own.body")}
          photo={PHOTOS.assemblySeated}
          href="#without-office"
          more={t("more")}
        />
      </section>

      <WithoutOffice cards={withoutOffice(null)} />

      <section className="section-shell grid gap-12 py-section lg:grid-cols-2" data-base>
        <div>
          <h2 className="headline text-3xl text-fg-primary">{t("under")}</h2>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {BASE.map(({ key, href }) => (
              <li key={key}>
                <Link href={href} className="btn-secondary min-h-14 w-full text-lg">
                  {t(`base.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <SupportSolon />
      </section>
    </main>
  );
}
