import { cache } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AcceptButton from "@/components/certificates/accept-button";
import { Asks, Fact, FACTS, NotTheState, WhoChecks } from "@/components/certificates/facts";
import ListenButton from "@/components/certificates/listen-button";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { entryHref } from "@/lib/auth/entry-href";
import { editorFor } from "@/lib/blog/editors";
import { moderateCertifier } from "@/lib/certificates/actions";
import { workDomain } from "@/lib/certificates/rules";
import { kindById } from "@/lib/certificates/store";
import { db } from "@/lib/db/client";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;
const load = cache(async (id: string) => kindById(db, id, Boolean(await editorFor())));

export async function generateMetadata({ params }: { params: Params }) {
  const kind = await load((await params).id).catch(() => null);
  return { title: kind?.title, robots: { index: false } };
}

/** One thing somebody checks: what to show, what it costs, how to reach them, who accepts it. */
export default async function KindPage({ params }: { params: Params }) {
  const { locale: asked, id } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const kind = await load(id);
  if (!kind) notFound();
  const t = await getTranslations({ locale, namespace: "Certificates" });
  const [session, editor] = await Promise.all([auth().catch(() => null), editorFor()]);
  const mine = session && workDomain(session.user.email, session.user.emailConfirmed);
  const report = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`/certificates/get/${id}`)}`;
  return (
    <PageLayout kicker={t("title")} title={kind.title}>
      <div className="max-w-xl space-y-8" data-kind={kind.id}>
        <ListenButton
          text={[
            kind.title,
            t("mustShow"),
            ...kind.asks,
            `${t("short.price")}: ${kind.price}`,
            `${t("reachThem")}: ${kind.by.reach}`,
            t("notState"),
            t(`law.${kind.law}`),
          ].join(". ")}
        />
        {kind.closed && <p className="text-lg font-semibold text-fg-primary">{t("closed")}</p>}
        <dl className={FACTS}>
          <Fact label={t("mustShow")}>
            <Asks asks={kind.asks} />
          </Fact>
          <Fact label={t("short.price")}>{kind.price}</Fact>
          <Fact label={t("checkedBy")}>
            <WhoChecks by={kind.by} />
          </Fact>
          {!kind.closed && kind.by.reach && (
            <Fact label={t("reachThem")}>
              <span className="[overflow-wrap:anywhere]">{kind.by.reach}</span>
            </Fact>
          )}
          <Fact label={t("soFar")}>
            {t("counts", { given: kind.given, stopped: kind.stopped })}
          </Fact>
        </dl>
        <NotTheState law={kind.law} />
        <section className="space-y-3" aria-labelledby="accepts">
          <h2 id="accepts" className="headline text-2xl text-fg-primary">
            {t("whoAccepts")}
          </h2>
          {kind.acceptors.length === 0 ? (
            <p className="text-lg text-fg-primary">{t("nobodyYet")}</p>
          ) : (
            <ul className="space-y-1 text-lg text-fg-primary">
              {kind.acceptors.map((domain) => (
                <li key={domain} className="[overflow-wrap:anywhere]">
                  {t("someoneAccepts", { domain })}
                </li>
              ))}
            </ul>
          )}
          <p className="text-base text-fg-secondary">{t("acceptHint")}</p>
          {session ? (
            <AcceptButton
              kindId={kind.id}
              accepted={Boolean(mine && kind.acceptors.includes(mine))}
            />
          ) : (
            <a
              href={entryHref("sign-in", locale, `/certificates/get/${kind.id}`)}
              rel="nofollow"
              className="btn-secondary min-h-12 text-base"
            >
              {t("accept")}
            </a>
          )}
        </section>
        <p className="text-sm text-fg-tertiary">
          {t("wrong")}{" "}
          <a href={report} className="underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>
        </p>
        {editor && (
          <form action={moderateCertifier}>
            <input type="hidden" name="kind" value={kind.id} />
            <input type="hidden" name="hidden" value={kind.by.hidden ? "0" : "1"} />
            <button type="submit" className="btn-secondary min-h-11">
              {kind.by.hidden ? "Put this certifier back" : "Take this certifier off the site"}
            </button>
          </form>
        )}
      </div>
    </PageLayout>
  );
}
