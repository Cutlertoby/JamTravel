import { REST_BASE, supabaseHeaders } from "./supabase";
import { categorySlug } from "./format";
import { SITE_KEY, SUMMARY_FIELDS } from "./types";
import type { Post, PostSummary } from "./types";

// Public pages only ever read PUBLISHED posts. Drafts/approved/rejected stay
// invisible to the world and are only reachable from the gated /admin area.

// Shared posts table: without this filter a deployment would serve — and
// sitemap — other sites' articles, duplicating content across domains.
const SITE_FILTER = `site=eq.${SITE_KEY}`;

// Seconds between refreshes. Every refresh re-downloads from Supabase, so
// keep this long; publishing from /admin clears the cache immediately via
// POSTS_TAG. Pages export their own literal `revalidate`, which must match
// (Next.js uses the lowest value on the page).
const REVALIDATE = 3600;
export const POSTS_TAG = "posts";

// Every list shares one query, and so one cache entry.
const LIST_LIMIT = 500;

async function restGet<T>(path: string): Promise<T[]> {
  const res = await fetch(`${REST_BASE}/${path}`, {
    headers: supabaseHeaders(),
    next: { revalidate: REVALIDATE, tags: [POSTS_TAG] },
  });
  if (!res.ok) {
    // Throw rather than return []: a failed refresh then keeps serving the
    // last good page, where an empty list would replace it with a blank
    // homepage and 404 every article.
    const body = await res.text().catch(() => "");
    throw new Error(`Supabase GET failed (${res.status}): ${path} — ${body}`);
  }
  return (await res.json()) as T[];
}

export async function getPublishedPosts(
  limit = LIST_LIMIT
): Promise<PostSummary[]> {
  const rows = await restGet<PostSummary>(
    `posts?select=${SUMMARY_FIELDS.join(",")}&status=eq.published&${SITE_FILTER}&order=created_at.desc&limit=${LIST_LIMIT}`
  );
  return rows.slice(0, limit);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const enc = encodeURIComponent(slug);
  const rows = await restGet<Post>(
    `posts?select=*&status=eq.published&${SITE_FILTER}&slug=eq.${enc}&limit=1`
  );
  return rows[0] ?? null;
}

export async function getAllPublishedSlugs(): Promise<string[]> {
  const rows = await restGet<{ slug: string }>(
    `posts?select=slug&status=eq.published&${SITE_FILTER}&order=created_at.desc&limit=1000`
  );
  return rows.map((r) => r.slug).filter(Boolean);
}

// Distinct categories present in published content, ordered by frequency.
export async function getCategories(): Promise<string[]> {
  const rows = await getPublishedPosts();
  const counts = new Map<string, number>();
  for (const p of rows) {
    const c = (p.category || "").trim();
    if (!c) continue;
    counts.set(c, (counts.get(c) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([c]) => c);
}

export async function getPostsByCategorySlug(slug: string): Promise<{
  label: string;
  posts: PostSummary[];
}> {
  const all = await getPublishedPosts();
  const matched = all.filter((p) => categorySlug(p.category) === slug);
  const label = matched[0]?.category || "";
  return { label, posts: matched };
}

// Lightweight keyword/title search over published posts (server-side filter).
export async function searchPublished(query: string): Promise<PostSummary[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all = await getPublishedPosts();
  return all.filter((p) => {
    const haystack = [
      p.title,
      p.standfirst,
      p.primary_keyword,
      p.category,
      p.meta_description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

// Group a flat list into per-category buckets for the homepage sections.
export function groupByCategory(posts: PostSummary[]): {
  label: string;
  slug: string;
  posts: PostSummary[];
}[] {
  const map = new Map<string, PostSummary[]>();
  for (const p of posts) {
    const label = (p.category || "Uncategorized").trim();
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(p);
  }
  return [...map.entries()].map(([label, ps]) => ({
    label,
    slug: categorySlug(label),
    posts: ps,
  }));
}
