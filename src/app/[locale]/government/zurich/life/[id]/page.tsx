import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BackToAll } from "@/components/government/process-list";
import PageLayout from "@/components/ui/page-layout";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { textIn } from "@/lib/config/services/types";
import { eventById, processById, processPath, taskView } from "@/lib/government/zurich";

type Params = Promise<{ locale: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, id } = await params;
  const event = eventById(id);
  return event
    ? { title: textIn(event.title, locale), description: textIn(event.lead, locale) }
    : {};
}

/** One thing that happens in a life, and everything it asks of a person, in order. */
export default async function LifeEventPage({ params }: { params: Params }) {
  const { locale: asked, id } = await params;
  const locale = toLocale(asked);
  setRequestLocale(locale);
  const event = eventById(id);
  if (!event) notFound();
  const t = await getTranslations({ locale, namespace: "Government" });
  return (
    <PageLayout
      kicker={t("title")}
      title={textIn(event.title, locale)}
      description={textIn(event.lead, locale)}
    >
      <div className="max-w-3xl space-y-6" data-life={event.id}>
        <BackToAll />
        <ol className="space-y-3">
          {event.steps.map((step, i) => {
            const process = step.process ? processById(step.process) : null;
            const task = process && taskView(process, locale);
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
                        href={processPath(task.id)}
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
        <p className="text-xs text-fg-tertiary">{t("notOfficialShort")}</p>
      </div>
    </PageLayout>
  );
}
