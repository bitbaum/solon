import BlogComposer from "@/components/blog/blog-composer";
import { OfficeFrame, gate } from "@/components/manage/office";
import { getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";
export const metadata = { title: "Write a post — Manage Solon", robots: { index: false } };

type Params = Promise<{ locale: string }>;

export default async function NewPost({ params }: { params: Params }) {
  const editor = await gate("blog");
  const locale = toLocale((await params).locale);
  return (
    <OfficeFrame current="blog" editor={editor} lead="A new post for Solon's blog.">
      <BlogComposer
        published={false}
        authorName={editor.name}
        backHref={getPathname({ href: "/manage/blog", locale })}
      />
    </OfficeFrame>
  );
}
