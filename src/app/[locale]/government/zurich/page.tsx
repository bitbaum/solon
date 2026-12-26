import { getTranslations, setRequestLocale } from "next-intl/server";
import FileLink from "@/components/government/file-link";
import GovernmentFinder from "@/components/government/government-finder";
import OfficeList from "@/components/government/office-list";
import { EventList, ProcessList } from "@/components/government/process-list";
import { ServiceList } from "@/components/government/service-list";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { DIRECTORY_PAGE, REGISTER_PAGE } from "@/lib/config/services/zurich/parse";
import {
  eventViews,
  officesByLevel,
  processesByTopic,
  servicesByTopic,
  ZURICH_OFFICES,
  ZURICH_READ_ON,
  ZURICH_SERVICES,
} from "@/lib/government/zurich";
import { CONTACT_EMAIL } from "@/lib/site-config";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const t = await getTranslations({
    locale: toLocale((await params).locale),
    namespace: "Government",
  });
  return { title: t("title"), description: t("lead") };
}

/** Zürich's authorities in one place (docs/design/2026-12-zurich-government.md). */
export default async function ZurichGovernmentPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Government" });
  const out = "underline underline-offset-4";
  return (
    <PageLayout title={t("title")} description={t("lead")}>
      <div className="max-w-3xl space-y-10">
        <GovernmentFinder />
        <FileLink />
        <section className="space-y-3" aria-labelledby="gov-life">
          <h2 id="gov-life" className="headline text-2xl text-fg-primary">
            {t("life")}
          </h2>
          <EventList events={eventViews(locale)} />
        </section>
        <section className="space-y-3" aria-labelledby="gov-do">
          <h2 id="gov-do" className="headline text-2xl text-fg-primary">
            {t("all")}
          </h2>
          {processesByTopic(locale).map(({ topic, tasks }) => (
            <Disclosure
              key={topic}
              title={t(`topic.${topic}`)}
              hint={tasks.map((task) => task.title).join(" · ")}
            >
              <ProcessList tasks={tasks} />
            </Disclosure>
          ))}
        </section>
        <Disclosure title={t("browse", { count: ZURICH_SERVICES.length })} hint={t("browseHint")}>
          <div className="space-y-3">
            {servicesByTopic(locale).map(({ topic, services }) => (
              <Disclosure key={topic} title={<span lang="de">{topic}</span>} hint={services.length}>
                <ServiceList services={services} />
              </Disclosure>
            ))}
          </div>
        </Disclosure>
        <Disclosure
          title={t("browseOffices")}
          hint={t("allOffices", { count: ZURICH_OFFICES.length })}
        >
          <div className="space-y-3">
            {officesByLevel().map(({ level, offices }) => (
              <Disclosure key={level} title={t(`level.${level}`)} hint={offices.length}>
                <OfficeList offices={offices} />
              </Disclosure>
            ))}
          </div>
        </Disclosure>
        <Disclosure title={t("digital.title")}>
          <p className="max-w-prose text-fg-secondary">{t("digital.body")}</p>
        </Disclosure>
        <section className="space-y-3 text-sm text-fg-secondary">
          <p>
            <Link href="/places/switzerland/zurich/bezirk-zurich/zurich" className={out}>
              {t("place")}
            </Link>
          </p>
          <p className="text-xs text-fg-tertiary">
            {t("source", { date: ZURICH_READ_ON })}{" "}
            <a href={DIRECTORY_PAGE} className={out} rel="noopener">
              zh.ch
            </a>
            ,{" "}
            <a href={REGISTER_PAGE} className={out} rel="noopener">
              stadt-zuerich.ch
            </a>
            . {t("notOfficial")}{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={out}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </PageLayout>
  );
}
