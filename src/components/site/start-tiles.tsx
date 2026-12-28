"use client";

import { useTranslations } from "next-intl";
import { askHere } from "@/components/government/ask-here";
import { Link } from "@/i18n/navigation";
import type { Tile } from "@/lib/government/start";

const BUTTON = "btn-secondary min-h-12 w-full text-base";

/** Press what you need: its page, or the question box, asked for you. */
export default function StartTiles({
  tiles,
  more,
}: {
  tiles: readonly Tile[];
  /** The page with everything else this place has. */
  more?: string | null;
}) {
  const t = useTranslations("Start");
  return (
    <div className="space-y-2" data-tiles>
      <ul className="grid gap-2">
        {tiles.map(({ key, href }) => (
          <li key={key}>
            {href ? (
              <Link href={href} className={BUTTON}>
                {t(`tiles.${key}`)}
              </Link>
            ) : (
              <button type="button" className={BUTTON} onClick={() => askHere(t(`tiles.${key}`))}>
                {t(`tiles.${key}`)}
              </button>
            )}
          </li>
        ))}
      </ul>
      {more && (
        <Link
          href={more}
          className="inline-flex min-h-12 items-center text-lg text-fg-primary underline underline-offset-4"
        >
          {t("more")}
        </Link>
      )}
    </div>
  );
}
