import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { PAGE_CHARACTERS, lawNumbersNow } from "@/lib/law/numbers";

export const dynamic = "force-dynamic";

/** How many acts each measured place has and how long they are, counted from the text held. */
export async function GET() {
  return NextResponse.json({
    pageCharacters: PAGE_CHARACTERS,
    places: await lawNumbersNow(db),
  });
}
