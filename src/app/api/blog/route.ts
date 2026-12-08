import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOrigin } from "@/lib/auth/actor";
import { editorFor } from "@/lib/blog/editors";
import { BODY_MAX, TITLE_MAX, savePost } from "@/lib/blog/store";
import { blogPosts } from "@/lib/content/reading";

/**
 * Save a post from the back office's composer (writingkit's ArticleComposer):
 * a draft, or published. Only an editor (lib/blog/editors.ts), only from
 * Solon's own pages. Answers `{ problems }` for what the writer must fix,
 * which the composer shows under the text.
 */
const Body = z.object({
  slug: z.string().max(120).optional(),
  title: z.string().max(TITLE_MAX),
  body: z.string().max(BODY_MAX),
  status: z.enum(["draft", "published"]),
});

export async function POST(req: Request) {
  if (!isSameOrigin(req))
    return NextResponse.json(
      { problems: ["This request did not come from Solon."] },
      { status: 403 },
    );
  const editor = await editorFor();
  if (!editor)
    return NextResponse.json(
      { problems: ["Only the people who run Solon can write its blog."] },
      { status: 403 },
    );
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ problems: ["The post could not be read."] }, { status: 400 });
  const { slug, title, body, status } = parsed.data;
  const problems = [
    ...(title.trim().length < 3 ? ["Give the post a title."] : []),
    ...(status === "published" && body.trim().length < 50
      ? ["Write a little more before publishing."]
      : []),
  ];
  if (problems.length) return NextResponse.json({ problems }, { status: 422 });

  // A slug a file in content/blog/ uses is never taken by a post written here.
  let files: ReadonlySet<string> = new Set();
  try {
    files = new Set(blogPosts().map((p) => p.slug));
  } catch {
    // content/ not readable here: the database still refuses a slug twice.
  }
  const post = await savePost({
    slug,
    title: title.trim(),
    body,
    status,
    author: { actorId: editor.actorId, name: editor.name },
    takenSlugs: files,
  });
  return NextResponse.json({ slug: post.slug, status: post.status });
}
