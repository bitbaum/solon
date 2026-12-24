import { getTranslations } from "next-intl/server";
import type { PersonName } from "@/lib/people/store";
import PersonLinks from "./person-links";

/**
 * The profiles that say they live here. Never a number: one person may hold
 * several names, so counting them would count people who are not there.
 */
export default async function PlaceResidents({
  place,
  people,
}: {
  place: string;
  people: readonly PersonName[];
}) {
  if (people.length === 0) return null;
  const t = await getTranslations("Profiles.residents");
  return (
    <section
      aria-labelledby="place-residents"
      className="rounded-surface border border-default bg-surface-base p-5 sm:p-6"
    >
      <h2 id="place-residents" className="font-semibold text-fg-primary">
        {t("title", { place })}
      </h2>
      <PersonLinks people={people} />
      <p className="text-xs text-fg-tertiary">{t("note")}</p>
    </section>
  );
}
