import { NextResponse } from "next/server";
import { toLocale } from "@/i18n/routing";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { loadPlaceBrief } from "@/lib/places/place-brief";

export const dynamic = "force-dynamic";

/** One place in a few lines, by its path: `?path=switzerland/zurich&locale=de`. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const path = (params.get("path") ?? "").slice(0, 300);
  if (!path) return NextResponse.json({ error: "path is required" }, { status: 400 });
  const today = new Date().toISOString().slice(0, 10);
  const brief = await loadPlaceBrief(
    db,
    placesConfig,
    path,
    today,
    toLocale(params.get("locale") ?? "en"),
  );
  return brief
    ? NextResponse.json(brief)
    : NextResponse.json({ error: "no such place" }, { status: 404 });
}
