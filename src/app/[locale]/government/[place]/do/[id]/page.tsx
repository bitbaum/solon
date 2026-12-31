import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AssociationMaker from "@/components/government/association-maker";
import { HelperList } from "@/components/government/help-list";
import ReadyMessage from "@/components/government/ready-message";
import OfficeLetter from "@/components/government/office-letter";
import OfficeList from "@/components/government/office-list";
import PermitCheck, { type PermitAnswer } from "@/components/government/permit-check";
import { BackToAll } from "@/components/government/process-list";
import SentForm, { type SentOffice } from "@/components/government/sent-form";
import { ServiceList } from "@/components/government/service-list";
import Disclosure from "@/components/ui/disclosure";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { textIn, type TaskText } from "@/lib/config/services/types";
import {
  PERMIT_NAMES,
  RESIDENCE_PERMITS,
  readOnOf,
  REMEDIES,
  ruleFor,
} from "@/lib/config/services/zurich/processes";
import { profileOf } from "@/lib/config/services/zurich/profiles";
import Effort from "@/components/government/effort";
import { askPath, CONFIRMS, confirmText } from "@/lib/certificates/confirm";
import { EFFORT } from "@/lib/config/services/effort";
import { STATE_NEEDED } from "@/lib/config/services/state-needed";
import { lawLinks } from "@/lib/government/law-links";
import { readyFor } from "@/lib/government/ready";
import {
  eventPath,
  eventsWith,
  governmentOf,
  levelOf,
  papersPath,
  placePath,
  processById,
  processIn,
  processPath,
  languageOf,
} from "@/lib/government/governments";
import { needsWith, needView } from "@/lib/government/help";
import { officeBySlug, officeView, servicesFor, serviceView } from "@/lib/government/offices";
import { PAGE_CHANGED, pageChanged } from "@/lib/government/watch";
import { CONTACT_EMAIL } from "@/lib/site-config";

type Params = Promise<{ locale: string; place: string; id: string }>;

// The law links come from the database, which a build does not have.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, place, id } = await params;
  const government = governmentOf(place);
  const process = government && processIn(government, id);
  return process
    ? { title: textIn(process.title, locale), description: textIn(process.body, locale) }
    : {};
}

/** One dealing with an authority, the same card for every one, from "is this for me" to "they said no". */
export default async function ProcessPage({ params }: { params: Params }) {
  const { locale: asked, place, id } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const government = governmentOf(place);
  const process = government && processIn(government, id);
  if (!process) notFound();
  const name = textIn(government.place, locale);
  const level = levelOf(id);
  const t = await getTranslations({ locale, namespace: "Government" });
  const say = (text: TaskText) => textIn(text, locale);
  const remedy = process.remedy ? REMEDIES[process.remedy] : null;
  const stateNeeded = STATE_NEEDED[process.id];
  const effort = EFFORT[process.id];
  const confirm = CONFIRMS[process.id];
  const ready = readyFor(process.id, government, locale);
  const tc = await getTranslations({ locale, namespace: "Confirm" });
  const [law, remedyLaw, stateLaw, effortLaw] = await Promise.all([
    lawLinks(process.law ?? []),
    lawLinks(remedy?.law ?? []),
    lawLinks(stateNeeded?.law ?? []),
    Promise.all((effort?.asked ?? []).map((a) => lawLinks(a.law ?? []))),
  ]);
  const answers: PermitAnswer[] = await Promise.all(
    RESIDENCE_PERMITS.flatMap((permit) => {
      const rule = ruleFor(process.permits, permit);
      return rule ? [{ permit, rule }] : [];
    }).map(async ({ permit, rule }) => ({
      permit,
      name: say(PERMIT_NAMES[permit]),
      verdict: rule.verdict,
      text: say(rule.text),
      law: (await lawLinks(rule.law ?? [])).map(({ label, href }) => ({ label, href })),
      links: (rule.links ?? []).map((l) => ({ label: say(l.label), url: l.url })),
      instead: (rule.instead ?? []).flatMap((other) => {
        const p = processById(other);
        return p ? [{ id: p.id, href: processPath(p.id, government), title: say(p.title) }] : [];
      }),
      letter: rule.letter,
    })),
  );
  const offices = process.offices.flatMap((slug) => officeBySlug(slug) ?? []);
  const services = servicesFor(process).map((s) => serviceView(s, locale));
  const events = eventsWith(government, process.id);
  const needs = needsWith(government, process.id).map((n) => needView(n, locale, government));
  // German: the office reads it.
  const subject = process.title.de ?? process.title.en;
  const sentTo: SentOffice[] = offices.map((o) => ({
    name: o.name,
    slug: o.slug,
    recipient: [...(o.address ?? profileOf(o.slug)?.address ?? [o.name])],
    email: o.email,
  }));
  const [start, ...more] = process.links;
  const facts = [
    [t("card.time"), process.time && say(process.time)],
    [t("card.cost"), process.fee && say(process.fee)],
    [t("card.office"), process.office],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const heading = "headline text-2xl text-fg-primary";
  const link = "inline-flex min-h-11 items-center underline underline-offset-4";
  const outside = { target: "_blank", rel: "noopener noreferrer" } as const;
  const articles = (links: typeof law) => (
    <ul className="flex flex-wrap gap-x-5 text-sm">
      {links.map((l) => (
        <li key={l.label}>
          {l.href ? (
            <a href={l.href} className={link} title={l.heading ?? undefined}>
              {l.label}
            </a>
          ) : (
            <span className="inline-flex min-h-11 items-center text-fg-secondary">{l.label}</span>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <PageLayout kicker={say(level.name)} title={say(process.title)} description={say(process.body)}>
      <div className="max-w-3xl space-y-10" data-process={process.id}>
        <BackToAll place={{ href: placePath(government), name }} />
        {pageChanged(process) && (
          <p
            role="note"
            className="rounded-surface border border-strong bg-surface-base p-5 text-fg-primary"
            data-page-changed
          >
            {say(PAGE_CHANGED)}{" "}
            <a href={process.source} {...outside} className="underline underline-offset-4">
              {new URL(process.source).hostname} ↗
            </a>
          </p>
        )}
        <dl className="grid gap-4 rounded-surface border border-default bg-surface-base p-5 sm:p-6">
          {facts.map(([term, value]) => (
            <div key={term} className="grid gap-1 sm:grid-cols-[8rem_1fr]">
              <dt className="text-sm text-fg-tertiary">{term}</dt>
              <dd className="font-semibold text-fg-primary">{value}</dd>
            </div>
          ))}
        </dl>
        {confirm && (
          <section
            className="space-y-4 rounded-surface border-2 border-strong bg-surface-base p-5 sm:p-6"
            aria-labelledby="do-without"
            data-without-office
          >
            <h2 id="do-without" className={heading}>
              {tc("without")}
            </h2>
            <p className="text-lg text-fg-primary">{tc(`${confirm}.instead`)}</p>
            <Link href={askPath(confirm)} className="btn-primary min-h-14 text-lg">
              {confirmText(confirm, locale).title}
            </Link>
          </section>
        )}
        {ready && (
          <section className="space-y-3" aria-labelledby="do-ready">
            <h2 id="do-ready" className={heading}>
              {ready.title}
            </h2>
            <p className="text-lg text-fg-primary">{ready.does}</p>
            <ReadyMessage ready={ready} />
          </section>
        )}
        {start && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href={start.url} {...outside} className="btn-primary min-h-11">
              {say(start.label)} ↗
            </a>
            {more.map((l) => (
              <a key={l.url} href={l.url} {...outside} className={`${link} text-sm`}>
                {say(l.label)} ↗
              </a>
            ))}
          </div>
        )}
        {effort && (
          <Effort
            effort={effort}
            cost={process.fee ? say(process.fee) : null}
            time={process.time ? say(process.time) : null}
            law={effortLaw}
          />
        )}
        {stateNeeded && (
          <section
            className="space-y-2 rounded-surface border border-default bg-surface-base p-5"
            aria-labelledby="do-state"
            data-state-needed={stateNeeded.answer}
          >
            <h2 id="do-state" className={heading}>
              {t("state.title")}
            </h2>
            <p className="text-lg text-fg-primary">
              <strong>{t(`state.${stateNeeded.answer}`)}</strong>{" "}
              {t(`state.why.${stateNeeded.key}`)}
            </p>
            {articles(stateLaw)}
          </section>
        )}
        {answers.length > 0 && <PermitCheck answers={answers} />}
        {process.who && (
          <section className="space-y-2" aria-labelledby="do-who">
            <h2 id="do-who" className={heading}>
              {t("card.who")}
            </h2>
            <p className="text-fg-secondary">{say(process.who)}</p>
          </section>
        )}
        {process.bring && (
          <section className="space-y-2" aria-labelledby="do-bring">
            <h2 id="do-bring" className={heading}>
              {t("card.bring")}
            </h2>
            <ul className="list-disc space-y-2 pl-5 text-fg-secondary">
              {process.bring.map((b, i) => (
                <li key={i}>{say(b)}</li>
              ))}
            </ul>
          </section>
        )}
        <section className="space-y-2" aria-labelledby="do-steps">
          <h2 id="do-steps" className={heading}>
            {t("card.steps")}
          </h2>
          <ol className="list-decimal space-y-3 pl-5 text-fg-primary">
            {process.steps.map((s, i) => (
              <li key={i} className="pl-1">
                {say(s)}
              </li>
            ))}
          </ol>
        </section>
        {needs.length > 0 && (
          <section className="space-y-3" aria-labelledby="do-help" data-more-help>
            <h2 id="do-help" className={heading}>
              {t("help.beside")}
            </h2>
            {needs.map((need) => (
              <Disclosure
                key={need.id}
                title={need.title}
                hint={need.helpers.map((h) => h.name).join(" · ")}
              >
                <HelperList helpers={need.helpers} />
              </Disclosure>
            ))}
          </section>
        )}
        {process.maker === "association" && <AssociationMaker />}
        {(process.maker === "company" || process.maker === "sole") && (
          <section className="space-y-3" aria-labelledby="do-make">
            <h2 id="do-make" className={heading}>
              {t(`company.papersFor.${process.maker}`)}
            </h2>
            <p className="text-fg-secondary">{t("company.papersLead")}</p>
            <Link href={papersPath(government, process.maker)} className="btn-secondary min-h-11">
              {t("plan.write")}
            </Link>
          </section>
        )}
        {process.next && (
          <section className="space-y-2" aria-labelledby="do-next">
            <h2 id="do-next" className={heading}>
              {t("card.next")}
            </h2>
            <p className="text-fg-secondary">{say(process.next)}</p>
          </section>
        )}
        {sentTo.length > 0 && (
          <section
            className="space-y-3 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
            aria-labelledby="do-sent"
          >
            <h2 id="do-sent" className="text-lg font-semibold text-fg-primary">
              {t("sent.title")}
            </h2>
            <SentForm
              title={say(process.title)}
              subject={subject}
              offices={sentTo}
              answerDays={process.answerDays ?? null}
            />
          </section>
        )}
        {remedy && (
          <section className="space-y-2" aria-labelledby="do-refused">
            <h2 id="do-refused" className={heading}>
              {t("card.refused")}
            </h2>
            <p className="text-fg-secondary">{say(remedy.text)}</p>
            {remedy.rule && <p className="text-sm text-fg-tertiary">{say(remedy.rule)}</p>}
            {articles(remedyLaw)}
          </section>
        )}
        {offices.length > 0 && (
          <section className="space-y-3" aria-labelledby="do-offices">
            <h2 id="do-offices" className={heading}>
              {t("card.offices")}
            </h2>
            {offices.length > 3 ? (
              <Disclosure title={process.office} hint={offices.length}>
                <OfficeList offices={offices.map(officeView)} />
              </Disclosure>
            ) : (
              <OfficeList offices={offices.map(officeView)} />
            )}
            {/* The letter writer writes German; other languages have none yet. */}
            {languageOf(government) === "de" && offices.length <= 3 && sentTo[0] && (
              <Disclosure title={t("write.title")} hint={sentTo[0].name}>
                <OfficeLetter
                  recipient={sentTo[0].recipient}
                  email={sentTo[0].email ?? null}
                  about={subject}
                />
              </Disclosure>
            )}
          </section>
        )}
        {services.length > 0 && (
          <section className="space-y-3" aria-labelledby="do-online">
            <h2 id="do-online" className={heading}>
              {t("services")}
            </h2>
            <ServiceList services={services} officeLink={false} />
          </section>
        )}
        <section className="space-y-2" aria-labelledby="do-rule">
          <h2 id="do-rule" className={heading}>
            {t("card.rule")}
          </h2>
          {law.length > 0 && articles(law)}
          <p className="flex flex-wrap gap-x-5 text-sm">
            <Link href="/law/ask" className={link}>
              {t("askLaw")}
            </Link>
            <Link href="/change" className={link}>
              {t("changeRule")}
            </Link>
          </p>
        </section>
        {events.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-5 text-sm text-fg-secondary">
            {t("card.partOf")}
            {events.map((e) => (
              <Link key={e.id} href={eventPath(government, e.id)} className={link}>
                {say(e.title)}
              </Link>
            ))}
          </p>
        )}
        <p className="text-xs text-fg-tertiary">
          {t("source", { date: readOnOf(process) })}{" "}
          <a href={process.source} {...outside} className="underline">
            {new URL(process.source).hostname}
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
