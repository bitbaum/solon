import { getTranslations, setRequestLocale } from "next-intl/server";
import FullBleed from "@/components/site/full-bleed";
import { StartAsk, StartTiles, StartWithout } from "@/components/site/start-needs";
import SupportSolon from "@/components/site/support-solon";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { PHOTOS } from "@/lib/content/photos";
import { startPlaces } from "@/lib/government/start";

/**
 * The front door: the Earth, and one question. A person says what they need or
 * presses it. Below, what people do among themselves without an office, and the
 * way to change a rule that is in the way. How groups decide has its own page,
 * /decide.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Start" });
  const places = startPlaces(locale);
  return (
    <main>
      <FullBleed photo={PHOTOS.earthAtNight} priority under position="center 70%">
        <div className="rise grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end xl:gap-24">
          <div className="min-w-0 max-w-3xl space-y-7">
            <h1 className="headline-caps text-5xl sm:text-6xl xl:text-8xl">{t("title")}</h1>
            <p className="max-w-xl text-lg text-fg-primary sm:text-xl">{t("lead")}</p>
            <StartAsk places={places} />
          </div>
          <div className="hidden lg:block">
            <StartTiles places={places} />
          </div>
        </div>
      </FullBleed>

      {/* On a phone the buttons follow the photograph: behind so many it would be stretched to a blur. */}
      <section className="section-shell py-8 lg:hidden">
        <StartTiles places={places} />
      </section>

      <section className="band py-section">
        <div className="section-shell">
          <h2 className="headline-caps max-w-3xl text-4xl text-fg-primary sm:text-5xl lg:text-6xl">
            {t("without.title")}
          </h2>
          <StartWithout places={places} />
        </div>
      </section>

      <FullBleed photo={PHOTOS.landsgemeinde} position="center 65%" daylight>
        <div className="max-w-3xl">
          <h2 className="headline-caps text-4xl sm:text-5xl lg:text-6xl">{t("rule.title")}</h2>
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
