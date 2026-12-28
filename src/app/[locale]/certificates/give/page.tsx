import { getTranslations, setRequestLocale } from "next-intl/server";
import Give from "@/components/certificates/give";
import ListenButton from "@/components/certificates/listen-button";
import { BIG } from "@/components/certificates/look";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import { confirmOf, confirmText, givePath } from "@/lib/certificates/confirm";
import { ownWork } from "@/lib/certificates/store";
import { db } from "@/lib/db/client";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  return { title: t("do.give"), robots: { index: false } };
}

export default async function GivePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ for?: string | string[] }>;
}) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  const session = await auth().catch(() => null);
  const work = session && (await ownWork(db, session.accountId));
  const asked = confirmOf((await searchParams).for);
  const c = await getTranslations({ locale, namespace: "Confirm" });
  const confirm = asked && {
    ...confirmText(asked, locale),
    who: c(`${asked}.who`),
  };
  const from = asked ? givePath(asked) : "/certificates/give";
  const lead = asked ? c("giveLead") : t("giveLead");
  return (
    <PageLayout kicker={t("title")} title={asked ? c(`${asked}.giveTitle`) : t("do.give")}>
      <div className="max-w-xl space-y-8">
        {work?.hidden && (
          <p role="note" className="text-lg font-semibold text-fg-primary">
            {t("hidden")}
          </p>
        )}
        {session ? (
          <Give kinds={work?.kinds ?? null} confirm={confirm ?? undefined} />
        ) : (
          <>
            <p className="text-lg text-fg-primary">{lead}</p>
            <ListenButton text={lead} />
            <a
              href={entryHref("sign-up", locale, from)}
              rel="nofollow"
              className={`btn-primary ${BIG}`}
            >
              {t("signUp")}
            </a>
            <a
              href={entryHref("sign-in", locale, from)}
              rel="nofollow"
              className={`btn-secondary ${BIG}`}
            >
              {t("signIn")}
            </a>
          </>
        )}
      </div>
    </PageLayout>
  );
}
