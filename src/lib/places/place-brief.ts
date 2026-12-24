/**
 * A place in a few lines, for the page of the places a person marked: three figures, the last
 * changes to the law that applies there, and what people propose to change in it.
 */
import type { Database } from "@/lib/db/client";
import type { PlacesConfig } from "@/lib/config/places/schema";
import { UNITS } from "@/lib/config/places/units";
import { listAmendments } from "@/lib/law/amend/store";
import { recentChanges } from "@/lib/law/recent";
import { loadPlaceLaw } from "@/lib/law/place-law";
import { toLocale } from "@/i18n/routing";
import { lawLayers, type LawLayer } from "./law-layers";
import { findPlace } from "./paths";
import { loadPlacePage } from "./place-page";
import { loadProfileFigures } from "./profile-figures";

export interface PlaceBrief {
  /** What its page's address is built from. */
  path: string;
  name: string;
  /** The law that applies there, nearest layer first, and what a person can do about each. */
  layers: LawLayer[];
  /** Whose figures these are: its own, or the nearest place around it that has any. */
  figuresOf: string;
  figures: { key: string; label: string; value: string; year: number; href: string }[];
  changes: { title: string; authority: string; date: string; href: string }[];
  proposals: { title: string; supporters: number; href: string }[];
}

const SHOWN = 3;

/** Only the layers of law over a place, for a public profile that says someone lives there. */
export async function loadPlaceLayers(
  db: Database,
  config: PlacesConfig,
  path: string,
  today: string,
  locale: string,
): Promise<LawLayer[]> {
  const view = await loadPlacePage(db, config, path, today, locale);
  const law = await loadPlaceLaw(db, view?.lawAuthorities ?? [], locale);
  return lawLayers(law, toLocale(locale));
}

/** The place's own figures, else those of the nearest place around it: a commune's canton or country. */
async function nearestFigures(
  db: Database,
  config: PlacesConfig,
  view: NonNullable<Awaited<ReturnType<typeof loadPlacePage>>>,
  locale: string,
) {
  const own = await loadProfileFigures(db, config, view.id, locale);
  if (own.length > 0) return { of: view.name, figures: own };
  for (const around of [...view.partOf].reverse()) {
    const place = around.canonicalPath ? await findPlace(db, config, around.canonicalPath) : null;
    const figures = place ? await loadProfileFigures(db, config, place.id, locale) : [];
    if (figures.length > 0) return { of: around.name, figures };
  }
  return { of: view.name, figures: [] };
}

/** How freely people speak and take part there (World Bank, 0 to 100), and whose score it is. */
export async function loadVoice(
  db: Database,
  config: PlacesConfig,
  view: NonNullable<Awaited<ReturnType<typeof loadPlacePage>>>,
  locale: string,
): Promise<{ of: string; value: number } | null> {
  const { of, figures } = await nearestFigures(db, config, view, locale);
  const voice = figures.find((f) => f.key === "voice");
  return voice ? { of, value: voice.value } : null;
}

export async function loadPlaceBrief(
  db: Database,
  config: PlacesConfig,
  path: string,
  today: string,
  locale: string,
): Promise<PlaceBrief | null> {
  const view = await loadPlacePage(db, config, path, today, locale);
  if (!view) return null;
  const authorities = view.lawAuthorities ?? [];
  const [{ of, figures }, recent, law, ...proposed] = await Promise.all([
    nearestFigures(db, config, view, locale),
    recentChanges(db, authorities, today, locale, SHOWN),
    loadPlaceLaw(db, authorities, locale),
    ...authorities.map((authority) => listAmendments(db, { authority, limit: SHOWN })),
  ]);
  return {
    path: view.canonicalPath ?? path,
    name: view.name,
    layers: lawLayers(law, toLocale(locale)),
    figuresOf: of,
    figures: figures.slice(0, SHOWN).map((f) => ({
      key: f.key,
      label: f.label,
      value: new Intl.NumberFormat(locale, {
        ...(UNITS[f.unit].percent ? { style: "percent" as const } : {}),
        maximumFractionDigits: UNITS[f.unit].figureDecimals,
      }).format(f.value),
      year: f.year,
      href: f.href,
    })),
    changes: recent.changes.map((c) => ({
      title: c.title,
      authority: law.find((a) => a.key === c.authority)?.name ?? c.authority,
      date: c.inForceFrom,
      href: `/law/${c.actId}`,
    })),
    proposals: proposed
      .flat()
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))
      .slice(0, SHOWN)
      .map((a) => ({
        title: a.title,
        supporters: a.support.total,
        href: `/law/amendments/${a.id}`,
      })),
  };
}
