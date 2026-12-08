import { People } from "@bitbaum/adminkit/react";
import { OfficeFrame, gate } from "@/components/manage/office";
import { editors } from "@/lib/blog/editors";
import { invite, remove, revoke } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "People — Manage Solon", robots: { index: false } };

/**
 * Who runs Solon: the human members of its own organization. Adding or
 * removing someone opens a membership proposal there (../actions.ts): a seat
 * comes from a vote, so there are no invitation links to show or withdraw.
 */
export default async function ManagePeople() {
  const editor = await gate("people");
  const all = await editors();
  return (
    <OfficeFrame
      current="people"
      editor={editor}
      lead="The people who run Solon are the human members of its own organization. Adding or removing one is a proposal its members vote on."
    >
      <People
        product="Solon"
        managers={(all?.people ?? []).map((p) => ({
          userId: p.actorId,
          name: p.name,
          email: null,
          role: p.role,
        }))}
        pending={[]}
        events={[]}
        actor={{ userId: editor.actorId, role: editor.role }}
        invite={invite}
        revoke={revoke}
        remove={remove}
      />
    </OfficeFrame>
  );
}
