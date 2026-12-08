"use server";

import { redirect } from "next/navigation";
import { FIELDS } from "@bitbaum/adminkit";
import { editorFor, editors } from "@/lib/blog/editors";

/**
 * The back office's form actions. In Solon a seat comes from a vote, never
 * from an invitation link: "invite" and "remove" open a membership proposal in
 * Solon's own organization, pre-filled, for its members to decide.
 */

async function proposal(title: string, body: string): Promise<never> {
  const all = await editors();
  const params = new URLSearchParams({
    org: all?.orgSlug ?? "",
    category: "MEMBERSHIP",
    title,
    body,
  });
  redirect(`/propose?${params.toString()}`);
}

export async function invite(form: FormData) {
  if (!(await editorFor())) return;
  const role = String(form.get(FIELDS.role) ?? "staff");
  await proposal(
    "Add a person who runs Solon",
    `Proposed: give a new person a seat in this organization, so they can run Solon's back office and write its blog (${role}). Name them below, and say why.`,
  );
}

export async function remove(form: FormData) {
  if (!(await editorFor())) return;
  const user = String(form.get(FIELDS.user) ?? "");
  const who = (await editors())?.people.find((p) => p.actorId === user)?.name ?? "this member";
  await proposal(
    `End ${who}'s seat`,
    `Proposed: ${who} no longer runs Solon's back office. Say why.`,
  );
}

/** No invitation links exist in Solon, so there is never one to withdraw. */
export async function revoke(_form: FormData) {
  void _form;
}

/** Nothing in Solon's Inbox can be answered from here yet (see its empty state). */
export async function inboxNoop(_form: FormData) {
  void _form;
}
