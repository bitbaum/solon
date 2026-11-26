/**
 * Puts the rendered photograph variants (`pnpm run media:render`) in the R2
 * bucket the PHOTOS_S3_* settings name, under the keys the loader asks for:
 *
 *   pnpm run media:upload            dry run: lists what would be sent
 *   pnpm run media:upload --apply    sends it
 *
 * Idempotent: a key already in the bucket is skipped (a changed original has
 * a new hash, so a new key, and nothing is ever overwritten). Every object is
 * sent with its content type and `Cache-Control: public, max-age=31536000,
 * immutable`. Runs wherever the variants were rendered, never on the app box.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import {
  MEDIA_CONTENT_TYPE,
  MEDIA_FORMATS,
  variantKey,
  type MediaManifest,
} from "../src/lib/media/variants";

const ROOT = process.cwd();
const OUT = join(ROOT, ".media");
const MANIFEST = join(ROOT, "src/lib/media/manifest.json");
export const IMMUTABLE = "public, max-age=31536000, immutable";

async function keysUnder(client: S3Client, bucket: string, prefix: string): Promise<Set<string>> {
  const keys = new Set<string>();
  let token: string | undefined;
  do {
    const page = await client.send(
      new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }),
    );
    for (const o of page.Contents ?? []) if (o.Key) keys.add(o.Key);
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return keys;
}

async function main() {
  const apply = process.argv.includes("--apply");
  const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")) as MediaManifest;
  const wanted = Object.entries(manifest.photos).flatMap(([name, entry]) =>
    entry.widths.flatMap((width) =>
      MEDIA_FORMATS.map((format) => ({ key: variantKey(name, entry, width, format), format })),
    ),
  );
  const missingLocally = wanted.filter((v) => !existsSync(join(OUT, v.key)));
  if (missingLocally.length > 0) {
    console.error(`${missingLocally.length} variants are not rendered: run pnpm run media:render`);
    process.exit(1);
  }

  const env = process.env;
  const { PHOTOS_S3_ENDPOINT: endpoint, PHOTOS_S3_BUCKET: bucket } = env;
  const accessKeyId = env.PHOTOS_S3_ACCESS_KEY_ID;
  const secretAccessKey = env.PHOTOS_S3_SECRET_ACCESS_KEY;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) {
    console.error(
      "PHOTOS_S3_ENDPOINT, _BUCKET, _ACCESS_KEY_ID and _SECRET_ACCESS_KEY are required",
    );
    process.exit(1);
  }
  const client = new S3Client({
    region: "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
  const held = await keysUnder(client, bucket, "photos/");
  const todo = wanted.filter((v) => !held.has(v.key));
  let bytes = 0;
  for (const v of todo) {
    const body = readFileSync(join(OUT, v.key));
    bytes += body.length;
    if (!apply) {
      console.log(`would send ${v.key} (${(body.length / 1024).toFixed(0)} kB)`);
      continue;
    }
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: v.key,
        Body: body,
        ContentType: MEDIA_CONTENT_TYPE[v.format],
        CacheControl: IMMUTABLE,
      }),
    );
    console.log(`sent ${v.key}`);
  }
  const verb = apply ? "sent" : "would send (dry run; --apply to send)";
  console.log(
    `${wanted.length} variants: already there ${wanted.length - todo.length}, ${verb} ${todo.length}, ${(bytes / 1e6).toFixed(1)} MB`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
