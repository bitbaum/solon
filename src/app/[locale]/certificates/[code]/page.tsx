import { headers } from "next/headers";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { renderSVG } from "uqr";
import CheckCode from "@/components/certificates/check-code";
import { Asks, Fact, FACTS, NotTheState, WhoChecks } from "@/components/certificates/facts";
import ListenButton from "@/components/certificates/listen-button";
import PaperButtons from "@/components/certificates/paper-buttons";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { checkAssistantRequest, clientIp } from "@/lib/chat/rate-limit";
import { codeIn, showCode } from "@/lib/certificates/rules";
import { certificateBy } from "@/lib/certificates/store";
import { db } from "@/lib/db/client";
import { SITE } from "@/lib/law/site";

export const dynamic = "force-dynamic";
// The names of the people who hold one are for whoever has the code, not for search engines.
export const metadata = { robots: { index: false, follow: false } };

type Params = Promise<{ locale: string; code: string }>;
type Search = Promise<{ new?: string }>;

/** What a code stands for: yes or no first, in one line, then who, what and by whom. */
export default async function CertificatePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { locale: asked, code: typed } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Certificates" });
  const code = codeIn(typed);
  const open = (await checkAssistantRequest(clientIp(await headers()), "certificateCheck")).allowed;
  const c = code && open ? await certificateBy(db, code) : null;
  if (!c)
    return (
      <PageLayout kicker={t("title")} title={t("resultUnknown")}>
        <div className="max-w-xl space-y-6" data-result="unknown">
          <p className="text-lg text-fg-primary">
            {t(open ? "problems.unknown" : "problems.slow")}
          </p>
          <CheckCode />
        </div>
      </PageLayout>
    );
  const format = await getFormatter({ locale });
  const day = (d: string) =>
    format.dateTime(new Date(`${d}T12:00:00Z`), { dateStyle: "long", timeZone: "UTC" });
  // Whoever has just given it is told what to do with it; everybody else, whether it is real.
  const isNew = (await searchParams).new === "1" && !c.stoppedOn;
  const result = c.stoppedOn ? t("resultStopped") : t(isNew ? "ready" : "resultGood");
  const detail = c.stoppedOn
    ? t("stoppedOn", { date: day(c.stoppedOn) })
    : t(isNew ? "readyNext" : "sameName");
  return (
    <PageLayout kicker={t("title")} title={result} description={detail}>
      <div className="max-w-xl space-y-8" data-result={c.stoppedOn ? "stopped" : "good"}>
        {isNew && <PaperButtons />}
        {/* On paper: the certificate, not the page's words to whoever is looking at the screen. */}
        <p className="headline hidden text-4xl text-fg-primary print:block">{t("paper")}</p>
        <ListenButton
          text={[
            result,
            detail,
            c.holder,
            c.kind.title,
            `${t("checkedBy")}: ${c.kind.by.name}`,
            t("notState"),
            t(`law.${c.kind.law}`),
          ].join(". ")}
        />
        <dl className={FACTS}>
          {c.holder && (
            <Fact label={t("short.who")}>
              <strong className="[overflow-wrap:anywhere]">{c.holder}</strong>
            </Fact>
          )}
          <Fact label={t("short.what")}>
            <span className="[overflow-wrap:anywhere]">{c.kind.title}</span>
          </Fact>
          <Fact label={t("shown")}>
            <Asks asks={c.kind.asks} />
          </Fact>
          <Fact label={t("checkedBy")}>
            <WhoChecks by={c.kind.by} />
          </Fact>
          {c.kind.by.reach && (
            <Fact label={t("reachThem")}>
              <span className="[overflow-wrap:anywhere]">{c.kind.by.reach}</span>
            </Fact>
          )}
          <Fact label={t("givenOn")}>{day(c.givenOn)}</Fact>
          <Fact label={t("short.paid")}>{t(`payer.${c.paidBy}`)}</Fact>
          <Fact label={t("code")}>
            <span className="font-mono text-2xl">{showCode(c.code)}</span>
          </Fact>
        </dl>
        <NotTheState law={c.kind.law} />
        {!c.stoppedOn && (
          <>
            <div
              role="img"
              aria-label={t("square")}
              className="w-40 [&>svg]:h-auto [&>svg]:w-full"
              // Drawn here from the certificate's own address; nothing a person wrote is in it.
              dangerouslySetInnerHTML={{
                __html: renderSVG(`${SITE}/certificates/${c.code}`, { border: 2 }),
              }}
            />
            <p className="text-base text-fg-secondary">{t("square")}</p>
            {!isNew && <PaperButtons />}
          </>
        )}
      </div>
    </PageLayout>
  );
}
