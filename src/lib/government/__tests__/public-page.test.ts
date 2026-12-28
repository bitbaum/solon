import { afterEach, describe, expect, it, vi } from "vitest";
import { askSilentSitesAgain, publicPage } from "../../../../scripts/lib/public-page";

describe("a public page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    askSilentSitesAgain();
  });

  it("stops waiting for a site that never answers, until it is given another chance", async () => {
    const ask = vi.fn().mockRejectedValue(new Error("timeout"));
    vi.stubGlobal("fetch", ask);
    for (let i = 0; i < 6; i++)
      await expect(publicPage(`https://silent.example/${i}`)).rejects.toThrow();
    expect(ask).toHaveBeenCalledTimes(3);
    askSilentSitesAgain();
    await expect(publicPage("https://silent.example/")).rejects.toThrow();
    expect(ask).toHaveBeenCalledTimes(4);
  });
});
