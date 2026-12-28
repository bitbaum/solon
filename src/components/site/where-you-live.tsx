"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import PlacePicker from "@/components/places/place-picker";
import { Link, useRouter } from "@/i18n/navigation";
import type { SharedTownName, StartPlace } from "@/lib/government/start";
import { readPlaces, toggleMyPlace, useMyPlacesText } from "@/lib/places/my-places";
import { placeHref } from "@/lib/places/place-href";

/**
 * Where do you live? The cities that are built out, or any place by its name; each opens its
 * landing. What was chosen is kept on the reader's device alone, and comes first the next time.
 */
export default function WhereYouLive({
  places,
  shared,
}: {
  places: readonly StartPlace[];
  /** Towns two authorities claim, each with one page; never kept on the device. */
  shared: readonly SharedTownName[];
}) {
  const t = useTranslations("Front");
  const router = useRouter();
  const mine = useMyPlacesText();
  const home = useMemo(() => readPlaces(mine).find((p) => p.kind === "live"), [mine]);
  const hrefOf = (path: string) => places.find((p) => p.path === path)?.href ?? placeHref(path);
  const rest = places.filter((p) => p.path !== home?.path);
  const remember = (path: string, name: string) => {
    if (home?.path !== path) toggleMyPlace({ path, name, kind: "live" });
  };
  return (
    <div className="max-w-xl space-y-5" data-where>
      <div className="flex flex-wrap gap-2">
        {home && (
          <Link href={hrefOf(home.path)} className="btn-primary min-h-14 px-7 text-lg">
            {home.name} →
          </Link>
        )}
        {rest.map((p) => (
          <Link
            key={p.path}
            href={p.href}
            className={`${home ? "btn-secondary" : "btn-primary"} min-h-14 px-7 text-lg`}
            onClick={() => {
              if (!home) remember(p.path, p.name);
            }}
          >
            {p.name}
          </Link>
        ))}
      </div>
      <PlacePicker
        label={t("other")}
        known={shared.map(({ href, ...town }) => ({ ...town, path: href, detail: t("shared") }))}
        onPick={({ path, name }) => {
          if (path.startsWith("/")) return router.push(path);
          remember(path, name);
          router.push(hrefOf(path));
        }}
      />
    </div>
  );
}
