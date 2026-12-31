import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AdoptionSummary } from "@/lib/law/adopt/store";
import { authorityName, readerAuthorityNames } from "@/lib/law/authority-names";

/**
 * Drafts made from a model, as one list with one row anatomy: on the model
 * act the place each is for, on a place the act each takes as its model; then
 * how many changes it makes and how many stand behind it. Newest first, never
 * ranked: a count says what it counts and nothing about which draft is better.
 */
export default async function AdoptionList({
  adoptions,
  by,
}: {
  adoptions: readonly AdoptionSummary[];
  /** `model`: the page is the model act's. `place`: the page is the place's. */
  by: "model" | "place";
}) {
  const t = await getTranslations("Adopt.list");
  const support = await getTranslations("Amend.list");
  const names = await readerAuthorityNames();
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {adoptions.map((a) => {
        const counts = t("row", {
          changes: a.changes,
          support: support("supporters", { total: a.support.total }),
        });
        return (
          <li key={a.id}>
            <Link href={`/law/adoptions/${a.id}`} className="block min-h-11 py-4 hover:opacity-80">
              <span className="block font-medium text-fg-primary">
                {by === "model"
                  ? t("forPlace", { place: authorityName(names, a.adoptedFor) })
                  : (a.actTitle ?? a.title)}
              </span>
              <span className="mt-1 block text-sm text-fg-secondary">
                {by === "model"
                  ? counts
                  : t("rowFrom", { place: authorityName(names, a.authority), counts })}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
