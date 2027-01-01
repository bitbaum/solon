import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BackToAll, ProcessList } from "@/components/government/process-list";
import OfficeLetter from "@/components/government/office-letter";
import { ServiceList } from "@/components/government/service-list";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { textIn } from "@/lib/config/services/types";
import { profileOf } from "@/lib/config/services/zurich/profiles";
import { governmentOf, languageOf, placePath, taskView } from "@/lib/government/governments";
import {
  officeBySlug,
  officesIn,
  processesOf,
  readOnOfOffice,
  servicesOf,
  serviceView,
} from "@/lib/government/offices";
import { CONTACT_EMAIL } from "@/lib/site-config";

type Params = Promise<{ locale: string; place: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale: toLocale(locale), namespace: "Government" });
  const office = officeBySlug(slug);
  const profile = profileOf(slug);
  return office
    ? {
        title: office.name,
        description:
          (profile && textIn(profile.does, locale)) ??
          t("office.description", { name: office.name }),
      }
    : {};
}

/** One office: how to reach it, how it takes a formal submission, what it does online, and a letter to it. */
export default async function OfficePage({ params }: { params: Params }) {
  const { locale: asked, place, slug } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const office = officeBySlug(slug);
  const government = governmentOf(place);
  if (!office || !government || !officesIn(government).includes(office)) notFound();
  const name = textIn(government.place, locale);
  const t = await getTranslations({ locale, namespace: "Government" });
  const profile = profileOf(slug);
  const address = office.address ?? profile?.address;
  const processes = processesOf(office).map((p) => taskView(p, locale, government));
  const services = servicesOf(office).map((s) => serviceView(s, locale));
  const card = "rounded-surface border border-default bg-surface-base p-5 sm:p-6";
  const link = "inline-flex min-h-11 items-center break-all underline underline-offset-4";
  const outside = { target: "_blank", rel: "noopener noreferrer" } as const;
  return (
    <PageLayout
      title={office.name}
      kicker={office.within.join(" · ") || undefined}
      description={profile ? textIn(profile.does, locale) : undefined}
    >
      <div className="max-w-3xl space-y-8" data-office={office.slug}>
        <BackToAll place={{ href: placePath(government), name }} />
        {processes.length > 0 && (
          <section className="space-y-3" aria-labelledby="office-processes">
            <h2 id="office-processes" className="headline text-2xl text-fg-primary">
              {t("office.processes")}
            </h2>
            <ProcessList tasks={processes} />
          </section>
        )}
        <section className={`${card} space-y-1 text-fg-primary`} aria-labelledby="office-contact">
          <h2 id="office-contact" className="font-semibold">
            {t("office.contact")}
          </h2>
          {office.phone && (
            <p>
              <a href={`tel:${office.phone.replace(/[^+\d]/g, "")}`} className={link}>
                {office.phone}
              </a>
            </p>
          )}
          {office.email && (
            <p>
              <a href={`mailto:${office.email}`} className={link}>
                {office.email}
              </a>
            </p>
          )}
          {office.website && (
            <p>
              <a href={office.website} {...outside} className={link}>
                {t("office.website")} ↗
              </a>
            </p>
          )}
          {profile?.hours && (
            <p className="pt-2 text-sm text-fg-secondary">
              <span className="font-semibold text-fg-primary">{t("office.hours")}</span>{" "}
              {textIn(profile.hours, locale)}
            </p>
          )}
          {address && (
            <address className="whitespace-pre-line pt-2 text-sm not-italic text-fg-secondary">
              {address.join("\n")}
            </address>
          )}
        </section>
        {office.filing && (
          <section className={`${card} space-y-3 text-sm`} aria-labelledby="office-filing">
            <h2 id="office-filing" className="text-base font-semibold text-fg-primary">
              {t("office.filing")}
            </h2>
            <p className="text-fg-secondary">{t("office.filingLead")}</p>
            <ul className="divide-y divide-subtle border-y border-subtle">
              {office.filing.map((f, i) => (
                <li key={i} className="min-w-0 py-2">
                  <p lang="de" className="font-semibold text-fg-primary">
                    {f.title}
                  </p>
                  <p className="text-fg-secondary">
                    {f.channelUrl ? (
                      <a href={f.channelUrl} {...outside} className={link}>
                        {f.channel} ↗
                      </a>
                    ) : (
                      f.channel
                    )}
                  </p>
                  {f.address && (
                    <p className="break-all text-fg-secondary">
                      {f.addressUrl ? (
                        <a href={f.addressUrl} {...outside} className={link}>
                          {f.address} ↗
                        </a>
                      ) : (
                        f.address
                      )}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        {services.length > 0 && (
          <section className="space-y-3" aria-labelledby="office-services">
            <h2 id="office-services" className="headline text-2xl text-fg-primary">
              {t("office.services")}
            </h2>
            <ServiceList services={services} officeLink={false} />
          </section>
        )}
        {languageOf(government) === "de" && (
          <section className="space-y-3" aria-labelledby="office-write">
            <h2 id="office-write" className="headline text-2xl text-fg-primary">
              {t("write.title")}
            </h2>
            <OfficeLetter
              recipient={[...(address ?? [office.name])]}
              email={office.email ?? null}
            />
          </section>
        )}
        <p className="text-xs text-fg-tertiary">
          {t("source", { date: readOnOfOffice(slug) })}{" "}
          <a href={office.source} {...outside} className="underline">
            {new URL(office.source).hostname}
          </a>
          . {t("notOfficial")}{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
            {CONTACT_EMAIL}
          </a>
        </p>
      </div>
    </PageLayout>
  );
}
