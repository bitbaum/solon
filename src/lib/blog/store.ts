/**
 * The blog written in Solon (design 2026-12-peaceful-change.md §5 G): posts
 * stored in `blog_posts`, beside the ones in content/blog/ that are reviewed
 * like code. Who may write is `editorFor` (./editors.ts); this file only
 * reads and writes.
 */
import { and, desc, eq } from "drizzle-orm";
import { parseContentBlocks, readingTime, slugify } from "@bitbaum/bip-kit";
import { db } from "@/lib/db/client";
import { blogPosts, type BlogPost } from "@/lib/db/schema";

export const TITLE_MAX = 200;
export const BODY_MAX = 100_000;

/** The same shape the blog pages read from content/blog/, so one list and one page serve both. */
export interface PostView {
  slug: string;
  title: string;
  summary: string;
  date: string;
  author?: string;
  readingMinutes: number;
  blocks: ReturnType<typeof parseContentBlocks>;
}

/**
 * A body into blocks. bip-kit before 0.12 refuses writingkit's chart
 * spelling; such a chart is shown as its text rather than failing the page.
 */
export function blocksOf(body: string): PostView["blocks"] {
  try {
    return parseContentBlocks(body);
  } catch {
    return parseContentBlocks(body.replace(/^```chart\b/gm, "```text"));
  }
}

/** The first paragraph, as the summary a post without one shows. */
function summaryOf(post: Pick<BlogPost, "summary" | "body">): string {
  if (post.summary?.trim()) return post.summary.trim();
  const para = post.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith("#") && !p.startsWith("```") && !p.startsWith("!["));
  return (para ?? "").replace(/[*_`[\]]/g, "").slice(0, 240);
}

export function viewOf(post: BlogPost): PostView {
  const blocks = blocksOf(post.body);
  return {
    slug: post.slug,
    title: post.title,
    summary: summaryOf(post),
    date: (post.publishedAt ?? post.updatedAt).toISOString().slice(0, 10),
    author: post.authorName,
    readingMinutes: Math.max(1, Math.round(readingTime(blocks).minutes)),
    blocks,
  };
}

/** Published posts, newest first. A database that does not answer gives none: the file posts still show. */
export async function publishedPosts(): Promise<BlogPost[]> {
  // The client throws before the query when there is no database at all: catch both.
  try {
    return await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.publishedAt));
  } catch {
    return [];
  }
}

export async function publishedPost(slug: string): Promise<BlogPost | undefined> {
  try {
    const [row] = await db
      .select()
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")))
      .limit(1);
    return row;
  } catch {
    return undefined;
  }
}

/** Every post, drafts first, for the back office. */
export async function allPosts(): Promise<BlogPost[]> {
  const rows = await db.select().from(blogPosts).orderBy(desc(blogPosts.updatedAt));
  return [...rows.filter((r) => r.status === "draft"), ...rows.filter((r) => r.status !== "draft")];
}

export async function postBySlug(slug: string): Promise<BlogPost | undefined> {
  const [row] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
  return row;
}

/** A slug from the title no post or file uses yet: `title`, then `title-2`, … */
export async function freeSlug(title: string, taken: ReadonlySet<string>): Promise<string> {
  const base = slugify(title).slice(0, 80) || "post";
  for (let n = 1; n < 100; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (taken.has(slug)) continue;
    if (!(await postBySlug(slug))) return slug;
  }
  return `${base}-${Date.now()}`;
}

/** Create or update a post. Publishing for the first time stamps the date; it never changes after. */
export async function savePost(input: {
  slug?: string;
  title: string;
  body: string;
  status: "draft" | "published";
  author: { actorId: string; name: string };
  takenSlugs: ReadonlySet<string>;
}): Promise<BlogPost> {
  const now = new Date();
  const existing = input.slug ? await postBySlug(input.slug) : undefined;
  if (existing) {
    const [row] = await db
      .update(blogPosts)
      .set({
        title: input.title,
        body: input.body,
        status: input.status,
        updatedAt: now,
        publishedAt:
          existing.publishedAt ?? (input.status === "published" ? now : existing.publishedAt),
      })
      .where(eq(blogPosts.id, existing.id))
      .returning();
    return row!;
  }
  const [row] = await db
    .insert(blogPosts)
    .values({
      slug: await freeSlug(input.title, input.takenSlugs),
      title: input.title,
      body: input.body,
      status: input.status,
      authorActorId: input.author.actorId,
      authorName: input.author.name,
      publishedAt: input.status === "published" ? now : null,
    })
    .returning();
  return row!;
}
