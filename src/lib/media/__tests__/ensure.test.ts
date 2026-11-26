import { describe, expect, it, vi } from "vitest";
import { ensureMedia, envFileText, ENV_MARKER, mediaPlan, type EnsureDeps } from "../ensure";
import type { MediaManifest } from "../variants";

const FULL = {
  SELF_HOST: "1",
  PHOTOS_S3_ENDPOINT: "https://acct.r2.example",
  PHOTOS_S3_BUCKET: "solon-photos",
  PHOTOS_S3_ACCESS_KEY_ID: "id",
  PHOTOS_S3_SECRET_ACCESS_KEY: "secret",
  MEDIA_PUBLIC_BASE: "https://media.example/",
};

const manifest: MediaManifest = {
  photos: { city: { hash: "abc", width: 1000, height: 500, widths: [640, 960, 1000] } },
};

function deps(held: Set<string>, answer: { status: number; contentType: string | null }) {
  const put = vi.fn(async (key: string) => void held.add(key));
  const render = vi.fn(async () => Buffer.from("x"));
  const fetchPublic = vi.fn(async () => answer);
  const d: EnsureDeps = {
    exists: async (key) => held.has(key),
    render,
    put,
    fetchPublic,
    log: () => undefined,
  };
  return { d, put, render, fetchPublic };
}

describe("whether the build looks at the bucket", () => {
  it("does nothing off the box", () => {
    expect(mediaPlan({ ...FULL, SELF_HOST: undefined }).run).toBe(false);
    expect(mediaPlan({ ...FULL, SELF_HOST: undefined, MEDIA_ENSURE: "1" }).run).toBe(true);
  });

  it("serves from the app when any setting is missing", () => {
    for (const key of Object.keys(FULL).filter((k) => k !== "SELF_HOST")) {
      const plan = mediaPlan({ ...FULL, [key]: "" });
      expect(plan.run, key).toBe(false);
      if (!plan.run) expect(plan.reason).toContain(key);
    }
  });

  it("leaves an explicit base alone", () => {
    expect(mediaPlan({ ...FULL, NEXT_PUBLIC_MEDIA_BASE: "https://x.example" })).toMatchObject({
      run: false,
      explicit: true,
    });
  });

  it("runs with everything set, the base without its trailing slash", () => {
    expect(mediaPlan(FULL)).toMatchObject({ run: true, base: "https://media.example" });
  });
});

describe("filling the bucket and switching it on", () => {
  it("sends only the missing variants, then switches on when the public check passes", async () => {
    const held = new Set(["photos/city.abc/640.avif", "photos/city.abc/640.webp"]);
    const { d, put, render, fetchPublic } = deps(held, {
      status: 200,
      contentType: "image/webp",
    });
    const result = await ensureMedia(manifest, "https://media.example", d);
    expect(result).toMatchObject({ enabled: true, checked: 6, uploaded: 4 });
    expect(render).toHaveBeenCalledTimes(4);
    expect(put).toHaveBeenCalledWith("photos/city.abc/960.avif", expect.any(Buffer), "image/avif");
    expect(fetchPublic).toHaveBeenCalledWith("https://media.example/photos/city.abc/640.webp");
  });

  it("renders nothing when the bucket already holds everything", async () => {
    const all = new Set(
      [640, 960, 1000].flatMap((w) => [`photos/city.abc/${w}.avif`, `photos/city.abc/${w}.webp`]),
    );
    const { d, render } = deps(all, { status: 200, contentType: "image/webp" });
    expect((await ensureMedia(manifest, "https://media.example", d)).enabled).toBe(true);
    expect(render).not.toHaveBeenCalled();
  });

  it("stays off when the public address does not answer with the image", async () => {
    for (const answer of [
      { status: 404, contentType: "text/html" },
      { status: 200, contentType: "text/html" },
      { status: 403, contentType: null },
    ]) {
      const { d } = deps(new Set(), answer);
      const result = await ensureMedia(manifest, "https://media.example", d);
      expect(result.enabled).toBe(false);
      expect(result.reason).toContain("public domain");
    }
  });

  it("lets a failing upload throw, for the script to keep photographs on the app", async () => {
    const { d } = deps(new Set(), { status: 200, contentType: "image/webp" });
    d.put = async () => {
      throw new Error("denied");
    };
    await expect(ensureMedia(manifest, "https://media.example", d)).rejects.toThrow("denied");
  });

  it("writes a file the script recognises as its own", () => {
    expect(envFileText("https://media.example")).toBe(
      `${ENV_MARKER}\nNEXT_PUBLIC_MEDIA_BASE=https://media.example\n`,
    );
  });
});
