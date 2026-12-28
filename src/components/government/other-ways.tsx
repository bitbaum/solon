import { useTranslations } from "next-intl";
import Disclosure from "@/components/ui/disclosure";
import { Link } from "@/i18n/navigation";
import type { OtherWay } from "@/lib/config/services/life-event";
import { textIn } from "@/lib/config/services/types";

/** The same end reached another way, each with its price and where it is better than this page. */
export default function OtherWays({ ways, locale }: { ways: readonly OtherWay[]; locale: string }) {
  const t = useTranslations("Government.plan");
  const link = "inline-flex min-h-11 items-center underline underline-offset-4";
  return (
    <Disclosure title={t("ways")} hint={t("waysHint")}>
      <ul className="space-y-5">
        {ways.map((way) => (
          <li key={way.name.en} className="space-y-1">
            <p className="font-semibold text-fg-primary">{textIn(way.name, locale)}</p>
            <p className="text-fg-tertiary">{textIn(way.cost, locale)}</p>
            <p className="text-fg-primary">{textIn(way.text, locale)}</p>
            {way.link && (
              <a href={way.link.url} className={link} target="_blank" rel="noopener noreferrer">
                {textIn(way.link.label, locale)} ↗
              </a>
            )}
          </li>
        ))}
      </ul>
      <Link href="/change" className={link}>
        {t("simplerLaw")}
      </Link>
    </Disclosure>
  );
}
