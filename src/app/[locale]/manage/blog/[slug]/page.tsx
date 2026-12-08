import { notFound } from "next/navigation";
import BlogComposer from "@/components/blog/blog-composer";
import { OfficeFrame, gate } from "@/components/manage/office";
import { getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { postBySlug } from "@/lib/blog/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit a post — Manage Solon", robots: { index: false } };

type Params = Promise<{ locale: string; slug: string }>;

export default async function EditPost({ params }: { params: Params }) {
  const editor = await gate("blog");
  const { locale, slug } = await params;
  const post = await postBySlug(slug);
  if (!post) notFound();
  return (
    <OfficeFrame
      current="blog"
      editor={editor}
      lead={post.status === "published" ? "Changes go live when you save them." : "A draft."}
    >
      <BlogComposer
        slug={post.slug}
        initial={{ title: post.title, body: post.body }}
        published={post.status === "published"}
        authorName={post.authorName}
        backHref={getPathname({ href: "/manage/blog", locale: toLocale(locale) })}
      />
    </OfficeFrame>
  );
}
