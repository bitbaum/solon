import { useTranslations } from "next-intl";
import type { LawLayer } from "@/lib/places/law-layers";

/**
 * The layers of law over one place, nearest first, each with what a person can do about it. One
 * shape on a person's own page and on a public profile. No hooks but the words, so it draws on
 * the server and in the browser.
 */
export default function LawLayers({ layers }: { layers: readonly LawLayer[] }) {
  const t = useTranslations("MyPlaces.layers");
  if (layers.length === 0) return <p className="text-sm text-fg-secondary">{t("none")}</p>;
  return (
    <ul className="divide-y divide-subtle border-y border-subtle">
      {layers.map((layer) => (
        <li key={layer.key} className="py-3">
          <p className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="font-medium text-fg-primary">{layer.name}</span>
            <span className="text-sm tabular-nums text-fg-tertiary">
              {t("acts", { count: layer.acts })}
            </span>
          </p>
          <p className="mt-1 text-sm text-fg-secondary">
            {layer.ways.length > 0
              ? t("ways", { ways: layer.ways.join(" · ") })
              : t(layer.known ? "indirect" : "unknown")}
          </p>
        </li>
      ))}
    </ul>
  );
}
