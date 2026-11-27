import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ArticleBody, ShareRow } from "@bitbaum/bip-kit/react";
import { MermaidBlock } from "@bitbaum/bip-kit/react/mermaid";
import "@bitbaum/bip-kit/styles.css";
import { Link } from "@/i18n/navigation";
import PageLayout from "@/components/ui/page-layout";
import { toLocale } from "@/i18n/routing";
import { blogPost, blogPosts } from "@/lib/content/reading";
import { postOnOrangeCatUrl, postUrl } from "@/lib/content/cross-post";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params) {
  const post = blogPost((await params).slug);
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
  const post = blogPost(slug);
  if (!post) notFound();

  return (
    <PageLayout
      kicker={`Blog · ${post.date}${post.author ? ` · ${post.author}` : ""}`}
      title={post.title}
      description={post.summary}
    >
      <div className="bp-theme max-w-3xl">
        <ArticleBody blocks={post.blocks} components={{ mermaid: MermaidBlock }} />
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
