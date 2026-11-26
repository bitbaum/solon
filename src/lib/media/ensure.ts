/**
 * The decision the build makes about serving photographs from the bucket
 * (`scripts/media-ensure.ts`, run at the start of `pnpm run build`): make sure
 * every variant in the manifest is in the bucket, then read one back through
 * the public base, and only if that answers with the image switch the base
 * on. Anything missing or failing leaves photographs served by the app, as
 * before. Pure: the bucket, the renderer and the network are passed in.
 *
 * Self-contained like the rest of src/lib/media (no app imports).
 */
import {
  MEDIA_CONTENT_TYPE,
  MEDIA_FORMATS,
  mediaBase,
  variantKey,
  type MediaEntry,
  type MediaFormat,
  type MediaManifest,
} from "./variants";

export interface BucketSettings {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export type MediaPlan =
  | { run: false; reason: string; explicit?: boolean }
  | { run: true; base: string; bucket: BucketSettings };

/**
 * Whether the build should look at the bucket at all. Only on the box's build
 * (`SELF_HOST=1`) or when asked (`MEDIA_ENSURE=1`), and only with the four
 * PHOTOS_S3_* settings and the bucket's public address (`MEDIA_PUBLIC_BASE`).
 * An explicit NEXT_PUBLIC_MEDIA_BASE wins and is left alone.
 */
export function mediaPlan(env: Record<string, string | undefined>): MediaPlan {
  if (env.NEXT_PUBLIC_MEDIA_BASE)
    return { run: false, explicit: true, reason: "NEXT_PUBLIC_MEDIA_BASE is set explicitly" };
  if (env.SELF_HOST !== "1" && env.MEDIA_ENSURE !== "1")
    return { run: false, reason: "not the box's build (SELF_HOST or MEDIA_ENSURE unset)" };
  const missing = [
    "PHOTOS_S3_ENDPOINT",
    "PHOTOS_S3_BUCKET",
    "PHOTOS_S3_ACCESS_KEY_ID",
    "PHOTOS_S3_SECRET_ACCESS_KEY",
    "MEDIA_PUBLIC_BASE",
  ].filter((k) => !env[k]);
  const base = mediaBase(env.MEDIA_PUBLIC_BASE);
  if (missing.length > 0 || !base)
    return { run: false, reason: `${missing.join(", ")} not set: photographs stay on the app` };
  return {
    run: true,
    base,
    bucket: {
      endpoint: env.PHOTOS_S3_ENDPOINT!,
      bucket: env.PHOTOS_S3_BUCKET!,
      accessKeyId: env.PHOTOS_S3_ACCESS_KEY_ID!,
      secretAccessKey: env.PHOTOS_S3_SECRET_ACCESS_KEY!,
    },
  };
}

export interface EnsureDeps {
  exists(key: string): Promise<boolean>;
  /** The variant's bytes, rendered from the original (one at a time). */
  render(name: string, entry: MediaEntry, width: number, format: MediaFormat): Promise<Buffer>;
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  /** A GET of a public address: its status and content type. */
  fetchPublic(url: string): Promise<{ status: number; contentType: string | null }>;
  log(line: string): void;
}

export interface EnsureResult {
  enabled: boolean;
  checked: number;
  uploaded: number;
  reason: string;
}

/** Fills the bucket with what is missing, then checks one object through the public base. */
export async function ensureMedia(
  manifest: MediaManifest,
  base: string,
  deps: EnsureDeps,
): Promise<EnsureResult> {
  const variants = Object.entries(manifest.photos).flatMap(([name, entry]) =>
    entry.widths.flatMap((width) =>
      MEDIA_FORMATS.map((format) => ({
        name,
        entry,
        width,
        format,
        key: variantKey(name, entry, width, format),
      })),
    ),
  );
  if (variants.length === 0)
    return { enabled: false, checked: 0, uploaded: 0, reason: "the manifest is empty" };

  let uploaded = 0;
  for (const v of variants) {
    if (await deps.exists(v.key)) continue;
    const body = await deps.render(v.name, v.entry, v.width, v.format);
    await deps.put(v.key, body, MEDIA_CONTENT_TYPE[v.format]);
    uploaded++;
    deps.log(`sent ${v.key}`);
  }

  // The smallest WebP: every browser can read it, and it is quick to fetch.
  const probe = [...variants]
    .filter((v) => v.format === "webp")
    .sort((a, b) => a.width - b.width)[0];
  const url = `${base}/${probe.key}`;
  const answer = await deps.fetchPublic(url);
  const type = (answer.contentType ?? "").split(";")[0].trim();
  if (answer.status !== 200 || type !== MEDIA_CONTENT_TYPE.webp) {
    return {
      enabled: false,
      checked: variants.length,
      uploaded,
      reason: `${url} answered ${answer.status} ${type || "(no content type)"}: is the bucket's public domain set?`,
    };
  }
  return { enabled: true, checked: variants.length, uploaded, reason: `${url} answered 200` };
}

/** The file next build reads; written only by the build, never committed. */
export const ENV_FILE = ".env.production.local";
export const ENV_MARKER = "# Written by scripts/media-ensure.ts at build time; do not edit.";

export const envFileText = (base: string) => `${ENV_MARKER}\nNEXT_PUBLIC_MEDIA_BASE=${base}\n`;
