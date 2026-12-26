import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { textIn } from "@/lib/config/services/types";
import { GOVERNMENTS, placePath } from "@/lib/government/governments";

/** Where the reader lives: every answer depends on it, so it is one tap away. */
export default function PlaceSwitch({ current, locale }: { current: string; locale: string }) {
  const t = useTranslations("Government");
  return (
    <nav aria-label={t("where")} className="flex flex-wrap gap-2" data-place-switch>
      {GOVERNMENTS.map((g) => (
        <Link
          key={g.id}
          href={placePath(g)}
          aria-current={g.id === current ? "page" : undefined}
          className={`${g.id === current ? "btn-primary" : "btn-secondary"} min-h-11`}
        >
          {textIn(g.place, locale)}
        </Link>
      ))}
    </nav>
  );
}
