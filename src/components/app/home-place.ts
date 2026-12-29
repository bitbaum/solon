"use client";

import { useMemo } from "react";
import type { StartPlace } from "@/lib/government/start";
import { readPlaces, useMyPlacesText } from "@/lib/places/my-places";
import { placeHref } from "@/lib/places/place-href";

/** The place a reader said they live in, with the address of its page; null until they did. */
export function useHomePlace(towns: readonly StartPlace[]): { name: string; href: string } | null {
  const text = useMyPlacesText();
  return useMemo(() => {
    const live = readPlaces(text).find((p) => p.kind === "live");
    if (!live) return null;
    const town = towns.find((t) => t.path === live.path);
    return { name: town?.name ?? live.name, href: town?.href ?? placeHref(live.path) };
  }, [text, towns]);
}
