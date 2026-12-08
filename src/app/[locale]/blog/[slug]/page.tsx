import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ShareRow } from "@bitbaum/bip-kit/react";
import ArticleContent from "@/components/blog/article-content";
import "@bitbaum/bip-kit/styles.css";
import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { blogPost, blogPosts } from "@/lib/content/reading";
import { publishedPost, viewOf } from "@/lib/blog/store";

/** A post from content/blog/, else one published in the back office. */
async function findPost(slug: string) {
  const file = blogPost(slug);
  if (file) return file;
  const row = await publishedPost(slug);
  return row ? viewOf(row) : undefined;
}
import { postOnOrangeCatUrl, postUrl } from "@/lib/content/cross-post";

type Params = { params: Promise<{ locale: string; slug: string }> };

// Files are built ahead; a post written in the back office is rendered on its first visit and
// re-read a minute after it changes.
export const revalidate = 60;

export function generateStaticParams() {
  return blogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params) {
  const post = await findPost((await params).slug);
  if (!post) return {};
  // A shared link previews as this post, not as "Solon" from the layout.
  const url = postUrl(post.slug);
  return {
    title: `${post.title} — Solon`,
    description: post.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      url,
      siteName: "Solon",
      ...(post.date ? { publishedTime: post.date } : {}),
      ...(post.author ? { authors: [post.author] } : {}),
    },
    twitter: { card: "summary", title: post.title, description: post.summary },
  };
}

export default async function BlogPostPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(toLocale(locale));
  const post = await findPost(slug);
  if (!post) notFound();

  return (
    <PageLayout
      kicker={`Blog · ${post.date}${post.author ? ` · ${post.author}` : ""}`}
      title={post.title}
      description={post.summary}
    >
      <div className="bp-theme max-w-3xl">
        <ArticleContent blocks={post.blocks} locale={locale} />
        <div className="mt-12 border-t border-default pt-6">
          <ShareRow
            url={postUrl(post.slug)}
            title={post.title}
            summary={post.summary}
            crossPost={{ href: postOnOrangeCatUrl(post.slug), label: "Post on OrangeCat" }}
          />
        </div>
        <Link
          href="/blog"
          className="mt-6 flex min-h-11 items-center text-sm text-fg-secondary transition-colors hover:text-fg-primary"
        >
          ← All posts
        </Link>
      </div>
    </PageLayout>
  );
}
