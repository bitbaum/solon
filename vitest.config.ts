import { defineConfig } from "vitest/config";
import path from "node:path";

/** A photograph imported by a component is an object in Next (address, size, blur), not Vite's string. */
const nextImages = {
  name: "next-static-images",
  enforce: "pre" as const,
  load(id: string) {
    if (!/\/src\/assets\/.*\.(webp|png|jpe?g|avif)$/.test(id)) return null;
    const image = { src: `/${path.relative(__dirname, id)}`, width: 1600, height: 900 };
    return `export default ${JSON.stringify({ ...image, blurDataURL: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" })}`;
  },
};

export default defineConfig({
  plugins: [nextImages],
  test: {
    include: ["src/**/__tests__/**/*.test.ts"],
    environment: "node",
    // The box and CI run in UTC; four law-import specs (dated versions, capture
    // days) failed on a laptop set to Europe/Zurich and passed everywhere else
    // (2026-12-14). One clock for every machine that runs the suite.
    env: { TZ: "UTC" },
    // next-intl's ESM imports `next/navigation` without an extension, which
    // Node cannot resolve on its own; Vite can, when it bundles next-intl.
    server: { deps: { inline: ["next-intl"] } },
    // `verify` runs on shared machines (the merge check at low priority on
    // the laptop, Oracle or the Nürnberg box; the laptop beside the agents).
    // Three CPU-heavy tests (fuzzy place search, the literal scan, a PDF
    // check) take ~1 s alone and over 6 s under that load, which failed a
    // correct change twice (solon#607, 2026-11-20). A test that hangs still
    // fails, just later.
    testTimeout: 30_000,
    // Measured by `pnpm run test:coverage`, which is what `verify` runs. Every
    // source file counts, tested or not, so the figure is of the codebase and
    // not of the files that happen to have a test. The thresholds are a floor
    // set just under what was measured on 2026-11-12 (statements 46.8,
    // branches 37.6, functions 42.7, lines 46.8): they stop coverage falling
    // unnoticed. Raise them as tests are added; never lower them to go green.
    // Specs that need a database (`*.integration.test.ts`) run in CI's
    // `integration` job and are not counted here.
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/__tests__/**", "src/**/*.d.ts"],
      reporter: ["text-summary", "json-summary"],
      thresholds: { statements: 46, branches: 37, functions: 42, lines: 46 },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
