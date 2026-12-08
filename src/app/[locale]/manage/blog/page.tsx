import { Link } from "@/i18n/navigation";
import { OfficeFrame, gate } from "@/components/manage/office";
import { allPosts } from "@/lib/blog/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Blog — Manage Solon", robots: { index: false } };

/** The posts written here, drafts first; one primary action, to write another. */
export default async function ManageBlog() {
  const editor = await gate("blog");
  const posts = await allPosts().catch(() => []);
  return (
    <OfficeFrame current="blog" editor={editor}>
      <div className="space-y-6">
        <Link href="/manage/blog/new" className="btn-primary">
          Write a post
        </Link>
        {posts.length === 0 ? (
          <p className="text-base text-fg-secondary">
            Nothing written here yet. Posts you publish appear on the blog beside the ones kept in
            the code.
          </p>
        ) : (
          <ul className="divide-y divide-subtle border-y border-subtle">
            {posts.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <Link
                  href={`/manage/blog/${p.slug}`}
                  className="min-w-0 font-semibold text-fg-primary hover:underline"
                >
                  {p.title}
                </Link>
                <span className="text-sm text-fg-tertiary">
                  {p.status === "draft"
                    ? `Draft · changed ${p.updatedAt.toISOString().slice(0, 10)}`
                    : `Published ${p.publishedAt?.toISOString().slice(0, 10) ?? ""}`}
                  {p.status === "published" && (
                    <>
                      {" · "}
                      <Link href={`/blog/${p.slug}`} className="underline">
                        Read it
                      </Link>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </OfficeFrame>
  );
}
