/**
 * Snapshots every blog post on the live kneaders.com from its public posts
 * feed into scripts/wp-blog/data/wp-posts.json (raw, untransformed).
 *
 *   pnpm --filter @kneaders/studio blog:fetch
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://wordpress.kneadersdw.com/wp-json/kneaders/v1/posts";

const res = await fetch(API);
if (!res.ok) throw new Error(`GET ${API} → ${res.status}`);
const posts = (await res.json()) as unknown[];

const out = join(dirname(fileURLToPath(import.meta.url)), "data", "wp-posts.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ fetchedAt: new Date().toISOString(), source: API, posts }, null, 2) + "\n");
console.log(`Wrote ${posts.length} posts → ${out}`);
