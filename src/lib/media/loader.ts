/**
 * next/image's loader while `NEXT_PUBLIC_MEDIA_BASE` is set (next.config.js
 * switches it on then, and only then; unset, Next's own optimiser runs as
 * before). A bundled photograph is answered with its rendered variant in the
 * bucket; any other address (a member's picture, a place photograph already
 * on the bucket) is used as it is, because with this loader the app box has
 * no optimiser to send it through.
 *
 * Not a client module: getImageProps calls it in server components too.
 */
import manifest from "./manifest.json";
import { mediaBase, variantUrl, type MediaFormat, type MediaManifest } from "./variants";

interface LoaderArgs {
  src: string;
  width: number;
  quality?: number;
}

const loaderFor =
  (format: MediaFormat) =>
  ({ src, width }: LoaderArgs): string => {
    const base = mediaBase();
    return (base && variantUrl(manifest as MediaManifest, base, src, width, format)) || src;
  };

/** The WebP variant: what every browser that draws the `<img>` gets. */
const webpLoader = loaderFor("webp");
export default webpLoader;

/** The AVIF variant, for `<source type="image/avif">`. */
export const avifLoader = loaderFor("avif");

/** Whether a bundled image has variants in the bucket (and a base is set to serve them from). */
export const hasVariants = (src: string) =>
  Boolean(mediaBase() && variantUrl(manifest as MediaManifest, "", src, 1, "webp"));
