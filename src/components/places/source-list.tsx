import type { PlaceSource } from "@/lib/places/place-view";
import type { PlacesTranslator } from "./translator";

/** The registered sources behind what a page shows, each with its retrieval and licence. */
export default function SourceList({
  sources,
  t,
  heading = true,
}: {
  sources: PlaceSource[];
  t: PlacesTranslator;
  /** False where the list sits under a title of its own (a folded part). */
  heading?: boolean;
}) {
  if (sources.length === 0) {
    return null;
  }
  return (
    <section>
      {heading && <h2 className="mb-3 font-semibold text-fg-primary">{t("sources.title")}</h2>}
      <ul className="space-y-3 text-sm">
        {sources.map((source) => (
          <li key={`${source.publisher}-${source.dataset}`} className="text-fg-secondary">
            <a
              href={source.homepage}
              className="text-fg-primary hover:underline"
              rel="noopener noreferrer"
            >
              {source.attribution ?? `${source.publisher}: ${source.dataset}`}
            </a>
            <span className="block text-xs">
              {t("sources.retrieved", { date: source.retrievedAt })} ·{" "}
              {t("sources.licence", { licence: source.licence })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
