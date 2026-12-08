import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { defineBackOffice, mayOpen } from "@bitbaum/adminkit";
import { BackOfficeFrame } from "@bitbaum/adminkit/react";
import { Link } from "@/i18n/navigation";
import { editorFor, type Editor } from "@/lib/blog/editors";

/**
 * Solon's back office (fleet AGENTS.md, "The back office"; design
 * 2026-12-peaceful-change.md §5 G): adminkit's five screens, then the blog.
 * Who may open it is `editorFor`: the human members of Solon's own
 * organization. Anyone else gets a 404, never a hint that it exists.
 */
export const office = defineBackOffice({
  product: "Solon",
  screens: [
    {
      id: "blog",
      title: "Blog",
      lead: "Write for Solon's blog: drafts first, then what is published.",
    },
  ],
});

/** Paths are localised by next-intl's Link, so the base carries no locale. */
export const BASE = "/manage";

/** The editor looking, or a 404. */
export async function gate(screen: string): Promise<Editor> {
  const editor = await editorFor();
  if (!editor || !mayOpen(office, screen, editor.role)) notFound();
  return editor;
}

export function OfficeFrame({
  current,
  editor,
  lead,
  children,
}: {
  current: string;
  editor: Editor;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <main className="section-shell py-section-tight">
      <BackOfficeFrame
        office={office}
        current={current}
        role={editor.role}
        base={BASE}
        Link={Link}
        {...(lead ? { lead } : {})}
      >
        {children}
      </BackOfficeFrame>
    </main>
  );
}
