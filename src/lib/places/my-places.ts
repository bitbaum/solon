"use client";

/**
 * The places a person says are theirs: where they live, and others they follow. Kept in
 * their browser and nowhere else, because where someone lives, beside what they want changed,
 * is theirs to give; no account is needed and nothing is sent when they choose. Showing the
 * list asks for each place's public page data, the same request as opening its page.
 */
import { useSyncExternalStore } from "react";

export type MyPlaceKind = "live" | "follow";
export interface MyPlace {
  /** The place's canonical path, what its page's address is built from. */
  path: string;
  name: string;
  kind: MyPlaceKind;
}

const KEY = "solon.my-places";
/** Enough for a life lived in several places, bounded for the page that loads them. */
export const MY_PLACES_MAX = 12;
const PATH = /^[a-z0-9_][a-z0-9_'’.-]*(\/[a-z0-9_][a-z0-9_'’.-]*){0,9}$/;

/** What was stored, with anything that is not a place of ours left out. Pure. */
export function readPlaces(json: string | null): MyPlace[] {
  try {
    const saved: unknown = JSON.parse(json ?? "[]");
    if (!Array.isArray(saved)) return [];
    const seen = new Set<string>();
    return saved
      .filter(
        (p): p is MyPlace =>
          typeof p?.path === "string" &&
          PATH.test(p.path) &&
          typeof p.name === "string" &&
          p.name.length > 0 &&
          (p.kind === "live" || p.kind === "follow") &&
          !seen.has(p.path) &&
          !!seen.add(p.path),
      )
      .map(({ path, name, kind }) => ({ path, name, kind }))
      .slice(0, MY_PLACES_MAX);
  } catch {
    return [];
  }
}

/** Marks a place, or unmarks it when it already carries that mark; homes come first. Pure. */
export function toggled(places: readonly MyPlace[], place: MyPlace): MyPlace[] {
  const had = places.find((p) => p.path === place.path);
  const rest = places.filter((p) => p.path !== place.path);
  if (had?.kind === place.kind) return rest;
  const next = [place, ...rest];
  return [
    ...next.filter((p) => p.kind === "live"),
    ...next.filter((p) => p.kind === "follow"),
  ].slice(0, MY_PLACES_MAX);
}

const listeners = new Set<() => void>();
/** For this page only, where the browser keeps nothing (private mode). */
let memory: string | null = null;

function raw(): string {
  try {
    return localStorage.getItem(KEY) ?? memory ?? "[]";
  } catch {
    return memory ?? "[]";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function toggleMyPlace(place: MyPlace) {
  memory = JSON.stringify(toggled(readPlaces(raw()), place));
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Kept in memory for this page instead.
  }
  listeners.forEach((l) => l());
}

/** The stored places as text, which changes only when they do; null until the browser is read. */
export const useMyPlacesText = (): string | null =>
  useSyncExternalStore(subscribe, raw, () => null);
