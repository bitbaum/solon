import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ServiceView, TaskView } from "@/lib/government/zurich";

const row =
  "flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-fg-primary";
const out = "inline-flex min-h-11 items-center text-fg-primary underline underline-offset-4";

function Row({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <li className="min-w-0">
      <details className="group py-2">
        <summary className={row}>
          <span className="min-w-0">
            {title}
            {note && (
              <span lang="de" className="block text-xs font-normal text-fg-tertiary">
                {note}
              </span>
            )}
          </span>
          <span aria-hidden="true" className="text-fg-tertiary group-open:rotate-90">
            →
          </span>
        </summary>
        <div className="mt-1 space-y-2 text-sm">{children}</div>
      </details>
    </li>
  );
}

const Links = ({ links }: { links: { label: string; url: string }[] }) => (
  <ul className="flex flex-col font-semibold">
    {links.map((l) => (
      <li key={`${l.url} ${l.label}`}>
        <a href={l.url} target="_blank" rel="noopener noreferrer" className={out}>
          {l.label || new URL(l.url).hostname} ↗
        </a>
      </li>
    ))}
  </ul>
);

/** What the city does for people, each opening to who does it, what it needs and the official form. */
export function ServiceList({
  services,
  officeLink = true,
}: {
  services: readonly ServiceView[];
  officeLink?: boolean;
}) {
  const t = useTranslations("Government");
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {services.map((s) => (
        <Row key={s.id} title={s.title} note={s.official ?? undefined}>
          {s.description && (
            <p lang="de" className="text-fg-secondary">
              {s.description}
            </p>
          )}
          {officeLink && s.office && (
            <p className="text-fg-tertiary">
              {s.office.slug ? (
                <Link href={`/government/zurich/${s.office.slug}`} className={out}>
                  {s.office.name}
                </Link>
              ) : (
                s.office.name
              )}
            </p>
          )}
          {s.login && <p className="text-fg-secondary">{t(`login.${s.login}`)}</p>}
          {s.formats && <p className="text-fg-tertiary">{t("formats", { list: s.formats })}</p>}
          <Links links={s.links} />
        </Row>
      ))}
    </ul>
  );
}

/** The tasks Solon has written out in full: how, what it costs, how long it takes. */
export function TaskList({ tasks }: { tasks: readonly TaskView[] }) {
  const t = useTranslations("Government");
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {tasks.map((task) => (
        <Row key={task.id} title={task.title}>
          <p className="text-fg-tertiary">{task.office}</p>
          <p className="text-fg-secondary">{task.body}</p>
          {task.fee && <p className="text-fg-primary">{t("fee", { fee: task.fee })}</p>}
          {task.time && <p className="text-fg-primary">{t("time", { time: task.time })}</p>}
          <Links links={task.links} />
        </Row>
      ))}
    </ul>
  );
}
