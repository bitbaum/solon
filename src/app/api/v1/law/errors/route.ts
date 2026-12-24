import { NextResponse } from "next/server";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { FAULT_SOURCES } from "@/lib/config/law/fault-sources";
import { LAW_FAULTS } from "@/lib/law/faults";

/**
 * Errors found in the text of the law: references to what is repealed or missing, language
 * versions that differ. `?authority=` is an authority key, `?act=` a systematic number. Each
 * names its source; `sources` gives the project, its licence and the day of the text it checked.
 */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const authority = params.get("authority");
  const act = params.get("act")?.trim();
  if (authority && !LAW_AUTHORITIES.some((a) => a.key === authority)) {
    return NextResponse.json({ error: "authority is not a known authority key" }, { status: 400 });
  }
  const errors = LAW_FAULTS.filter(
    (f) => (!authority || f.authority === authority) && (!act || f.act === act),
  );
  return NextResponse.json({ total: errors.length, sources: FAULT_SOURCES, errors });
}
