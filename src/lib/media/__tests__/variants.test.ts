import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "../manifest.json";
import {
  MEDIA_WIDTHS,
  mediaBase,
  nearestWidth,
  staticName,
  variantUrl,
  widthsFor,
  type MediaManifest,
} from "../variants";

const ROOT = process.cwd();
const held = manifest as MediaManifest;

/** The originals photos.ts registers, by the file each import names. */
const registered = [
  ...readFileSync(join(ROOT, "src/lib/content/photos.ts"), "utf8").matchAll(
    /from "@\/assets\/images\/([^"]+)\.(?:webp|jpe?g|png|avif)"/g,
  ),
].map((m) => m[1]);

describe("photograph variants", () => {
  it("registers photographs at all (the scan of photos.ts found its imports)", () => {
    expect(registered.length).toBeGreaterThan(5);
  });

  it("has every registered photograph in the manifest, rendered from the original as it is now", () => {
    for (const name of registered) {
      const entry = held.photos[name];
      expect(entry, `${name} is not in the manifest: run pnpm run media:render`).toBeDefined();
      const file = readdirSync(join(ROOT, "src/assets/images")).find((f) =>
        f.startsWith(`${name}.`),
      )!;
      const hash = createHash("sha256")
        .update(readFileSync(join(ROOT, "src/assets/images", file)))
        .digest("hex")
        .slice(0, 12);
      expect(entry.hash, `${name} changed since it was rendered: run pnpm run media:render`).toBe(
        hash,
      );
      expect(entry.widths).toEqual(widthsFor(entry.width));
      expect(entry.widths.length).toBeGreaterThan(0);
    }
  });

  it("renders at the fixed widths, never wider than the original", () => {
    expect(widthsFor(2880)).toEqual([...MEDIA_WIDTHS]);
    expect(widthsFor(2048)).toEqual([640, 960, 1280, 1920, 2048]);
    expect(widthsFor(1701)).toEqual([640, 960, 1280, 1701]);
    expect(widthsFor(500)).toEqual([500]);
  });

  it("asks next/image for the widths it renders at", () => {
    const config = readFileSync(join(ROOT, "next.config.js"), "utf8");
    expect(config).toContain(`deviceSizes: [${MEDIA_WIDTHS.join(", ")}]`);
  });

  it("answers a width with the nearest variant at least as wide", () => {
    expect(nearestWidth([640, 960, 1280], 750)).toBe(960);
    expect(nearestWidth([640, 960, 1280], 3840)).toBe(1280);
    expect(nearestWidth([640, 960], 16)).toBe(640);
  });

  it("reads the name a bundled image was imported under", () => {
    expect(staticName("/_next/static/media/earth-at-night.4f2a9c1e.webp")).toBe("earth-at-night");
    expect(staticName("/_next/static/media/a.b.0123abcd.webp?x=1")).toBe("a.b");
    expect(staticName("/api/place-photo/960/x")).toBeNull();
    expect(staticName("https://storage.example/avatars/me.1234abcd.png")).toBeNull();
  });

  it("builds the bucket address, and none for an image it does not hold", () => {
    const m: MediaManifest = {
      photos: { city: { hash: "abc", width: 2048, height: 800, widths: [640, 960, 2048] } },
    };
    expect(
      variantUrl(m, "https://m.example", "/_next/static/media/city.1234abcd.webp", 700, "avif"),
    ).toBe("https://m.example/photos/city.abc/960.avif");
    expect(
      variantUrl(m, "https://m.example", "https://orangecat.ch/a.png", 700, "webp"),
    ).toBeNull();
    expect(mediaBase("https://m.example//")).toBe("https://m.example");
    expect(mediaBase("")).toBeNull();
  });
});
