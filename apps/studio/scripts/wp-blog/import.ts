/**
 * Imports the WordPress blog snapshot (scripts/wp-blog/data/wp-posts.json) into
 * Sanity: uploads every image as an asset, creates-or-replaces one published
 * `post` per article. (The blog archive page is built by editors: any page with a
 * “Post grid” section.)
 *
 *   pnpm --filter @kneaders/studio blog:import              # write to the dataset
 *   pnpm --filter @kneaders/studio blog:import -- --dry-run # transform only, no writes
 *
 * Safe to re-run: document IDs come from WP slugs, and images are tagged with
 * their source URL (`source.id`) so already-uploaded ones are reused. Re-running
 * REPLACES posts, so edits made to them in the Studio are lost; once editors
 * take over, import single posts by passing their slugs: `-- --only=slug-a,slug-b`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getCliClient } from "sanity/cli";
import { imageUrls, resolveImages } from "../wp-menu/transform";
import { transformPost, type WpPost } from "./transform";

const DRY_RUN = process.argv.includes("--dry-run");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const SOURCE = "kneaders-wordpress";
const CONCURRENCY = 4;

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "data");
const snapshot: { posts: WpPost[] } = JSON.parse(readFileSync(join(dataDir, "wp-posts.json"), "utf8"));
const posts = snapshot.posts.filter((p) => !ONLY || ONLY.includes(p.slug)).map(transformPost);
const urls = imageUrls(posts);
console.log(`${posts.length} posts, ${urls.length} images`);

if (DRY_RUN) {
  const out = join(dataDir, "preview.json");
  writeFileSync(out, JSON.stringify(posts, null, 2) + "\n");
  console.log(`Dry run — wrote transformed documents to ${out}`);
  process.exit(0);
}

const client = getCliClient({ apiVersion: "2026-09-01" }).withConfig({ perspective: "raw" });

/** Map of source URL → asset _id for images uploaded from WordPress on an earlier run. */
const existing = new Map<string, string>(
  (
    await client.fetch<{ _id: string; url: string }[]>(
      `*[_type == "sanity.imageAsset" && source.name == $source]{ _id, "url": source.id }`,
      { source: SOURCE },
    )
  ).map((a) => [a.url, a._id]),
);

async function upload(url: string): Promise<string> {
  const cached = existing.get(url);
  if (cached) return cached;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`);
  const asset = await client.assets.upload("image", Buffer.from(await res.arrayBuffer()), {
    filename: decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "image"),
    contentType: res.headers.get("content-type") ?? undefined,
    source: { name: SOURCE, id: url, url },
  });
  return asset._id;
}

const assetIds = new Map<string, string>();
const failed = new Set<string>();
let done = 0;
const queue = [...urls];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      try {
        assetIds.set(url, await upload(url));
      } catch (err) {
        failed.add(url);
        console.error(`  ✗ ${(err as Error).message}`);
      }
      if (++done % 20 === 0 || done === urls.length) console.log(`  images ${done}/${urls.length}`);
    }
  }),
);

/** An image that could not be downloaded is dropped from the post (and reported) rather than blocking the import. */
function dropFailed<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((v) => !(v && typeof v === "object" && v._type === "articleImage" && failed.has(v.image?.image?.asset?._wpImage)))
      .map(dropFailed) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const src = (v as { image?: { asset?: { _wpImage?: string } } } | undefined)?.image?.asset?._wpImage;
      if (k === "image" && src && failed.has(src)) continue;
      out[k] = dropFailed(v);
    }
    return out as T;
  }
  return value;
}

type Doc = { _id: string; _type: string } & Record<string, unknown>;
const docs = (posts as Doc[]).map((d) => resolveImages(dropFailed(d), assetIds));
for (let i = 0; i < docs.length; i += 25) {
  const tx = client.transaction();
  docs.slice(i, i + 25).forEach((d) => tx.createOrReplace(d));
  await tx.commit({ visibility: "async" });
}
console.log(`Wrote ${docs.length} posts.`);
if (failed.size) console.warn(`${failed.size} image(s) could not be downloaded and were left out:\n  ${[...failed].join("\n  ")}`);
