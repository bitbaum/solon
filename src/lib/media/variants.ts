/**
 * Photographs served straight from object storage (Cloudflare R2), so the app
 * box sends no photograph bytes and resizes nothing.
 *
 * `pnpm run media:render` renders every photograph in `src/assets/images` at
 * fixed widths as AVIF and WebP and writes `manifest.json` beside this file;
 * `pnpm run media:upload` puts the variants in the bucket. When
 * `NEXT_PUBLIC_MEDIA_BASE` is set at build time, next/image takes its URLs from
 * `loader.ts`, which names the rendered variant nearest the width asked for.
 *
 * Self-contained on purpose: nothing here imports the app, so this directory
 * and its two scripts can move into `@bitbaum/sitekit` as they are. Heidi is
 * getting the same pipeline; extraction is pending (see AGENTS.md, "Photos").
 */

/** The widths every photograph is rendered at, where the original is at least that wide. */
export const MEDIA_WIDTHS = [640, 960, 1280, 1920, 2560] as const;
export const MEDIA_FORMATS = ["avif", "webp"] as const;
export type MediaFormat = (typeof MEDIA_FORMATS)[number];

export const MEDIA_CONTENT_TYPE: Record<MediaFormat, string> = {
  avif: "image/avif",
  webp: "image/webp",
};

/** sharp's settings per format: one place, for media:render and the build's media:ensure. */
export const MEDIA_ENCODE = {
  avif: { quality: 55, effort: 4 },
  webp: { quality: 78, effort: 5 },
} as const satisfies Record<MediaFormat, { quality: number; effort: number }>;

/** One photograph: its content hash and the widths it was rendered at. */
export interface MediaEntry {
  /** First characters of the original's sha256: a changed original gets new keys. */
  hash: string;
  width: number;
  height: number;
  widths: number[];
}

export interface MediaManifest {
  /** By the original's file name without its extension (`earth-at-night`). */
  photos: Record<string, MediaEntry>;
}

/** The widths to render an original `width` pixels wide at: never wider than it is. */
export function widthsFor(width: number): number[] {
  const fit = MEDIA_WIDTHS.filter((w) => w <= width) as number[];
  const top = fit.at(-1) ?? 0;
  // An original between two steps is also kept at its own width, so a wide screen gets all of it.
  if (width > top && width < MEDIA_WIDTHS[MEDIA_WIDTHS.length - 1]) fit.push(width);
  return fit;
}

/** The object key of one variant: `photos/<name>.<hash>/<width>.<format>`. */
export const variantKey = (
  name: string,
  entry: Pick<MediaEntry, "hash">,
  width: number,
  format: MediaFormat,
) => `photos/${name}.${entry.hash}/${width}.${format}`;

/** The smallest rendered width at least as wide as asked, else the widest there is. */
export function nearestWidth(widths: readonly number[], asked: number): number {
  const sorted = [...widths].sort((a, b) => a - b);
  return sorted.find((w) => w >= asked) ?? sorted[sorted.length - 1];
}

/**
 * The name a bundled image was imported under: `/_next/static/media/earth-at-night.4f2a9c1e.webp`
 * → `earth-at-night` (the bundler adds a hash before the extension).
 */
export function staticName(src: string): string | null {
  const path = src.split("?")[0];
  if (!path.includes("/static/media/")) return null;
  const file = path.split("/").pop() ?? "";
  const parts = file.split(".");
  if (parts.length < 3) return null;
  return parts.slice(0, -2).join(".");
}

/** The public base with no trailing slash, or null when photographs are served by the app. */
export const mediaBase = (value: string | undefined = process.env.NEXT_PUBLIC_MEDIA_BASE) =>
  value ? value.replace(/\/+$/, "") : null;

/** The URL of a bundled image's variant nearest `width`, or null when it has none. */
export function variantUrl(
  manifest: MediaManifest,
  base: string,
  src: string,
  width: number,
  format: MediaFormat,
): string | null {
  const name = staticName(src);
  const entry = name ? manifest.photos[name] : undefined;
  if (!name || !entry || entry.widths.length === 0) return null;
  return `${base}/${variantKey(name, entry, nearestWidth(entry.widths, width), format)}`;
}
