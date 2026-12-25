import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { OfficeView } from "@/lib/government/zurich";

/** Offices as rows: the name opens its page, the number calls it. */
export default function OfficeList({ offices }: { offices: readonly OfficeView[] }) {
  const t = useTranslations("Government");
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {offices.map((o) => (
        <li
          key={o.slug}
          className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 py-1"
        >
          <Link
            href={`/government/zurich/${o.slug}`}
            className="flex min-h-11 min-w-0 flex-col justify-center text-fg-primary hover:underline"
          >
            <span className="font-semibold">{o.name}</span>
            <span className="text-xs text-fg-tertiary">
              {[o.within.at(-1), o.online ? t("office.online") : null].filter(Boolean).join(" · ")}
            </span>
          </Link>
          {o.phone && (
            <a
              href={`tel:${o.phone.replace(/[^+\d]/g, "")}`}
              className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4"
            >
              {o.phone}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
