import { describe, expect, it } from "vitest";
import { blocksOf, viewOf } from "@/lib/blog/store";
import type { BlogPost } from "@/lib/db/schema";

const post = (body: string, extra: Partial<BlogPost> = {}): BlogPost => ({
  id: "p1",
  slug: "a-post",
  title: "A post",
  summary: null,
  body,
  status: "published",
  authorActorId: "actor",
  authorName: "Cato",
  publishedAt: new Date("2026-12-08T10:00:00Z"),
  createdAt: new Date("2026-12-08T09:00:00Z"),
  updatedAt: new Date("2026-12-08T10:00:00Z"),
  ...extra,
});

describe("a post written in the back office", () => {
  it("renders a writingkit chart it cannot draw as text, never failing the page", () => {
    const body =
      "Intro paragraph.\n\n```chart\ntitle: Seats\nkind: ranking\nplace,seats\nA,3\nB,5\n```\n\nAfter.";
    expect(() => blocksOf(body)).not.toThrow();
    expect(blocksOf(body).length).toBeGreaterThan(1);
  });

  it("takes its summary from the first paragraph when it has none", () => {
    const v = viewOf(post("## Heading\n\nThe **first** paragraph says it.\n\nThe second."));
    expect(v.summary).toBe("The first paragraph says it.");
    expect(v.date).toBe("2026-12-08");
    expect(v.author).toBe("Cato");
    expect(v.readingMinutes).toBeGreaterThanOrEqual(1);
  });
});
