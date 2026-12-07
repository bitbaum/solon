import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { cite, readCiteQuery } from "@/lib/law/cite/cite";
import { citeHeaders, notModified } from "@/lib/law/cite/http";

export const dynamic = "force-dynamic";

/**
 * One citation, read. `?ref=` as a lawyer writes it (`OR 31`, `Art. 31a Abs. 2 OR`,
 * `SR 220 Art. 31`, `LR 216.0 Art. 1`, `§ 1 ABGB`), or `?act=<id>&path=art_31`;
 * `?jurisdiction=CH|LI` settles an abbreviation both share (ZPO, StGB); `?on=` an
 * ISO date (today by default): a day no held version covers answers `not_held`,
 * never the newer text; `?lang=de|fr|it`, German when the language asked is not
 * held (`langFallback`). Answers carry `coverage` (`held`, `partial`,
 * `not_held`), the article, the version and its dates, the publisher's page, the
 * hash of the words (`contentHash`, also the ETag) and curated deadlines.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = readCiteQuery({
    ref: params.get("ref"),
    act: params.get("act"),
    path: params.get("path"),
    jurisdiction: params.get("jurisdiction"),
    on: params.get("on"),
    lang: params.get("lang"),
  });
  if (!query.ok) return NextResponse.json({ error: query.error }, { status: 400 });
  const result = await cite(db, query.input);
  if (result.error) return NextResponse.json(result, { status: 400 });
  const headers = citeHeaders(result.contentHash);
  if (notModified(request.headers.get("if-none-match"), result.contentHash)) {
    return new NextResponse(null, { status: 304, headers });
  }
  return NextResponse.json(result, { headers });
}
