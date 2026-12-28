import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LifePlan from "@/components/government/life-plan";
import { BackToAll } from "@/components/government/process-list";
import OtherWays from "@/components/government/other-ways";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { textIn } from "@/lib/config/services/types";
import {
  eventById,
  governmentOf,
  placePath,
  processById,
  taskView,
} from "@/lib/government/governments";
import { planView } from "@/lib/government/plan-view";

type Params = Promise<{ locale: string; place: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, place, id } = await params;
  const government = governmentOf(place);
  const event = government && eventById(government, id);
  return event
    ? { title: textIn(event.title, locale), description: textIn(event.lead, locale) }
    : {};
}

/** One thing that happens in a life, and everything it asks of a person, in order. */
export default async function LifeEventPage({ params }: { params: Params }) {
  const { locale: asked, place, id } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const government = governmentOf(place);
  const event = government && eventById(government, id);
  if (!event) notFound();
  const name = textIn(government.place, locale);
  const plan = planView(government, event, locale);
  const t = await getTranslations({ locale, namespace: "Government" });
  return (
    <PageLayout
      kicker={name}
      title={textIn(event.title, locale)}
      description={textIn(event.lead, locale)}
    >
      <div className="max-w-3xl space-y-6" data-life={event.id}>
        <BackToAll place={{ href: placePath(government), name }} />
        {plan ? (
          <LifePlan plan={plan} />
        ) : (
          <ol className="space-y-3">
            {event.steps.map((step, i) => {
              const process = step.process ? processById(step.process) : null;
              const task = process && taskView(process, locale, government);
              return (
                <li
                  key={i}
                  className="space-y-1 rounded-surface border border-default bg-surface-base p-5"
                >
                  <p className="text-sm text-fg-tertiary">{textIn(step.when, locale)}</p>
                  {task && (
                    <>
                      <h2 className="text-lg font-semibold text-fg-primary">
                        <Link
                          href={task.href}
                          className="inline-flex min-h-11 items-center underline underline-offset-4"
                        >
                          {task.title}
                        </Link>
                      </h2>
                      <p className="text-fg-secondary">{task.body}</p>
                    </>
                  )}
                  {step.note && <p className="text-fg-primary">{textIn(step.note, locale)}</p>}
                </li>
              );
            })}
          </ol>
        )}
        {event.ways && <OtherWays ways={event.ways} locale={locale} />}
        <p className="text-xs text-fg-tertiary">{t("notOfficialShort")}</p>
      </div>
    </PageLayout>
  );
}
