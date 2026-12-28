import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AskToConfirm from "@/components/certificates/ask-to-confirm";
import ListenButton from "@/components/certificates/listen-button";
import { BIG } from "@/components/certificates/look";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { CONFIRM_IDS, confirmOf, confirmText, givePath } from "@/lib/certificates/confirm";

type Params = Promise<{ locale: string; id: string }>;

export const generateStaticParams = () => CONFIRM_IDS.map((id) => ({ id }));

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, id } = await params;
  const asked = confirmOf(id);
  if (!asked) return {};
  const { title, lead } = confirmText(asked, toLocale(locale));
  return { title, description: lead };
}

/** Ask somebody who knows to confirm it: one message, and no office. */
export default async function AskPage({ params }: { params: Params }) {
  const { locale: l, id } = await params;
  const locale = toLocale(l);
  setRequestLocale(locale);
  const asked = confirmOf(id);
  if (!asked) notFound();
  const t = await getTranslations({ locale, namespace: "Confirm" });
  const { title, lead } = confirmText(asked, locale);
  const steps = [t("step1"), t("step2"), t("step3")];
  return (
    <PageLayout title={title} description={lead}>
      <div className="max-w-xl space-y-8" data-ask={asked}>
        <AskToConfirm message={t(`${asked}.message`)} path={givePath(asked)} />
        <ol className="space-y-4">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-4 text-lg text-fg-primary">
              <span className="headline text-2xl text-fg-tertiary" aria-hidden="true">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <p className="text-base text-fg-secondary">{t("accepts")}</p>
        <ListenButton text={[lead, ...steps, t("accepts")].join(" ")} />
        <Link href={givePath(asked)} className={`btn-secondary ${BIG}`}>
          {t(`${asked}.giveTitle`)}
        </Link>
      </div>
    </PageLayout>
  );
}
