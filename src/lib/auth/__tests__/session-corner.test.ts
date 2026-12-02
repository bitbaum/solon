import { describe, expect, it } from "vitest";
import { sessionCorner } from "../session-corner";

describe("the header's session corner", () => {
  it("claims nothing until the session has arrived", () => {
    expect(sessionCorner({ isPending: true, data: null })).toBe("pending");
    expect(sessionCorner({ isPending: true })).toBe("pending");
  });
  it("shows the account for a signed-in reader, pending or not", () => {
    expect(sessionCorner({ isPending: false, data: { user: { name: "A" } } })).toBe("account");
    expect(sessionCorner({ isPending: true, data: { user: { name: "A" } } })).toBe("account");
  });
  it("offers sign in only once it is known nobody is signed in", () => {
    expect(sessionCorner({ isPending: false, data: null })).toBe("sign-in");
  });
  it("stays neutral while a failed session request may still recover, never claiming sign in", () => {
    expect(sessionCorner({ isPending: false, data: null, error: { status: 503 } })).toBe("pending");
    expect(sessionCorner({ isPending: false, data: null, error: { status: 401 } })).toBe("sign-in");
    expect(
      sessionCorner({ isPending: false, data: null, error: { status: 503 }, givenUp: true }),
    ).toBe("sign-in");
  });
});
