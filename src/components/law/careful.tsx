import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { sidesInOrder } from "@/components/places/both-sides";
import type { Serving } from "@/lib/config/places/serving";
import { textIn } from "@/lib/config/services/types";

/**
 * What taking part may cost, shown before the official route of a place more
 * than one authority holds to be its own: what each side's own law can punish,
 * each line with its source.
 */
export default async function Careful({ care, locale }: { care: Serving; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Places.serving" });
  return (
    <div className="space-y-4 rounded-surface border border-strong p-5 sm:p-6" data-careful>
      <h3 className="headline text-xl">{t("careful")}</h3>
      <p className="text-fg-primary">{t("carefulText")}</p>
      {sidesInOrder(care, locale).map((side) => (
        <div key={side.key} className="space-y-2 text-sm">
          <div className="font-semibold text-fg-primary">{textIn(side.name, locale)}</div>
          {side.risks.map((risk) => (
            <div key={risk.text.en} className="space-y-1">
              <p className="text-fg-secondary">{textIn(risk.text, locale)}</p>
              <p className="flex flex-wrap gap-x-4 text-xs text-fg-tertiary">
                {risk.sources.map((source) => (
                  <a
                    key={source.url}
                    href={source.url}
                    className="inline-flex min-h-8 items-center underline"
                    rel="noopener noreferrer"
                  >
                    {source.title}
                  </a>
                ))}
              </p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
