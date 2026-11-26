import { NextResponse } from "next/server";
import { foundingGaps, founderRule } from "@/lib/domain/founder";
import { unfoundedOrganizations } from "@/lib/domain/membership";
import { bucketIndexSize } from "@/lib/places/photo-bucket-index";
import { drainStatus } from "@/lib/places/photo-drain";

export const dynamic = "force-dynamic";

/**
 * Always 200 while the server answers: the fleet's uptime sweep reads 5xx as
 * down. What an operator must fix — an organization nobody can join — travels
 * as `warnings`, so it is seen before a visitor hits it. `placePhotos` is the
 * move of place photographs out of Postgres into the bucket (rows and bytes
 * left, how the table's space was given back) and how many objects pages may
 * draw straight from the bucket: read from memory, no query.
 */
export async function GET() {
  const placePhotos = { drain: drainStatus(), inBucket: bucketIndexSize() };
  try {
    const warnings = foundingGaps(await unfoundedOrganizations(), founderRule()).map(
      (gap) => gap.problem,
    );
    return NextResponse.json({ status: "ok", warnings, placePhotos });
  } catch (error) {
    console.error("health: founding check failed", error);
    return NextResponse.json({
      status: "ok",
      warnings: ["founding check failed; see logs"],
      placePhotos,
    });
  }
}
