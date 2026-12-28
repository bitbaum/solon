import { afterEach, describe, expect, it, vi } from "vitest";
import { askSilentSitesAgain, publicPage } from "../../../../scripts/lib/public-page";

describe("a public page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    askSilentSitesAgain();
  });

  it("stops waiting for a site that never answers, until it is given another chance", async () => {
    vi.stubEnv("PUBLIC_PAGE_PROXY", "");
    const ask = vi.fn().mockRejectedValue(new Error("timeout"));
    vi.stubGlobal("fetch", ask);
    for (let i = 0; i < 6; i++)
      await expect(publicPage(`https://silent.example/${i}`)).rejects.toThrow();
    expect(ask).toHaveBeenCalledTimes(3);
    askSilentSitesAgain();
    await expect(publicPage("https://silent.example/")).rejects.toThrow();
    expect(ask).toHaveBeenCalledTimes(4);
  });

  it("takes a refusal at its word, even where there is another way", async () => {
    vi.stubEnv("PUBLIC_PAGE_PROXY", "socks5h://127.0.0.1:1");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 403 })));
    expect((await publicPage("https://closed.example/")).status).toBe(403);
  });
});
