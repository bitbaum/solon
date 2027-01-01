import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ProgrammeSummary } from "@/lib/law/programme/store";

/**
 * Reform programmes as one list with one row anatomy: the aim, then how many
 * drafts it holds and how many people support all of it. Newest first, never
 * ranked: a count says what it counts and nothing about which is better.
 */
export default async function ProgrammeList({
  programmes,
}: {
  programmes: readonly ProgrammeSummary[];
}) {
  const t = await getTranslations("Reform.list");
  return (
    <ul className="divide-y divide-subtle border-y border-subtle" data-programmes>
      {programmes.map((p) => (
        <li key={p.id}>
          <Link href={`/law/programmes/${p.id}`} className="block min-h-11 py-4 hover:opacity-80">
            <span className="block font-medium text-fg-primary">{p.aim}</span>
            <span className="mt-1 block text-sm text-fg-secondary">
              {t("row", { drafts: p.items, total: p.support.total })}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
