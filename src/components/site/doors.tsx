"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DOORS } from "@/lib/config/services/doors";

/** The six doors of a town's page: press one, then the thing. */
export default function Doors({ town, more }: { town: string; more?: string | null }) {
  const t = useTranslations("Wants");
  const start = useTranslations("Start");
  return (
    <div className="space-y-2" data-doors>
      <ul className="grid grid-cols-2 gap-2">
        {DOORS.map((door) => (
          <li key={door}>
            <Link
              href={`${town}/for/${door}`}
              className="btn-secondary h-full min-h-16 w-full px-3 text-center text-base leading-tight"
            >
              {t(`doors.${door}`)}
            </Link>
          </li>
        ))}
      </ul>
      {more && (
        <Link
          href={more}
          className="inline-flex min-h-12 items-center text-lg text-fg-primary underline underline-offset-4"
        >
          {start("more")}
        </Link>
      )}
    </div>
  );
}
