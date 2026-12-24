"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { checkAssistantRequest } from "@/lib/chat/rate-limit";
import { REFUSAL_COPY, askToJoin, invite, leave, takeSeat } from "./belonging";
import { orgBySlug } from "./org";

export interface BelongState {
  problem?: string;
  /** The path of an invitation just made, and the day it ends. */
  invitation?: { path: string; until: string };
  /** Where a request just made is voted on. */
  asked?: string;
  done?: true;
}

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

/** The signed-in person, within a limit, or why not. */
async function person(): Promise<{ actorId: string } | { problem: string }> {
  const session = await auth().catch(() => null);
  if (!session?.actorId) return { problem: "Please sign in again." };
  if (!(await checkAssistantRequest(session.actorId, "belonging")).allowed)
    return { problem: "That was a lot at once. Please wait a few minutes." };
  return { actorId: session.actorId };
}

export async function inviteAction(_: BelongState, form: FormData): Promise<BelongState> {
  const who = await person();
  if ("problem" in who) return who;
  const org = await orgBySlug(text(form, "org"));
  if (!org) return { problem: REFUSAL_COPY.noGroup };
  const made = await invite(org.id, who.actorId);
  if (!made.ok) return { problem: REFUSAL_COPY[made.refusal] };
  const query = new URLSearchParams({ org: org.slug, invite: made.token });
  return {
    invitation: { path: `/join?${query}`, until: made.expires.toISOString().slice(0, 10) },
  };
}

export async function askAction(_: BelongState, form: FormData): Promise<BelongState> {
  const who = await person();
  if ("problem" in who) return who;
  const asked = await askToJoin(text(form, "invite"), who.actorId, {
    name: text(form, "name"),
    why: text(form, "why"),
  });
  return asked.ok ? { asked: asked.proposalId } : { problem: REFUSAL_COPY[asked.refusal] };
}

const inGroup = (act: typeof takeSeat | typeof leave) =>
  async function (form: FormData): Promise<BelongState> {
    const who = await person();
    if ("problem" in who) return who;
    const org = await orgBySlug(text(form, "org"));
    if (!org) return { problem: REFUSAL_COPY.noGroup };
    const done = await act(org.id, who.actorId);
    if (!done.ok) return { problem: REFUSAL_COPY[done.refusal] };
    revalidatePath("/[locale]", "layout");
    return { done: true };
  };

export async function takeSeatAction(_: BelongState, form: FormData): Promise<BelongState> {
  return inGroup(takeSeat)(form);
}

export async function leaveAction(_: BelongState, form: FormData): Promise<BelongState> {
  return inGroup(leave)(form);
}
