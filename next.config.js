const createNextIntlPlugin = require("next-intl/plugin");

// Points next-intl at the request config that picks each request's language
// and loads its messages (English underneath, the translation on top).
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Photographs from the bucket (src/lib/media/): with a public base set at build
// time, next/image takes its addresses from the media loader and the app box
// resizes nothing (its optimiser is off). Unset, Next optimises as before.
const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_BASE;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output is required by the self-hosted Hetzner deploy
  // (scripts/hetzner/deploy.sh stages the standalone build, same as every
  // sibling app on the box).
  output: "standalone",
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
