import { Inbox } from "@bitbaum/adminkit/react";
import { Link } from "@/i18n/navigation";
import { OfficeFrame, BASE, gate } from "@/components/manage/office";
import { inboxNoop } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inbox — Manage Solon", robots: { index: false } };

/**
 * Solon keeps nothing anyone sent that waits for an answer here: requests to
 * hire it arrive by mail, and the plan waitlist promises its addresses are
 * written to once, when the tier opens, and for nothing else (its counts are
 * on Money). So the Inbox opens on where requests come from.
 */
export default async function ManageInbox() {
  const editor = await gate("inbox");
  return (
    <OfficeFrame current="inbox" editor={editor}>
      <Inbox
        product="Solon"
        items={[]}
        reply={inboxNoop}
        setDone={inboxNoop}
        base={BASE}
        emptyAction={{ label: "See how people ask to hire Solon", href: "/hire" }}
        Link={Link}
      />
    </OfficeFrame>
  );
}
