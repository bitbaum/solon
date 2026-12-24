"use client";

import { useActionState, useState } from "react";
import { TextBox } from "@/components/chat/text-box";
import { Link } from "@/i18n/navigation";
import {
  askAction,
  inviteAction,
  leaveAction,
  takeSeatAction,
  type BelongState,
} from "@/lib/domain/belonging-actions";

const Problem = ({ state }: { state: BelongState }) =>
  state.problem ? (
    <p role="alert" className="text-sm font-medium text-fg-primary">
      {state.problem}
    </p>
  ) : null;

/** Makes a link that lets one person ask for a seat. */
export function InviteButton({ org }: { org: string }) {
  const [state, act, busy] = useActionState(inviteAction, {});
  const [copied, setCopied] = useState(false);
  const url = state.invitation ? `${window.location.origin}${state.invitation.path}` : null;
  return (
    <form action={act} className="space-y-4">
      <input type="hidden" name="org" value={org} />
      {url && state.invitation && (
        <div className="space-y-3" role="status">
          <label className="block text-sm font-medium text-fg-primary">
            Send this link to one person
            <input
              readOnly
              value={url}
              onFocus={(event) => event.currentTarget.select()}
              className="field mt-2"
            />
          </label>
          <p className="text-sm text-fg-secondary">
            It works once, until {state.invitation.until}. What they ask is put to the members in
            your name.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              void navigator.clipboard.writeText(url).then(
                () => setCopied(true),
                () => setCopied(false),
              )
            }
          >
            {copied ? "Copied" : "Copy the link"}
          </button>
        </div>
      )}
      <Problem state={state} />
      <button type="submit" disabled={busy} className="btn-secondary min-h-11">
        {url ? "Make another" : "Make an invitation"}
      </button>
    </form>
  );
}

/** Asks for a seat with the invitation the person opened. */
export function AskToJoin({ invite, name }: { invite: string; name: string }) {
  const [state, act, busy] = useActionState(askAction, {});
  if (state.asked)
    return (
      <div className="space-y-4" role="status">
        <p>Your request is with the members, and the vote has started.</p>
        <Link href={`/proposals/${state.asked}`} className="btn-primary">
          See how it goes
        </Link>
      </div>
    );
  return (
    <form action={act} className="space-y-5">
      <input type="hidden" name="invite" value={invite} />
      <TextBox
        id="ask-name"
        name="name"
        label="Your name, as members will see it"
        multiline={false}
        defaultValue={name}
        required
        maxLength={80}
      />
      <TextBox
        id="ask-why"
        name="why"
        label="Why you want to join (you can leave this empty)"
        maxLength={2000}
      />
      <p className="text-sm">Your name and these words are public, in the group&apos;s record.</p>
      <Problem state={state} />
      <button type="submit" disabled={busy} className="btn-primary">
        Ask to join
      </button>
    </form>
  );
}

export function TakeSeat({ org }: { org: string }) {
  const [state, act, busy] = useActionState(takeSeatAction, {});
  return (
    <form action={act} className="space-y-4">
      <input type="hidden" name="org" value={org} />
      <Problem state={state} />
      <button type="submit" disabled={busy} className="btn-primary">
        Take my seat
      </button>
    </form>
  );
}

/** Leaves at once; the text around it has said what that does. */
export function LeaveGroup({ org, name }: { org: string; name: string }) {
  const [state, act, busy] = useActionState(leaveAction, {});
  return (
    <form action={act} className="space-y-4">
      <input type="hidden" name="org" value={org} />
      <Problem state={state} />
      <button type="submit" disabled={busy} className="btn-secondary min-h-11">
        Leave {name} now
      </button>
    </form>
  );
}
