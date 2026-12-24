import { describe, expect, it } from "vitest";
import { admissionTag, openInvite, sealInvite } from "../belonging";
import { EFFECT_CATEGORY, parseEffect } from "../effects";

const at = Date.UTC(2026, 11, 24);
const day = 86_400_000;
const made = () => sealInvite({ organizationId: "org-1", memberId: "member-1" }, at);

describe("an invitation", () => {
  it("opens as what it was made as, for two weeks", () => {
    const { token } = made();
    expect(openInvite(token, at + 13 * day)).toMatchObject({
      organizationId: "org-1",
      memberId: "member-1",
    });
    expect(openInvite(token, at + 15 * day)).toBeNull();
  });

  it("is different each time, so each can be used once", () => {
    expect(openInvite(made().token, at)!.nonce).not.toBe(openInvite(made().token, at)!.nonce);
  });

  it("does not open when anything in it was changed", () => {
    const { token } = made();
    const [head, seal] = token.split(".") as [string, string];
    const other = Buffer.from(
      Buffer.from(head, "base64url").toString().replace("org-1", "org-2"),
    ).toString("base64url");
    for (const bad of [
      `${other}.${seal}`,
      `${head}.${"0".repeat(64)}`,
      head,
      `${token}.x`,
      "",
      ".",
    ])
      expect(openInvite(bad, at), bad).toBeNull();
  });
});

describe("an offered seat", () => {
  it("is tied to one account in one group, without naming the account", () => {
    const tag = admissionTag("org-1", "actor-1");
    expect(tag).not.toContain("actor-1");
    expect(
      new Set([tag, admissionTag("org-2", "actor-1"), admissionTag("org-1", "actor-2")]).size,
    ).toBe(3);
    const effect = { kind: "admit", name: "Ada", tag, invite: "0".repeat(32) };
    expect(parseEffect(effect).ok).toBe(true);
    expect(parseEffect({ ...effect, tag: "actor-1" }).ok).toBe(false);
    expect(EFFECT_CATEGORY.admit).toBe("MEMBERSHIP");
  });
});
