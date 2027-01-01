import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HELP_READ_ON } from "@/lib/config/services/help";
import type { HelperView, NeedView } from "@/lib/government/help";
import { CONTACT_EMAIL } from "@/lib/site-config";

/** Organisations that help, each with what a person needs to go there today. */
export function HelperList({ helpers }: { helpers: readonly HelperView[] }) {
  const t = useTranslations("Government.help");
  const link = "inline-flex min-h-11 items-center underline underline-offset-4";
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {helpers.map((h) => (
        <li key={h.id} className="space-y-1 py-4 text-base" data-helper={h.id}>
          <p className="font-semibold text-fg-primary">{h.name}</p>
          <p className="text-fg-primary">{h.does}</p>
          {h.business && <p className="text-sm text-fg-secondary">{t("business")}</p>}
          {h.ours && <p className="text-sm text-fg-secondary">{t("ours")}</p>}
          {h.terms && <p className="text-sm text-fg-secondary">{h.terms}</p>}
          {h.when && <p className="text-sm text-fg-secondary">{h.when}</p>}
          {h.where && <address className="text-sm not-italic text-fg-secondary">{h.where}</address>}
          {h.changed && (
            <p role="note" className="text-sm font-semibold text-fg-primary">
              {t("changed")}
            </p>
          )}
          <p className="flex flex-wrap gap-x-5 text-sm">
            {h.phone && (
              <a href={`tel:${h.phone.replace(/[^+\d]/g, "")}`} className={link}>
                {h.phone}
              </a>
            )}
            <a href={h.url} target="_blank" rel="noopener noreferrer" className={link}>
              {new URL(h.url).hostname.replace(/^www\./, "")} ↗
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}

/** What somebody may need, as the way to who helps with it. */
export function NeedLinks({ needs }: { needs: readonly NeedView[] }) {
  return (
    <ul className="flex flex-wrap gap-2" data-needs>
      {needs.map((need) => (
        <li key={need.id}>
          <Link href={need.href} className="btn-secondary min-h-11">
            {need.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The same as rows, with who is there. */
export function NeedRows({ needs }: { needs: readonly NeedView[] }) {
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {needs.map((need) => (
        <li key={need.id}>
          <Link href={need.href} className="group block min-h-11 py-3">
            <span className="block font-semibold text-fg-primary group-hover:underline">
              {need.title}
            </span>
            <span className="block text-sm text-fg-secondary">
              {need.helpers.map((h) => h.name).join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Where it was read, whose it is not, and whom to tell of a mistake. */
export function HelpNote({ readOn = HELP_READ_ON }: { readOn?: string | undefined }) {
  const t = useTranslations("Government.help");
  return (
    <p className="text-xs text-fg-tertiary">
      {t("note", { date: readOn })}{" "}
      <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
        {CONTACT_EMAIL}
      </a>
    </p>
  );
}
