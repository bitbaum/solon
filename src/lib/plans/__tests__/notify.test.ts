import { describe, expect, it } from "vitest";
import { notifyWaitlist, waitlistMail } from "../notify";

const entry = { email: "ada@example.ch", tier: "plus", locale: "de", source: "pricing" };
const fresh = () => ({ windowStart: 0, sent: 0, held: 0 });

describe("telling the owner about the waitlist", () => {
  it("writes one mail naming the address, the tier and where it was asked", () => {
    const mail = waitlistMail(entry);
    expect(mail.subject).toBe("Solon waitlist: plus");
    expect(mail.text).toContain("ada@example.ch");
    expect(mail.text).toContain("Language: de");
    expect(mail.text).toContain("Asked from: pricing");
    expect(mail.replyTo).toBe("ada@example.ch");
  });

  it("sends nothing when no mail transport is configured", async () => {
    let sent = 0;
    const r = await notifyWaitlist(entry, { configured: false, send: async () => sent++ });
    expect(r).toBe("off");
    expect(sent).toBe(0);
  });

  it("sends at most twenty an hour and counts the rest in the next mail", async () => {
    const mails: string[] = [];
    const s = fresh();
    const send = async (m: { text?: string }) => void mails.push(m.text ?? "");
    for (let i = 0; i < 25; i++)
      await notifyWaitlist(entry, { configured: true, send, now: 1_000 + i, state: s });
    expect(mails).toHaveLength(20);
    // An hour later the next one goes, and says how many came without a mail.
    expect(await notifyWaitlist(entry, { configured: true, send, now: 3_601_000, state: s })).toBe(
      "sent",
    );
    expect(mails.at(-1)).toContain("5 more joined");
  });

  it("does not fail the visitor when the mail does not go", async () => {
    const send = async () => {
      throw new Error("down");
    };
    await expect(
      notifyWaitlist(entry, { configured: true, send, now: 1, state: fresh() }),
    ).resolves.toBe("sent");
  });
});
