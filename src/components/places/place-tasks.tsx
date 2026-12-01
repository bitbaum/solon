import { textIn, type PlaceTasks } from "@/lib/config/services/types";
import type { PlacesTranslator } from "./translator";

/**
 * The things people here most often need from the authorities, each with who
 * does it, how, what it costs and takes, and where it is done. First on the
 * page, because "which office, and how?" is the question nobody should have
 * to answer for themselves. Facts: src/lib/config/services/.
 */
export default function PlaceTasksList({
  place,
  list,
  locale,
  t,
}: {
  place: string;
  list: PlaceTasks;
  locale: string;
  t: PlacesTranslator;
}) {
  return (
    <section
      aria-labelledby="place-tasks"
      data-place-tasks
      className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
    >
      <h2 id="place-tasks" className="scroll-mt-24 font-semibold text-fg-primary">
        {t("tasks.title", { place })}
      </h2>
      <p className="mt-1 text-sm text-fg-secondary">{t("tasks.lead")}</p>
      <ul className="mt-4 divide-y divide-subtle border-y border-subtle">
        {list.tasks.map((task) => (
          <li key={task.id} className="min-w-0" data-task={task.id}>
            <details className="group py-3">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-fg-primary">
                <span>{textIn(task.title, locale)}</span>
                <span aria-hidden="true" className="text-fg-tertiary group-open:rotate-90">
                  →
                </span>
              </summary>
              <div className="mt-2 space-y-2 text-sm">
                <p className="text-fg-tertiary">{task.office}</p>
                <p className="text-fg-secondary">{textIn(task.body, locale)}</p>
                {(task.fee || task.time) && (
                  <p className="text-fg-primary">
                    {[
                      task.fee && `${t("tasks.fee")}: ${textIn(task.fee, locale)}`,
                      task.time && `${t("tasks.time")}: ${textIn(task.time, locale)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
                <ul className="flex flex-col gap-1 font-semibold">
                  {task.links.map((l) => (
                    <li key={l.url}>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-fg-primary underline underline-offset-4"
                      >
                        {textIn(l.label, locale)} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-fg-tertiary">{t("tasks.source", { date: list.readOn })}</p>
    </section>
  );
}
