import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { isSameOrigin } from "@/lib/auth/actor";
import { db } from "@/lib/db/client";
import { proposals } from "@/lib/db/schema";
import { isFounder } from "@/lib/domain/founder";
import { isLawTarget } from "@/lib/domain/law-visibility";
import { openSession } from "@/lib/domain/voting";

/**
 * Open the voting session for a DRAFT proposal. Deliberately permissionless
 * in v1: the proposal is already signed and public, opening only starts the
 * clock, and it can happen exactly once (one session per proposal). The
 * rules — electorate, threshold, quorum, eligibility — are snapshotted here.
 * The one exception is a law change, which only the founder opens.
 */
export async function POST(req: Request, ctx: { params: Promise<{ proposalId: string }> }) {
  const params = await ctx.params;
  try {
    const [proposal] = await db
      .select({ target: proposals.target })
      .from(proposals)
      .where(eq(proposals.id, params.proposalId));
    const law = isLawTarget(proposal?.target);
    if (law && !(isSameOrigin(req) && isFounder((await auth())?.actorId))) {
      return NextResponse.json(
        { opened: false, error: "Only the founder can open a law change." },
        { status: 403 },
      );
    }
    const session = await openSession(params.proposalId, { approvedByFounder: law });
    return NextResponse.json({ opened: true, session }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "failed to open session";
    return NextResponse.json(
      { opened: false, error: message },
      { status: message.includes("not found") ? 404 : 409 },
    );
  }
}
