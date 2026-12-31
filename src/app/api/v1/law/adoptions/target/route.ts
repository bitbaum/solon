import { NextResponse } from "next/server";
import { toLocale } from "@/i18n/routing";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { targetForPlace } from "@/lib/law/adopt/target";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";

export const dynamic = "force-dynamic";

/**
 * The authority a draft for a place would be proposed to:
 * `?path=switzerland/zurich&locale=de`. A place that makes no law of its own
 * that Solon knows answers with the nearest authority around it, and says so
 * (`exact: false`).
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const path = (params.get("path") ?? "").slice(0, 300);
  if (!path) return NextResponse.json({ error: "path is required" }, { status: 400 });
  const locale = toLocale(params.get("locale") ?? "en");
  const today = new Date().toISOString().slice(0, 10);
  const target = await targetForPlace(db, placesConfig, path, today, locale);
  if (!target) return NextResponse.json({ error: "no authority for this place" }, { status: 404 });
  return NextResponse.json({
    ...target,
    name: authorityName(await loadAuthorityNames(locale), target.authority),
  });
}
