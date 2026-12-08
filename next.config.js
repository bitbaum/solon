const createNextIntlPlugin = require("next-intl/plugin");

// Points next-intl at the request config that picks each request's language
// and loads its messages (English underneath, the translation on top).
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Photographs from the bucket (src/lib/media/): with a public base set at build
// time, next/image takes its addresses from the media loader and the app box
// resizes nothing (its optimiser is off). Unset, Next optimises as before.
const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_BASE;

// The commit being built, a public hash: CI's or the deploy's variable, else the checkout's own.
function buildSha() {
  const fromEnv = [
    process.env.GITHUB_SHA,
    process.env.GIT_SHA,
    process.env.GIT_COMMIT,
    process.env.SOURCE_COMMIT,
  ].find((v) => v && /^[0-9a-f]{7,40}$/i.test(v.trim()));
  if (fromEnv) return fromEnv.trim().slice(0, 12);
  try {
    return require("node:child_process")
      .execSync("git rev-parse --short=12 HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "unknown";
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output is required by the self-hosted Hetzner deploy
  // (scripts/hetzner/deploy.sh stages the standalone build, same as every
  // sibling app on the box).
  output: "standalone",
  // The blog lists content/blog/ beside the posts written in the back office, at request time:
  // the files have to travel with the standalone server.
  outputFileTracingIncludes: {
    "/[locale]/blog": ["./content/blog/**"],
    "/[locale]/blog/[slug]": ["./content/blog/**"],
    "/api/blog": ["./content/blog/**"],
  },
  // The type check is the forge's, not the build's. Every merge has passed
  // `verify` (tsc --noEmit) before it reaches main, and `next build` checking
  // again on the 3.8 GB Nürnberg deploy runner ran out of heap at ~1.4 GB
  // ("Failed to type check"), so nothing deployed from 2026-12-04 to
  // 2026-12-07 (forge-ops run 6356). Building without it changes no output.
  typescript: { ignoreBuildErrors: true },
  env: { SOLON_BUILD_SHA: buildSha() },
  // Member pictures come from OrangeCat's storage (the identity root keeps
  // the profile; Solon only shows it). Places' photographs come from
  // Wikimedia Commons (`pnpm run places:photos`, each with its licence).
  images: {
    ...(MEDIA_BASE
      ? {
          loader: "custom",
          loaderFile: "./src/lib/media/loader.ts",
          // The widths photographs are rendered at (MEDIA_WIDTHS, src/lib/media/variants.ts),
          // so each srcset entry names the width its file has.
          deviceSizes: [640, 960, 1280, 1920, 2560],
        }
      : {}),
    remotePatterns: [
      {
        protocol: "https",
        hostname: "supabase.orangecat.ch",
        pathname: "/storage/v1/object/public/**",
      },
      { protocol: "https", hostname: "orangecat.ch" },
      { protocol: "https", hostname: "upload.wikimedia.org", pathname: "/wikipedia/commons/**" },
      { protocol: "https", hostname: "thumb.wikimedia.org", pathname: "/wikipedia/commons/**" },
    ],
  },
};

module.exports = withNextIntl(nextConfig);
