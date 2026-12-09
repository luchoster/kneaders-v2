import "server-only";
import type { Page, PostDetail, SiteSettings } from "@kneaders/content";
import { client } from "./client";
import { isSanityConfigured } from "./env";
import {
  BLOG_INDEX_QUERY,
  HOME_QUERY,
  PAGE_QUERY,
  PAGE_SLUGS_QUERY,
  POST_QUERY,
  POST_SLUGS_QUERY,
  SETTINGS_QUERY,
} from "./queries";
import { seedPage, seedPageSlugs, seedPost, seedPostSlugs, seedSettings } from "./seed";

/** Every Sanity response is cached under this tag; `/api/revalidate` expires it when content is published. */
export const SANITY_TAG = "sanity";

/**
 * Safety net for a missed webhook: cached content is re-checked this often
 * anyway. Publishing normally refreshes the site within seconds, so this only
 * sets the worst case, and at most one query per page runs in each window no
 * matter how much traffic the site gets.
 */
const FALLBACK_REVALIDATE_SECONDS = 300;

const isDev = process.env.NODE_ENV === "development";

async function query<T>(groq: string, params: Record<string, string> = {}): Promise<T> {
  // Local development always reads live content, so Studio edits show on the next reload.
  return client.fetch<T>(
    groq,
    params,
    isDev ? { cache: "no-store" } : { next: { tags: [SANITY_TAG], revalidate: FALLBACK_REVALIDATE_SECONDS } },
  );
}

export async function getSettings(): Promise<SiteSettings> {
  if (!isSanityConfigured) return seedSettings();
  return (await query<SiteSettings | null>(SETTINGS_QUERY)) ?? seedSettings();
}

/** The home page comes only from the Sanity `homePage` document; there is no seed fallback. */
export async function getHomePage(): Promise<Page | null> {
  if (!isSanityConfigured) return null;
  return query<Page | null>(HOME_QUERY);
}

export async function getPage(slug: string): Promise<Page | null> {
  if (!isSanityConfigured) return seedPage(slug);
  return query<Page | null>(PAGE_QUERY, { slug });
}

export async function getPageSlugs(): Promise<string[]> {
  if (!isSanityConfigured) return seedPageSlugs();
  return query<string[]>(PAGE_SLUGS_QUERY);
}

export async function getPost(slug: string): Promise<PostDetail | null> {
  if (!isSanityConfigured) return seedPost(slug);
  return query<PostDetail | null>(POST_QUERY, { slug });
}

export async function getPostSlugs(): Promise<string[]> {
  if (!isSanityConfigured) return seedPostSlugs();
  return query<string[]>(POST_SLUGS_QUERY);
}

/** Where the blog archive lives (editors choose the page), for "back to all posts" links. */
export async function getBlogIndex(): Promise<{ path: string; navKey?: string; title?: string } | null> {
  if (!isSanityConfigured) return { path: "/journal", navKey: "journal", title: "Journal" };
  return query<{ path: string; navKey?: string; title?: string } | null>(BLOG_INDEX_QUERY);
}
