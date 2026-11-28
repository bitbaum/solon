/**
 * Run at the start of `pnpm run build`. On the box's build (SELF_HOST=1, or
 * MEDIA_ENSURE=1 when asked) with PHOTOS_S3_* and MEDIA_PUBLIC_BASE set, it
 * puts every photograph variant the manifest names into the bucket (rendering
 * only the ones missing there, one at a time), reads one back through the
 * public base, and only then writes NEXT_PUBLIC_MEDIA_BASE into
 * .env.production.local, so the build that follows takes photographs from the
 * bucket. Keys carry the original's content hash, so a later deploy only
 * looks (about a hundred HEADs) and renders nothing.
 *
 * It never fails the build: anything missing or wrong is one line in the log,
 * and photographs stay on the app, as before.
 */
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ENV_FILE,
  ENV_MARKER,
  ensureMedia,
  envFileText,
  mediaPlan,
  type BucketSettings,
} from "../src/lib/media/ensure";
import { MEDIA_ENCODE, type MediaManifest } from "../src/lib/media/variants";

const ROOT = process.cwd();
const SOURCE = join(ROOT, "src/assets/images");
const ENV_PATH = join(ROOT, ENV_FILE);
const IMMUTABLE = "public, max-age=31536000, immutable";
const say = (line: string) => console.log(`[media] ${line}`);

/** Takes back a base an earlier build switched on, so a failed check never leaves one behind. */
function switchOff() {
  if (existsSync(ENV_PATH) && readFileSync(ENV_PATH, "utf8").startsWith(ENV_MARKER))
    unlinkSync(ENV_PATH);
}

async function run(base: string, cfg: BucketSettings) {
  const { HeadObjectCommand, PutObjectCommand, S3Client } = await import("@aws-sdk/client-s3");
  const sharp = (await import("sharp")).default;
  // The box has little memory: one image at a time, nothing cached between them.
  sharp.concurrency(1);
  sharp.cache(false);
  const client = new S3Client({
    region: "auto",
    endpoint: cfg.endpoint,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });
  const manifest = JSON.parse(
    readFileSync(join(ROOT, "src/lib/media/manifest.json"), "utf8"),
  ) as MediaManifest;
  const originals = readdirSync(SOURCE);

  return ensureMedia(manifest, base, {
    exists: (key) =>
      client
        .send(new HeadObjectCommand({ Bucket: cfg.bucket, Key: key }))
        .then(() => true)
        .catch((error: { name?: string; $metadata?: { httpStatusCode?: number } }) => {
          if (error?.name === "NotFound" || error?.$metadata?.httpStatusCode === 404) return false;
          throw error;
        }),
    render: async (name, entry, width, format) => {
      const file = originals.find((f) => f.startsWith(`${name}.`));
      if (!file) throw new Error(`no original for ${name}`);
      const image = sharp(join(SOURCE, file)).resize({ width, withoutEnlargement: true });
      return (
        format === "avif" ? image.avif(MEDIA_ENCODE.avif) : image.webp(MEDIA_ENCODE.webp)
      ).toBuffer();
    },
    put: async (key, body, contentType) => {
      await client.send(
        new PutObjectCommand({
          Bucket: cfg.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          CacheControl: IMMUTABLE,
        }),
      );
    },
    fetchPublic: async (url) => {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      await response.arrayBuffer().catch(() => undefined);
      return { status: response.status, contentType: response.headers.get("content-type") };
    },
    log: say,
  });
}

async function main() {
  const plan = mediaPlan(process.env);
  if (!plan.run) {
    if (!plan.explicit) switchOff();
    say(plan.reason);
    return;
  }
  try {
    const result = await run(plan.base, plan.bucket);
    if (result.enabled) {
      writeFileSync(ENV_PATH, envFileText(plan.base));
      say(
        `photographs from ${plan.base} (${result.checked} variants, ${result.uploaded} sent; ${result.reason})`,
      );
    } else {
      switchOff();
      say(`photographs stay on the app: ${result.reason}`);
    }
  } catch (error) {
    switchOff();
    say(`photographs stay on the app: ${(error as Error)?.message ?? String(error)}`);
  }
}

main()
  .catch((error) => say(`photographs stay on the app: ${String(error)}`))
  .finally(() => process.exit(0));
