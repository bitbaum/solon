import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { EventView, TaskView } from "@/lib/government/governments";

/** Processes as rows, each opening its own page: how long and how much. */
export function ProcessList({ tasks }: { tasks: readonly TaskView[] }) {
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {tasks.map((task) => (
        <li key={task.id}>
          <Link
            href={task.href}
            className="group flex min-h-11 items-center justify-between gap-3 py-3"
          >
            <span className="min-w-0">
              <span className="block font-semibold text-fg-primary group-hover:underline">
                {task.title}
              </span>
              {(task.time || task.fee) && (
                <span className="block text-sm text-fg-secondary">
                  {[task.time, task.fee].filter(Boolean).join(" · ")}
                </span>
              )}
            </span>
            <span aria-hidden="true" className="text-fg-tertiary">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** What happens in a life, as the first way in. */
export function EventList({ events }: { events: readonly EventView[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={event.href}
            className="flex h-full min-h-11 flex-col gap-1 rounded-surface border border-default bg-surface-base p-4 hover:border-strong"
          >
            <span className="font-semibold text-fg-primary">{event.title}</span>
            <span className="text-sm text-fg-secondary">{event.lead}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The way back to everything a place has; without one, to the choice of place. */
export function BackToAll({ place }: { place?: { href: string; name: string } }) {
  const t = useTranslations("Government");
  return (
    <Link
      href={place?.href ?? "/government"}
      className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 max-md:hidden"
    >
      {place ? t("back", { place: place.name }) : t("backToPlaces")}
    </Link>
  );
}
