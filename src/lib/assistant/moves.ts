/**
 * What the assistant knows of who moves to a place and away from it: the
 * counts the moves page shows (lib/places/flows), for any place they are held
 * for, with what the source says they leave out and the place's dated events.
 * Told in English and in the source's own currency; the page converts.
 */
import { moveEventsAt } from "@/lib/config/moves/events";
import { findSource, type PlacesConfig } from "@/lib/config/places/schema";
import { SERIES_NOTES } from "@/lib/config/statistics/series-notes";
import type { Database } from "@/lib/db/client";
import {
  flowPlaceNamed,
  flowsPlaceAt,
  loadFlowPartners,
  loadPlaceFlows,
  netOf,
  type FlowMeasure,
} from "@/lib/places/flows";
import { movesHref } from "@/lib/places/place-href";
import { localized } from "@/lib/places/place-view";
import { placeLabels } from "@/lib/statistics/read";
import type { ToolResult } from "@/lib/statistics/research";
import { noteFor } from "@/lib/statistics/series-notes";
import { pieces } from "./government";
import type { KnownSource } from "./page";

/** A place flows are held for. */
export interface MovesPlace {
  id: string;
  path: string;
}

/** Years of net figures told; the page draws them all. */
const MOVE_YEARS = 12;
const TOLD_PARTNERS = 5;
const MOVES_PAGES = "/places/moves/";
const PLACE_PAGES = "/places/";

export const whoMovesTool = (here: boolean) => ({
  type: "function" as const,
  function: {
    name: "who_moves",
    description: `Who moves to a place and away from it, from and to where: people, households and income per year, what the figures leave out, and dated political and tax events of those years where collected. Use it for any question about people moving in or out, net migration or where they go.${here ? " Leave place empty for the place of this page." : ""}`,
    parameters: {
      type: "object",
      properties: {
        place: { type: "string", description: "The place's name in English, for example a state" },
      },
      required: [] as string[],
    },
  },
});

/** The place a page is about, where flows are held for it: its moves page, its own page, or its government's. */
export function movesPlaceOfPage(
  db: Database,
  config: PlacesConfig,
  path: string,
  governmentPath: string | null,
): Promise<MovesPlace | null> {
  const named = path.startsWith(MOVES_PAGES)
    ? path.slice(MOVES_PAGES.length)
    : path.startsWith(PLACE_PAGES)
      ? path.slice(PLACE_PAGES.length)
      : governmentPath;
  if (!named) return Promise.resolve(null);
  return flowsPlaceAt(db, config, named).then(
    (place) => place && { id: place.id, path: place.canonicalPath },
  );
}

/** A place's moves as sources. */
export async function moveSources(
  db: Database,
  config: PlacesConfig,
  place: MovesPlace,
): Promise<KnownSource[]> {
  const flows = await loadPlaceFlows(db, config, place.id);
  const counted = flows?.measures[0];
  const years = counted?.periods.filter((p) => netOf(p) !== null) ?? [];
  const latest = years.at(-1);
  if (!flows || !counted || !latest) return [];
  const name = (await placeLabels(db, config, [place.id], "en")).get(place.id)?.name ?? place.path;
  const n = (value: number) => Math.round(value).toLocaleString("en");
  const told = (m: FlowMeasure, value: number) =>
    m.currency ? `${m.currency} ${n(value)}` : n(value);
  const partners = await loadFlowPartners(db, config, place.id, flows, latest.from, "en");
  const top = (side: "in" | "out") =>
    partners
      .flatMap((p) => {
        const value = p.values[counted.kind]?.[side];
        return value === null || value === undefined ? [] : [{ name: p.name, value }];
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, TOLD_PARTNERS)
      .map((p) => `${p.name} ${n(p.value)}`)
      .join(", ");
  const others = flows.measures.slice(1).flatMap((m) => {
    const at = m.periods.find((p) => p.from === latest.from);
    return at && at.in !== null && at.out !== null
      ? [`${m.kind}: arrived ${told(m, at.in)}, left ${told(m, at.out)}`]
      : [];
  });
  const notes = flows.sources.flatMap((s) => {
    const source = findSource(config, s.sourceKey);
    const note = noteFor(SERIES_NOTES, config, {
      source: s.sourceKey,
      metric: counted.metric,
      place: place.id,
    });
    return source ? [{ source, note }] : [];
  });
  const limits = notes.flatMap(({ note }) =>
    note
      ? [
          note.reliability,
          note.methodology,
          ...note.limits,
          ...note.breaks.map((b) => b.says),
        ].flatMap((text) => (text ? [localized(text, "en")] : []))
      : [],
  );
  const happened = moveEventsAt(place.path);
  const events = happened
    ? [
        `Dated events follow, chosen by this rule, not by the figures. ${happened.rule} Say a figure came "after" an event, never "because of" it: nothing here shows that any event moved anybody.`,
        ...happened.events.map(
          (e) => `${e.effective}: ${e.title.en} (${e.actors.map((a) => a.name).join(", ")}).`,
        ),
      ]
    : [];
  return pieces(
    `Who moves, ${name} (${notes.map((s) => s.source.publisher).join(", ")})`,
    [
      `In ${latest.year}, counted in ${counted.kind}: ${told(counted, latest.in!)} arrived and ${told(counted, latest.out!)} left: net ${told(counted, netOf(latest)!)} (arrived minus left).${others.length ? ` The same year in ${others.join("; ")}.` : ""}`,
      `Most arrivals in ${latest.year} came from: ${top("in")}.`,
      `Most who left in ${latest.year} went to: ${top("out")}.`,
      `Net ${counted.kind} by year: ${years
        .slice(-MOVE_YEARS)
        .map((y) => `${y.year}: ${n(netOf(y)!)}`)
        .join("; ")}. The data begin in ${years[0]!.year}.`,
      ...limits,
      "The figures say nothing about why anyone moved.",
      ...events,
    ],
    movesHref(place.path),
  );
}

/** The tool: the place the model names, else the place of the page. */
export async function runWhoMoves(
  db: Database,
  config: PlacesConfig,
  args: Record<string, unknown>,
  here: MovesPlace | null,
): Promise<ToolResult> {
  const named = String(args.place ?? "").trim();
  const place = (named ? await flowPlaceNamed(db, named) : null) ?? (named ? null : here);
  const sources = place ? await moveSources(db, config, place) : [];
  return {
    summary: sources.length
      ? "read who moves"
      : named
        ? "no count of moves is held for a place of this name"
        : "no figures for this place; name a place",
    sources,
  };
}

/** The moves page a reader is on, as sources; null where the address is not one. */
export async function movesPage(
  db: Database,
  config: PlacesConfig,
  path: string,
): Promise<KnownSource[] | null> {
  if (!path.startsWith(MOVES_PAGES)) return null;
  const place = await movesPlaceOfPage(db, config, path, null);
  return place ? moveSources(db, config, place) : [];
}
