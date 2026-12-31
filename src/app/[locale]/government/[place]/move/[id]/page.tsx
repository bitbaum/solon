import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import CertificateMaker from "@/components/government/certificate-maker";
import MoveSteps, { Alert } from "@/components/government/move-steps";
import { BackToAll } from "@/components/government/process-list";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import type { Sourced } from "@/lib/config/services/move";
import { textIn, type TaskText } from "@/lib/config/services/types";
import { governmentOf, moveIn, movePath, placePath } from "@/lib/government/governments";

type Params = Promise<{ locale: string; place: string; id: string }>;
type Search = Promise<{ case?: string | string[] }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, place, id } = await params;
  const government = governmentOf(place);
  const move = government && moveIn(government, id);
  return move ? { title: textIn(move.title, locale) } : {};
}

/** A move to another jurisdiction: what stays first, then one case at a time. */
export default async function MovePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { locale: asked, place, id } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const government = governmentOf(place);
  const move = government && moveIn(government, id);
  if (!move) notFound();
  const chosen = (await searchParams).case;
  const found = move.cases.find((c) => c.id === chosen);
  const t = await getTranslations({ locale, namespace: "Government.move" });
  const say = (text: TaskText) => textIn(text, locale);
  const heading = "headline text-2xl text-fg-primary";
  const link = "inline-flex min-h-11 items-center text-sm underline underline-offset-4";
  const sourced = (entry: Sourced, lead?: string) => (
    <li key={say(entry.text)} className="space-y-1">
      {lead && <p className="text-sm font-semibold text-fg-primary">{lead}</p>}
      <p lang="en" className="text-fg-primary">
        {say(entry.text)}
      </p>
      <a
        href={entry.source.url}
        lang="en"
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        {say(entry.source.label)} ↗
      </a>
    </li>
  );
  return (
    <PageLayout kicker={say(government.place)} title={say(move.title)}>
      <div className="max-w-3xl space-y-10" data-move={move.id}>
        <BackToAll place={{ href: placePath(government), name: say(government.place) }} />
        <section className="grid gap-4 sm:grid-cols-2" data-move-first>
          {(["changes", "stays"] as const).map((part) => (
            <div
              key={part}
              className="rounded-surface border border-default bg-surface-base p-4 sm:p-5"
            >
              <h2 className="text-lg font-semibold text-fg-primary">{t(part)}</h2>
              <ul lang="en" className="mt-2 list-disc space-y-2 pl-5 text-fg-primary">
                {move[part].map((line) => (
                  <li key={say(line)}>{say(line)}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
        <section className="space-y-4" aria-labelledby="move-case">
          <h2 id="move-case" className={`${heading} scroll-mt-24`}>
            {t("choose")}
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {move.cases.map((c) => (
              <Link
                key={c.id}
                href={`${movePath(government, move.id)}?case=${c.id}#move-case`}
                aria-current={c === found ? "true" : undefined}
                className={`${c === found ? "btn-primary" : "btn-secondary"} min-h-12 text-base`}
              >
                <span lang="en">{say(c.title)}</span>
              </Link>
            ))}
          </div>
          {found && (
            <>
              {found.alerts.map((a) => (
                <Alert key={say(a)} text={say(a)} />
              ))}
              {found.paper && (
                <Disclosure key={found.id} title={t("paper.title")}>
                  <CertificateMaker kind={found.paper} />
                </Disclosure>
              )}
              <MoveSteps found={found} locale={locale} />
            </>
          )}
        </section>
        <Disclosure title={t("back")}>
          {move.back.map((c) => (
            <section key={c.id} className="space-y-3">
              <h3 lang="en" className="text-lg font-semibold text-fg-primary">
                {say(c.title)}
              </h3>
              <MoveSteps found={c} locale={locale} />
            </section>
          ))}
        </Disclosure>
        <Disclosure title={t("direction")}>
          <section className="space-y-3">
            <h3 className="text-lg font-semibold text-fg-primary">{t("changed")}</h3>
            <ul className="space-y-4">
              {move.direction.changes.map((c) => sourced(c, `${c.date} · ${say(c.who)}`))}
            </ul>
          </section>
          {(["left", "stayed", "reasons"] as const).map((part) => (
            <section key={part} className="space-y-3">
              <h3 className="text-lg font-semibold text-fg-primary">{t(part)}</h3>
              <ul className="space-y-4">{move.direction[part].map((e) => sourced(e))}</ul>
            </section>
          ))}
        </Disclosure>
        <section className="space-y-2" aria-labelledby="move-unread">
          <h2 id="move-unread" className="text-lg font-semibold text-fg-primary">
            {t("notChecked")}
          </h2>
          <ul lang="en" className="list-disc space-y-2 pl-5 text-fg-secondary">
            {move.notChecked.map((line) => (
              <li key={say(line)}>{say(line)}</li>
            ))}
          </ul>
          <p className="text-sm text-fg-tertiary">{t("readOn", { date: move.readOn })}</p>
        </section>
      </div>
    </PageLayout>
  );
}
