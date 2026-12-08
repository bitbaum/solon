import { prepared, type PreparedAction, type Provider } from "@bitbaum/adminkit";
import { Overview } from "@bitbaum/adminkit/react";
import { isMailConfigured } from "@bitbaum/mail-kit";
import { Link } from "@/i18n/navigation";
import { OfficeFrame, BASE, gate } from "@/components/manage/office";
import { allPosts } from "@/lib/blog/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manage Solon", robots: { index: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const WEEK = 7 * 24 * 3600 * 1000;

/** What waits for the people who run Solon, already prepared; then how the blog is going. */
export default async function ManageOverview({ searchParams }: { searchParams: Search }) {
  const editor = await gate("overview");
  const posts = await allPosts().catch(() => []);

  const drafts: Provider = async () =>
    posts
      .filter((p) => p.status === "draft")
      .map((p): PreparedAction => ({
        id: `draft:${p.slug}`,
        area: "growth",
        urgency: "soon",
        title: `“${p.title}” is a draft.`,
        detail: "It is written. Read it through and publish it, or keep working on it.",
        act: { label: "Open the draft", href: `blog/${p.slug}` },
        since: p.updatedAt.toISOString(),
      }));
  const mail: Provider = async () =>
    isMailConfigured()
      ? []
      : [
          {
            id: "health:mail",
            area: "health",
            urgency: "now",
            title: "Solon cannot send mail.",
            detail: "Sign-in codes and replies need it. Health says what is missing.",
            act: { label: "See what is missing", href: "health" },
          },
        ];

  const now = new Date().getTime();
  const published = posts.filter((p) => p.publishedAt);
  const inWeek = (from: number, to: number) =>
    published.filter((p) => {
      const t = p.publishedAt!.getTime();
      return t > now - from && t <= now - to;
    }).length;

  return (
    <OfficeFrame current="overview" editor={editor}>
      <Overview
        product="Solon"
        base={BASE}
        actions={await prepared([drafts, mail])}
        trends={[
          { label: "Posts published", now: inWeek(WEEK, 0), before: inWeek(2 * WEEK, WEEK) },
        ]}
        all={(await searchParams).all === "1"}
        emptyAction={{ label: "Write a post", href: "blog/new" }}
        Link={Link}
      />
    </OfficeFrame>
  );
}
