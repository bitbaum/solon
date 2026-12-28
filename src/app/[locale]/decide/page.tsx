import { useTranslations } from "next-intl";
import { DATA_CAPABILITY_ROADMAP } from "@/lib/content/capabilities";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { toLocale } from "@/i18n/routing";
import { use } from "react";
import { Link } from "@/i18n/navigation";
import FullBleed from "@/components/site/full-bleed";
import { MethodLab } from "@/components/learn/method-lab";
import Atlas from "@/components/atlas/atlas";
import { PHOTOS } from "@/lib/content/photos";
import AudienceTile from "@/components/site/audience-tile";
import Problems from "@/components/site/problems";
import { USE_CASES, type UseCase } from "@/lib/content/use-cases";
import { HIRE_HREF } from "@/lib/site-config";

/**
 * How groups decide here. A visitor should leave knowing four things: the law is open
 * here to read and question, Solon runs how a group decides, it keeps that in
 * the open, and they can have it run for them.
 * Right after "how it works" comes what it solves, in concrete cases.
 * Each section makes one of those points and offers one way forward. Every
 * sentence lives in messages/<locale>.json under `Home`.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Site.links",
  });
  return { title: t("decide") };
}

export default function Decide({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(toLocale(use(params).locale));
  const t = useTranslations("Home");
  const tc = useTranslations("HomeChange");
  const links = useTranslations("Site.links");

  return (
    <main>
      <FullBleed photo={PHOTOS.earthAtNight} priority under position="center 70%">
        <div className="rise max-w-4xl">
          <div className="kicker">{t("hero.kicker")}</div>
          <h1 className="headline-caps mt-5 text-5xl sm:text-6xl lg:text-8xl">
            {t("hero.line1")}
            <br />
            {t("hero.line2")}
          </h1>
          <p className="mt-7 max-w-xl text-lg text-fg-primary sm:text-xl">{t("hero.lede")}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/change" className="btn-frame-accent">
              {t("hero.change")}
            </Link>
            <Link href="/law" className="btn-frame">
              {t("hero.law")}
            </Link>
          </div>
        </div>
      </FullBleed>

      <section className="section-shell py-section">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <div className="kicker">{t("law.kicker")}</div>
            <h2 className="headline-caps mt-5 text-4xl sm:text-5xl">{t("law.title")}</h2>
            <p className="mt-6 text-lg text-fg-secondary">{t("law.body")}</p>
            <p className="mt-6 text-sm text-fg-tertiary">{t("law.next")}</p>
            <div className="mt-9 grid gap-3 sm:max-w-md sm:grid-cols-2">
              <Link href="/law" className="btn-frame">
                {t("law.find")}
              </Link>
              <Link href="/law/ask" className="btn-frame">
                {t("law.ask")}
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-xl min-w-0">
            <Atlas mode="preview" />
          </div>
        </div>
      </section>

      <section className="border-t border-subtle band py-section">
        <div className="section-shell">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <div className="kicker">{t("data.kicker")}</div>
              <h2 className="headline-caps mt-5 text-4xl sm:text-5xl">{t("data.title")}</h2>
              <p className="mt-6 text-lg text-fg-secondary">{t("data.body")}</p>
              <p className="mt-6 text-sm text-fg-tertiary">
                {t("data.note")}{" "}
                <Link
                  href={`/roadmap#${DATA_CAPABILITY_ROADMAP.placeGapReport}`}
                  className="underline underline-offset-4 hover:text-fg-primary"
                >
                  {links("roadmap")}
                </Link>
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/statistics/why" className="btn-frame">
                  {t("data.why")}
                </Link>
                <Link href="/statistics" className="btn-frame">
                  {t("data.stats")}
                </Link>
              </div>
            </div>
            <dl className="min-w-0 self-start divide-y divide-subtle border-y border-subtle">
              {(["governed", "doing", "missing"] as const).map((key) => (
                <div key={key} className="py-6">
                  <dt className="font-semibold text-fg-primary">{t(`data.points.${key}.name`)}</dt>
                  <dd className="mt-2 text-fg-secondary">{t(`data.points.${key}.body`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <FullBleed photo={PHOTOS.landsgemeinde} position="center 65%" daylight>
        <div className="max-w-3xl">
          <div className="kicker">{t("roots.kicker")}</div>
          <h2 className="headline-caps mt-5 text-4xl sm:text-5xl lg:text-6xl">
            {t("roots.title")}
          </h2>
          <p className="mt-6 max-w-xl text-lg text-fg-primary">{t("roots.body")}</p>
          <div className="mt-9">
            <Link href="/governance/ideas" className="btn-frame">
              {t("roots.cta")}
            </Link>
          </div>
        </div>
      </FullBleed>

      <section className="border-t border-subtle py-section">
        <div className="section-shell">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <div className="kicker">{tc("kicker")}</div>
              <h2 className="headline-caps mt-5 text-4xl sm:text-5xl">{tc("title")}</h2>
              <p className="mt-6 text-lg text-fg-secondary">{tc("body")}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/places/proposed" className="btn-frame">
                  {tc("proposed")}
                </Link>
                <Link href="/places/births" className="btn-frame">
                  {tc("births")}
                </Link>
              </div>
            </div>
            <dl className="min-w-0 self-start divide-y divide-subtle border-y border-subtle">
              {(["history", "papers", "groups"] as const).map((key) => (
                <div key={key} className="py-6">
                  <dt className="font-semibold text-fg-primary">{tc(`points.${key}.name`)}</dt>
                  <dd className="mt-2 text-fg-secondary">{tc(`points.${key}.body`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="how" className="section-shell py-section">
        <div className="kicker">{t("how.kicker")}</div>
        <h2 className="headline-caps mt-5 max-w-3xl text-4xl sm:text-5xl">{t("how.title")}</h2>
        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {(["propose", "decide", "carryOut"] as const).map((step, i) => (
            <li key={step} className="border-t border-strong pt-6">
              <div className="font-mono text-sm text-fg-tertiary">0{i + 1}</div>
              <h3 className="headline-caps mt-4 text-2xl">{t(`how.${step}.title`)}</h3>
              <p className="mt-4 text-base leading-relaxed text-fg-secondary">
                {t(`how.${step}.body`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <Problems />

      <section className="border-t border-subtle band py-section">
        <div className="section-shell">
          <div className="grid gap-10 lg:grid-cols-5 lg:gap-16">
            <div className="min-w-0 lg:col-span-2">
              <div className="kicker">{t("rules.kicker")}</div>
              <h2 className="headline-caps mt-5 text-4xl sm:text-5xl">{t("rules.title")}</h2>
              <p className="mt-6 text-lg text-fg-secondary">{t("rules.body")}</p>
              <div className="mt-9">
                <Link href="/governance/methods" className="btn-frame">
                  {t("rules.cta")}
                </Link>
              </div>
            </div>
            {/* min-w-0: the lab's table is wider than a phone and scrolls inside
                its own box — without this the grid column grows to fit it and
                the whole page scrolls sideways. */}
            <div className="min-w-0 rounded-surface border border-default bg-surface-base p-5 sm:p-7 lg:col-span-3">
              <MethodLab />
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell py-section">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <div className="kicker">{t("agent.kicker")}</div>
            <h2 className="headline-caps mt-5 text-4xl sm:text-5xl">{t("agent.title")}</h2>
            <p className="mt-6 text-lg text-fg-secondary">{t("agent.body")}</p>
            <p className="mt-6 text-sm text-fg-tertiary">{t("agent.note")}</p>
          </div>
          <ul className="divide-y divide-subtle border-y border-subtle">
            {(["writes", "informs", "money", "explains"] as const).map((duty) => (
              <li key={duty} className="py-6">
                <h3 className="text-lg font-semibold text-fg-primary">
                  {t(`agent.${duty}.title`)}
                </h3>
                <p className="mt-2 text-fg-secondary">{t(`agent.${duty}.body`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-subtle py-section">
        <div className="section-shell">
          <div className="kicker">{t("audiences.kicker")}</div>
          <h2 className="headline-caps mt-5 max-w-3xl text-4xl sm:text-5xl">
            {t("audiences.title")}
          </h2>
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {HOME_AUDIENCES.map((u) => (
              <AudienceTile
                key={u.key}
                title={t(`audiences.${u.key}.title`)}
                body={t(`audiences.${u.key}.body`)}
                photo={u.photo}
                position={u.position}
                href={`/for/${u.slug}`}
                more={t("audiences.more")}
              />
            ))}
          </div>
          <div className="mt-10">
            <Link href="/for" className="btn-frame">
              {t("audiences.all")}
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-subtle band py-section">
        <div className="section-shell">
          <div className="kicker">{t("trust.kicker")}</div>
          <h2 className="headline-caps mt-5 max-w-3xl text-4xl sm:text-5xl">{t("trust.title")}</h2>
          <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {(["record", "grows", "money", "proof"] as const).map((p) => (
              <div key={p} className="border-t border-strong pt-6">
                <h3 className="text-lg font-semibold text-fg-primary">{t(`trust.${p}.title`)}</h3>
                <p className="mt-3 text-fg-secondary">{t(`trust.${p}.body`)}</p>
              </div>
            ))}
          </div>
          <div className="mt-14">
            <Link href="/security" className="btn-frame">
              {t("trust.cta")}
            </Link>
          </div>
        </div>
      </section>

      <FullBleed photo={PHOTOS.mountainValley} position="center 60%" daylight>
        <div className="max-w-3xl">
          <div className="kicker">{t("hire.kicker")}</div>
          <h2 className="headline-caps mt-5 text-4xl sm:text-5xl lg:text-6xl">{t("hire.title")}</h2>
          <p className="mt-6 max-w-xl text-lg text-fg-primary">{t("hire.body")}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href={HIRE_HREF} className="btn-frame">
              {t("hire.talk")}
            </Link>
            <Link href="/orgs/new" className="btn-frame">
              {t("hire.own")}
            </Link>
          </div>
        </div>
      </FullBleed>
    </main>
  );
}

/** The four groups the front page shows; network states and the comparison live on /for. */
const HOME_AUDIENCES = USE_CASES.filter(
  (u): u is UseCase & { key: "companies" | "towns" | "associations" | "communities" } =>
    u.key !== "networkStates",
);
