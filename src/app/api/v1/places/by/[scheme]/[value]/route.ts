import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { jurisdictions } from "@/lib/db/places-schema";
import { checkIdentifier, findPlaceByIdentifier } from "@/lib/places/by-identifier";

export const dynamic = "force-dynamic";

type Params = Promise<{ scheme: string; value: string }>;

/**
 * The place that carries a code, as data: `{ slugPath, pack }`. The compare
 * page's "where you are" asks it with the country it found on the reader's
 * device (`iso_3166_1/CH`), so the position itself never leaves the browser;
 * `pack` says whether Solon draws the country's places, to look deeper there.
 * A code nobody holds is a 404 with `code: "not_found"`.
 */
export async function GET(_request: Request, { params }: { params: Params }) {
  const { scheme, value } = await params;
  const asked = checkIdentifier(
    placesConfig,
    decodeURIComponent(scheme),
    decodeURIComponent(value),
  );
  if (!asked) return NextResponse.json({ code: "bad_identifier" }, { status: 400 });
  const slugPath = await findPlaceByIdentifier(db, asked, new Date().toISOString().slice(0, 10));
  if (!slugPath) return NextResponse.json({ code: "not_found" }, { status: 404 });
  const [row] = await db
    .select({ pack: jurisdictions.countryPack })
    .from(jurisdictions)
    .where(and(eq(jurisdictions.slugPath, slugPath), eq(jurisdictions.origin, "state")))
    .limit(1);
  return NextResponse.json(
    { slugPath, pack: row?.pack ?? null },
    { headers: { "cache-control": "public, max-age=3600" } },
  );
}
