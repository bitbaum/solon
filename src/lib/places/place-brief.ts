/**
 * A place in a few lines, for the page of the places a person marked: three figures, the last
 * changes to the law that applies there, and what people propose to change in it.
 */
import type { Database } from "@/lib/db/client";
import type { PlacesConfig } from "@/lib/config/places/schema";
import { UNITS } from "@/lib/config/places/units";
import { listAmendments } from "@/lib/law/amend/store";
import { recentChanges } from "@/lib/law/recent";
import { loadPlacePage } from "./place-page";
import { loadProfileFigures } from "./profile-figures";

export interface PlaceBrief {
  name: string;
  figures: { key: string; label: string; value: string; year: number; href: string }[];
  changes: { title: string; date: string; href: string }[];
  proposals: { title: string; supporters: number; href: string }[];
}

const SHOWN = 3;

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
  const [figures, recent, ...proposed] = await Promise.all([
    loadProfileFigures(db, config, view.id, locale),
    recentChanges(db, authorities, today, locale, SHOWN),
    ...authorities.map((authority) => listAmendments(db, { authority, limit: SHOWN })),
  ]);
  return {
    name: view.name,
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
