import type { Locale } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ProgrammePut from "./programme-put";

/**
 * On a draft's page: the way back to a reform programme that holds it; and,
 * where the draft was started for a programme that could not take it, that it
 * is not in it and how it gets there.
 */
export default async function ProgrammeBack({
  programmes,
  wanted,
  amendment,
  locale,
}: {
  programmes: readonly { id: string; title: string }[];
  /** The programme the address names, when the draft was started or opened from one. */
  wanted?: string;
  /** The draft whose page this is. */
  amendment: string;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "Reform.back" });
  const missing = wanted && !programmes.some((p) => p.id === wanted);
  if (programmes.length === 0 && !missing) return null;
  // One way back: the programme the reader came from, else the first that holds the draft.
  const shown = [programmes.find((p) => p.id === wanted) ?? programmes[0]].filter((p) => !!p);
  return (
    <div className="space-y-2" data-programme-back>
      {shown.map((programme) => (
        <p key={programme.id} className="text-fg-secondary">
          {t.rich("partOf", {
            title: programme.title,
            link: (text) => (
              <Link
                href={`/law/programmes/${programme.id}`}
                className="font-medium text-fg-primary underline"
              >
                {text}
              </Link>
            ),
          })}
        </p>
      ))}
      {programmes.length > 1 && (
        <p className="text-sm text-fg-tertiary">{t("others", { count: programmes.length - 1 })}</p>
      )}
      {missing && (
        <div className="space-y-3 border-l-2 border-strong pl-3">
          <p className="text-fg-primary">
            {t.rich("notIn", {
              link: (text) => (
                <Link href={`/law/programmes/${wanted}`} className="underline">
                  {text}
                </Link>
              ),
            })}
          </p>
          <ProgrammePut programme={wanted} amendment={amendment} />
        </div>
      )}
    </div>
  );
}
