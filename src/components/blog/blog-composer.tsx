"use client";

import { useRouter } from "next/navigation";
import { ArticleComposer, type ArticleTransport } from "@bitbaum/writingkit/react";
import { ArticleChart } from "@bitbaum/writingkit/react/chart";

/**
 * Solon's blog composer: writingkit's, the same one every product writes in
 * (microphone, preview, charts, a draft kept on the device). Solon owns only
 * the transport: it saves through /api/blog and returns to the back office.
 */
export default function BlogComposer({
  slug,
  initial,
  published,
  authorName,
  backHref,
}: {
  /** The post being edited; left out for a new one. */
  slug?: string;
  initial?: { title: string; body: string };
  published: boolean;
  authorName: string;
  /** Where to go after saving: the back office's blog screen. */
  backHref: string;
}) {
  const router = useRouter();
  const transport: ArticleTransport = {
    publish: async (status, content) => {
      const res = await fetch("/api/blog", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, status, ...content }),
      });
      const data = (await res.json().catch(() => ({}))) as { problems?: string[]; slug?: string };
      if (!res.ok) return { problems: data.problems ?? ["It could not be saved. Try again."] };
      router.push(backHref);
      router.refresh();
    },
  };
  return (
    <ArticleComposer
      transport={transport}
      initial={initial}
      draftKey={`solon-blog:${slug ?? "new"}`}
      signedIn
      authorName={authorName}
      editingPublished={published}
      voice={{ transcribeUrl: "/api/transcribe" }}
      renderChart={(chart) => <ArticleChart chart={chart} />}
    />
  );
}
